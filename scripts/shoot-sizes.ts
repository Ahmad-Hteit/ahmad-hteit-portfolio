/**
 * Update 3 fit review: viewport screenshots in WebKit (Safari's engine) at the Mac, desktop, iPad and phone sizes
 * from docs/UPDATE-3.md: the hero (after the name animation), then About, Experience, Projects and Contact.
 *
 * Usage: SHOOT_OUT=review/after-3 npx tsx scripts/shoot-sizes.ts   (BASE_URL defaults to http://localhost:3000)
 */
import { webkit, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = process.env.SHOOT_OUT ?? "review/after-3";
const SIZES = [
  { name: "mac-1440x900", width: 1440, height: 900 },
  { name: "mac-1470x956", width: 1470, height: 956 },
  { name: "mac-1512x982", width: 1512, height: 982 },
  { name: "mac-1710x1107", width: 1710, height: 1107 },
  { name: "mac-1728x1117", width: 1728, height: 1117 },
  { name: "pc-1366x768", width: 1366, height: 768 },
  { name: "pc-1920x1080", width: 1920, height: 1080 },
  { name: "pc-2560x1440", width: 2560, height: 1440 },
  { name: "ipad-1180x820", width: 1180, height: 820, touch: true },
  { name: "ipad-820x1180", width: 820, height: 1180, touch: true },
  { name: "phone-393x852", width: 393, height: 852, touch: true, mobile: true },
  { name: "phone-360x800", width: 360, height: 800, touch: true, mobile: true },
];
const SECTIONS = ["about", "experience", "projects", "contact"];

async function toSection(page: Page, id: string) {
  await page.evaluate((sid) => {
    const el = document.getElementById(sid);
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
  }, id);
  await page.waitForTimeout(1200);
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await webkit.launch();
  for (const s of SIZES) {
    const context = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      deviceScaleFactor: 1,
      hasTouch: !!s.touch,
      isMobile: !!s.mobile,
    });
    await context.addInitScript(() => {
      sessionStorage.setItem("ah-boot-seen", "1");
      sessionStorage.setItem("ah-chat", "scripted");
    });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.locator("#hero[data-hero-ready]").waitFor({ timeout: 30_000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${s.name}-1-hero.png` });
    let k = 2;
    for (const id of SECTIONS) {
      await toSection(page, id);
      await page.screenshot({ path: `${OUT}/${s.name}-${k++}-${id}.png` });
    }
    await context.close();
    console.log("shot", s.name);
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
