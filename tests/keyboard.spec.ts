import { expect, test } from "./fixtures";

async function focusedLabel(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return "";
    return (el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.textContent || "").trim().replace(/\s+/g, " ");
  });
}

test("keyboard reachable @boot", async ({ page, browserName }) => {
  // Safari's Tab skips links unless "Press Tab to highlight each item" is on (Playwright's WebKit too), so there the
  // test checks the buttons and their focus rings; link order is covered by Chromium and Firefox.
  const linksTabbable = browserName !== "webkit";
  await page.goto("/");
  const width = page.viewportSize()!.width;

  if (width >= 1024) {
    // Desktop: nav → hero buttons → chat, each with a visible focus ring.
    const seen: string[] = [];
    for (let i = 0; i < 30 && !seen.includes(linksTabbable ? "See how I test" : "Send"); i++) {
      await page.keyboard.press("Tab");
      const label = await focusedLabel(page);
      seen.push(label);
      if (label) {
        const outline = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement;
          // Text inputs show the ring on their pill-shaped form (focus-within).
          const target = el.matches("input, textarea") && getComputedStyle(el).outlineStyle === "none" ? el.closest("form")! : el;
          const s = getComputedStyle(target);
          return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
        });
        expect(outline.style, `focus ring on "${label}"`).not.toBe("none");
        expect(outline.width, `focus ring on "${label}"`).toBeGreaterThanOrEqual(2);
      }
    }
    const nav = seen.indexOf("How I test");
    const heroCta = seen.indexOf("See how I test");
    const chat = seen.findIndex((s) => s.startsWith("Ask anything") || s === "What he tests");
    // DOM order since Update 2: nav → name → chat (it sits under the name on mobile) → lede and CTAs.
    if (!linksTabbable) {
      expect(chat, seen.join(" | ")).toBeGreaterThan(-1);
      return;
    }
    expect(nav, seen.join(" | ")).toBeGreaterThan(-1);
    expect(chat, seen.join(" | ")).toBeGreaterThan(nav);
    expect(heroCta, seen.join(" | ")).toBeGreaterThan(chat);
  } else {
    // Mobile: the menu traps focus and closes on Esc.
    const menuButton = page.getByRole("button", { name: "Menu" });
    await menuButton.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => {
        const d = document.getElementById("mobile-menu")!;
        const a = document.activeElement;
        return !a || a === document.body || d.contains(a);
      });
      expect(inside, `focus escaped the menu after ${i + 1} tabs`).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  }
});
