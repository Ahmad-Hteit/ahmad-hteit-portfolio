import { test as base, expect, type Page } from "@playwright/test";

/**
 * Every test starts past the boot sequence (it shows once per session); motion.spec covers the boot itself.
 * The chat is pinned to its scripted engine (sessionStorage "ah-chat"), so suites run against an AI-enabled
 * deployment never call the paid API. Only the opt-in @ai test (CHECK_AI=1) lets the AI answer.
 */
export const test = base.extend({
  page: async ({ page }, provide, testInfo) => {
    const ai = process.env.CHECK_AI === "1" && testInfo.title.includes("@ai");
    await page.addInitScript((scripted) => {
      sessionStorage.setItem("ah-boot-seen", "1");
      if (scripted) sessionStorage.setItem("ah-chat", "scripted");
    }, !ai);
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
