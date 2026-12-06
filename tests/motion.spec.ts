import { expect, test as base } from "@playwright/test";
import { test } from "./fixtures";

base.describe("reduced motion", () => {
  base.use({ reducedMotion: "reduce" });

  base("no boot overlay and a static Journey", async ({ page }) => {
    // Fresh session (no fixture), so the boot would show if motion were allowed.
    await page.goto("/");
    await expect(page.locator("[data-boot-overlay]")).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-boot"))).toBe(false);

    const journey = page.locator(".journey");
    await expect(journey).toHaveAttribute("data-mode", "static");
    const stations = journey.locator(".station");
    await expect(stations).toHaveCount(5);
    for (let i = 0; i < 5; i++) {
      await stations.nth(i).scrollIntoViewIfNeeded();
      await expect(stations.nth(i)).toBeVisible();
      await expect(stations.nth(i).locator("h3")).toBeVisible();
    }
    // No pinned stage, no HUD.
    await expect(page.locator(".journey-hud")).toBeHidden();
  });
});

base("boot sequence shows once per session and hands off", async ({ page }) => {
  await page.goto("/");
  const overlay = page.locator("[data-boot-overlay]");
  await expect(overlay).toBeVisible();
  await expect(overlay.getByText("6 passed")).toBeVisible();
  await expect(overlay).toBeHidden({ timeout: 4000 });
  await page.reload();
  await expect(overlay).toBeHidden();
});

test("any key skips the boot", async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto("/");
  const overlay = page.locator("[data-boot-overlay]");
  await expect(overlay).toBeVisible();
  // The overlay paints before hydration; keys are handled once the controller is mounted.
  await page.locator("[data-boot-overlay][data-boot-ready]").waitFor({ state: "attached", timeout: 1200 }).catch(() => {});
  await page.keyboard.press("Space");
  await expect(overlay).toBeHidden({ timeout: 1500 });
  await context.close();
});
