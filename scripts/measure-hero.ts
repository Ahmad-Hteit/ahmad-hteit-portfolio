/**
 * Hero fit report: for each viewport width and engine, the gap between the name's glyphs and the chat card,
 * how far each name line runs past its column, horizontal overflow, the primary button's bottom edge at short
 * laptop sizes, and how many elements use backdrop-filter. Writes JSON + a markdown table.
 *
 * Usage: BASE_URL=https://ahmad-hteit.vercel.app MEASURE_OUT=review/before-3 npx tsx scripts/measure-hero.ts
 */
import { chromium, firefox, webkit, type Browser, type Page } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = process.env.MEASURE_OUT ?? "review/measure";
const ENGINES = (process.env.ENGINES ?? "chromium,webkit,firefox").split(",");
const WIDTHS = [320, 360, 375, 390, 414, 600, 768, 820, 1024, 1100, 1180, 1280, 1366, 1440, 1470, 1512, 1536, 1600, 1710, 1728, 1920, 2560];
const SHORT = [
  { width: 1280, height: 720 },
  { width: 1366, height: 657 },
  { width: 1440, height: 789 },
];

type Row = { engine: string; width: number; gap: number | null; stacked: boolean; overColumn: number; overflowX: number };

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  // After Update 3 the hero sets data-hero-ready; before it, wait out the name animation.
  await page.locator("[data-hero-ready]").waitFor({ timeout: 6000 }).catch(() => page.waitForTimeout(3500));
}

function measure(page: Page) {
  return page.evaluate(() => {
    const lines = Array.from(document.querySelectorAll<HTMLElement>(".hero-name > span[aria-hidden]"));
    const card = document.getElementById("chat")!.getBoundingClientRect();
    let right = -Infinity;
    let bottom = -Infinity;
    let over = -Infinity;
    for (const l of lines) {
      const r = document.createRange();
      r.selectNodeContents(l);
      const g = r.getBoundingClientRect();
      right = Math.max(right, g.right);
      bottom = Math.max(bottom, g.bottom);
      // The column is the name's grid cell: the nearest ancestor that is a direct child of the hero grid.
      let col: HTMLElement | null = l;
      while (col && col.parentElement && !col.parentElement.matches("#hero .page, #hero [data-hero-grid]")) col = col.parentElement;
      const c = col!.getBoundingClientRect();
      over = Math.max(over, g.right - c.right);
    }
    const stacked = card.top >= bottom - 1;
    const de = document.documentElement;
    return { gap: stacked ? null : Math.round(card.left - right), stacked, overColumn: Math.round(over), overflowX: de.scrollWidth - de.clientWidth };
  });
}

async function run(name: string, launch: () => Promise<Browser>) {
  const browser = await launch();
  const rows: Row[] = [];
  const short: { engine: string; size: string; ctaBottom: number; fits: boolean }[] = [];
  let blurCount = 0;
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(() => {
    sessionStorage.setItem("ah-boot-seen", "1");
    sessionStorage.setItem("ah-chat", "scripted");
  });
  const page = await context.newPage();
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
    await page.goto(BASE, { waitUntil: "load" });
    await settle(page);
    rows.push({ engine: name, width, ...(await measure(page)) });
  }
  for (const s of SHORT) {
    await page.setViewportSize(s);
    await page.goto(BASE, { waitUntil: "load" });
    await settle(page);
    const b = await page.getByRole("link", { name: "See how I test" }).first().boundingBox();
    const bottom = Math.round((b?.y ?? 0) + (b?.height ?? 0));
    short.push({ engine: name, size: `${s.width}×${s.height}`, ctaBottom: bottom, fits: bottom <= s.height });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BASE, { waitUntil: "load" });
  await settle(page);
  // Scroll through once so lazily mounted glass (HUD, dialogs aside) is in the DOM.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 900) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  blurCount = await page.evaluate(
    () =>
      Array.from(document.querySelectorAll<HTMLElement>("*")).filter((el) => {
        const s = getComputedStyle(el) as CSSStyleDeclaration & { webkitBackdropFilter?: string };
        const v = s.backdropFilter || s.webkitBackdropFilter || "none";
        return v !== "none" && v !== "";
      }).length,
  );
  await browser.close();
  return { rows, short, blurCount };
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const launchers: Record<string, () => Promise<Browser>> = {
    chromium: () => chromium.launch(),
    webkit: () => webkit.launch(),
    firefox: () => firefox.launch(),
  };
  const all: ({ engine: string } & Awaited<ReturnType<typeof run>>)[] = [];
  for (const e of ENGINES) all.push({ engine: e, ...(await run(e, launchers[e])) });
  await writeFile(`${OUT}/hero-fit.json`, JSON.stringify(all, null, 2));

  const head = `| Width | ${all.map((a) => `${a.engine} gap / past column`).join(" | ")} |\n|---|${all.map(() => "---").join("|")}|`;
  const body = WIDTHS.map((w) => {
    const cells = all.map((a) => {
      const r = a.rows.find((x) => x.width === w)!;
      const gap = r.stacked ? "stacked" : `${r.gap}px`;
      return `${gap} / ${r.overColumn > 0 ? `+${r.overColumn}` : r.overColumn}px${r.overflowX > 0 ? ` (x-overflow ${r.overflowX})` : ""}`;
    });
    return `| ${w} | ${cells.join(" | ")} |`;
  }).join("\n");
  const shortT = all.flatMap((a) => a.short.map((s) => `| ${s.engine} | ${s.size} | ${s.ctaBottom} | ${s.fits ? "yes" : "no"} |`)).join("\n");
  const blur = all.map((a) => `${a.engine}: ${a.blurCount}`).join(", ");
  const md = `${head}\n${body}\n\n| Engine | Viewport | CTA bottom | Fits |\n|---|---|---|---|\n${shortT}\n\nElements with backdrop-filter at 1440×900: ${blur}\n`;
  await writeFile(`${OUT}/hero-fit.md`, md);
  console.log(md);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
