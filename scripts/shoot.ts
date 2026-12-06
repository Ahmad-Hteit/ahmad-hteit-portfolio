/**
 * Visual review screenshots: hero, each Journey station, each section and the footer,
 * at 390×844 and 1440×900. Output goes to review/ (gitignored).
 *
 * Usage: npm run shoot            (against http://localhost:3000; start the app first)
 *        BASE_URL=https://… npm run shoot
 *        npm run shoot -- --boot  (also capture the boot overlay)
 *        SHOOT_OUT=review/before npm run shoot  (custom output folder)
 */
import { chromium, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = process.env.SHOOT_OUT ?? "review";
const sizes = [
  { name: "mobile", width: 390, height: 844, mobile: true },
  { name: "desktop", width: 1440, height: 900, mobile: false },
];
const sections = ["about", "experience", "projects", "skills", "contact"];

async function settle(page: Page, ms = 900) {
  await page.waitForTimeout(ms);
}

async function scrollToSection(page: Page, id: string) {
  await page.evaluate((sid) => {
    const el = document.getElementById(sid);
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
  }, id);
  await settle(page, 1400);
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const s of sizes) {
    const context = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      deviceScaleFactor: 1,
      isMobile: s.mobile,
      hasTouch: s.mobile,
    });
    const page = await context.newPage();

    if (process.argv.includes("--boot")) {
      await page.goto(BASE, { waitUntil: "domcontentloaded" });
      await settle(page, 700);
      await page.screenshot({ path: `${OUT}/${s.name}-00-boot.png` });
    }

    await context.addInitScript(() => sessionStorage.setItem("ah-boot-seen", "1"));
    await page.goto(BASE, { waitUntil: "networkidle" });
    await settle(page, 2600);
    await page.screenshot({ path: `${OUT}/${s.name}-01-hero.png` });

    // Journey stations
    await scrollToSection(page, "journey");
    await page.screenshot({ path: `${OUT}/${s.name}-02-journey-intro.png` });
    const dots = page.locator("[data-dot]");
    const n = await dots.count();
    if (n > 0 && (await dots.first().isVisible())) {
      for (let i = 0; i < n; i++) {
        await dots.nth(i).click();
        await settle(page, 4800);
        await page.screenshot({ path: `${OUT}/${s.name}-03-station-${i + 1}.png` });
      }
    } else {
      const stations = page.locator(".station");
      for (let i = 0; i < (await stations.count()); i++) {
        await stations.nth(i).scrollIntoViewIfNeeded();
        await settle(page, 600);
        await page.screenshot({ path: `${OUT}/${s.name}-03-station-${i + 1}.png` });
      }
    }

    let k = 4;
    for (const id of sections) {
      if (!(await page.locator(`#${id}`).count())) continue;
      await scrollToSection(page, id);
      await page.screenshot({ path: `${OUT}/${s.name}-${String(k++).padStart(2, "0")}-${id}.png` });
    }

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await settle(page, 1400);
    await page.screenshot({ path: `${OUT}/${s.name}-${String(k).padStart(2, "0")}-footer.png` });
    await context.close();
  }
  await browser.close();
  console.log(`Screenshots saved to ${OUT}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
