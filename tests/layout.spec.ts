import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/**
 * Update 3 layout sweep, run in the three desktop engines (Chromium, WebKit, Firefox). At every width the hero must
 * keep the name inside its column and clear of the chat card, nothing may scroll sideways, and no heading, button or
 * chip may clip its text. Measured after fonts load and the name animation ends (#hero[data-hero-ready]).
 */
const WIDTHS = [320, 360, 375, 390, 414, 600, 768, 820, 1024, 1100, 1180, 1280, 1366, 1440, 1470, 1512, 1536, 1600, 1710, 1728, 1920, 2560];
const SHORT = [
  { width: 1280, height: 720 },
  { width: 1366, height: 657 },
  { width: 1440, height: 789 },
];

test.beforeEach(({}, info) => {
  test.skip(!info.project.name.startsWith("desktop-"), "The sweep sets its own viewports; one run per desktop engine.");
});

async function ready(page: Page) {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("#hero[data-hero-ready]")).toHaveCount(1, { timeout: 30_000 });
}

type Box = { left: number; right: number; top: number; bottom: number };
const intersects = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

for (const width of WIDTHS) {
  test(`hero fits and nothing clips at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
    await ready(page);
    const m = await page.evaluate(() => {
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      };
      const col = document.querySelector(".hero-name-col")!;
      const lines = Array.from(document.querySelectorAll(".hero-name > span[aria-hidden]")).map((l) => {
        const r = document.createRange();
        r.selectNodeContents(l);
        const g = r.getBoundingClientRect();
        return { text: l.textContent, left: g.left, right: g.right, top: g.top, bottom: g.bottom };
      });
      const annot = Array.from(document.querySelectorAll(".hero-annot-svg, [data-annot-note]")).map(box);

      // Headings, buttons and chips whose text overflows their own box (ignoring hidden and decorative ones).
      const clipped = Array.from(document.querySelectorAll<HTMLElement>("h1, h2, h3, button, .btn, .chip"))
        .filter((el) => {
          if (el.closest("[aria-hidden='true'], [inert], dialog:not([open]), .sr-only") || el.classList.contains("sr-only")) return false;
          const r = el.getBoundingClientRect();
          if (r.width < 4 || r.height < 4) return false;
          return el.scrollWidth > el.clientWidth + 1;
        })
        .map((el) => `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 40)}" ${el.scrollWidth}>${el.clientWidth}`);

      // Side-gutter chrome must sit outside the page content.
      const page = document.querySelector("#hero .page")!;
      const pr = page.getBoundingClientRect();
      const ps = getComputedStyle(page);
      const content = { left: pr.left + parseFloat(ps.paddingLeft), right: pr.right - parseFloat(ps.paddingRight) };
      const rail = document.querySelector("nav[aria-label='Sections']");
      const railBox = rail && getComputedStyle(rail).display !== "none" ? box(rail) : null;

      const de = document.documentElement;
      return {
        col: box(col),
        lines,
        card: box(document.getElementById("chat")!),
        lede: box(document.querySelector(".hero-lede")!),
        role: box(document.querySelector(".hero-role")!),
        annot,
        clipped,
        overflowX: de.scrollWidth - de.clientWidth,
        content,
        railBox,
      };
    });

    for (const l of m.lines) {
      expect(l.left, `"${l.text}" starts inside its column`).toBeGreaterThanOrEqual(m.col.left - 0.5);
      expect(l.right, `"${l.text}" ends inside its column`).toBeLessThanOrEqual(m.col.right + 0.5);
    }
    const name = { left: Math.min(...m.lines.map((l) => l.left)), right: Math.max(...m.lines.map((l) => l.right)), top: Math.min(...m.lines.map((l) => l.top)), bottom: Math.max(...m.lines.map((l) => l.bottom)) };
    const sideBySide = m.card.top < name.bottom;
    if (sideBySide) expect(m.card.left - name.right, "name to chat card gap").toBeGreaterThanOrEqual(40);
    else expect(intersects(name, m.card), "stacked name and card don't touch").toBe(false);

    for (const a of m.annot) {
      expect(intersects(a, m.card), "annotation clear of the chat card").toBe(false);
      expect(intersects(a, m.lede), "annotation clear of the lede").toBe(false);
      expect(intersects(a, m.role), "annotation clear of the role line").toBe(false);
    }
    expect(m.overflowX, "no sideways scroll").toBeLessThanOrEqual(0);
    expect(m.clipped, "no clipped headings, buttons or chips").toEqual([]);
    if (m.railBox) expect(m.railBox.left, "section rail stays in the gutter").toBeGreaterThanOrEqual(m.content.right);
  });
}

for (const size of SHORT) {
  test(`primary button is above the fold at ${size.width}×${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await ready(page);
    const b = await page.getByRole("link", { name: "See how I test" }).first().boundingBox();
    expect(b).not.toBeNull();
    expect(b!.y).toBeGreaterThanOrEqual(0);
    expect(b!.y + b!.height).toBeLessThanOrEqual(size.height);
  });
}
