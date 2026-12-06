import { test as base, expect, type Page } from "@playwright/test";

/** Every test starts past the boot sequence (it shows once per session); motion.spec covers the boot itself. */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.addInitScript(() => sessionStorage.setItem("ah-boot-seen", "1"));
    await provide(page);
  },
});

export { expect };

/** Scroll the whole page in steps so every scroll-triggered entrance runs. */
export async function scrollThrough(page: Page, step = 700) {
  await page.evaluate(async (s) => {
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    for (let y = 0; y < document.documentElement.scrollHeight; y += s) {
      window.scrollTo(0, y);
      await sleep(60);
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await sleep(400);
  }, step);
}

export const isMobileProject = (name: string) => name.startsWith("mobile");
