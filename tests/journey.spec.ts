import { expect, test } from "./fixtures";

test("scrolling through the Journey runs 1/5 to 5 passed", async ({ page }) => {
  await page.goto("/");
  const journey = page.locator(".journey");
  await journey.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  const mode = await journey.getAttribute("data-mode");
  if (mode === "static") {
    // Low-power touch devices (e.g. 4-core CI runners emulating phones) get the static list by design.
    await expect(journey.locator(".station")).toHaveCount(5);
    return;
  }

  const hud = page.locator(".journey-hud");
  // Scroll to the stage's start.
  await page.evaluate(() => {
    const stage = document.querySelector(".journey-stage")!.parentElement!;
    window.scrollTo(0, stage.getBoundingClientRect().top + window.scrollY + 2);
  });
  await expect(hud).toBeVisible();
  await expect(hud).toContainText("1/5");
  await expect(hud).toContainText("web.spec.ts");

  // Scroll step by step to the end of the pin; the HUD should advance and finish green.
  await page.evaluate(async () => {
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const about = document.getElementById("about")!;
    const end = about.getBoundingClientRect().top + window.scrollY - window.innerHeight;
    for (let y = window.scrollY; y < end; y += 220) {
      window.scrollTo(0, y);
      await sleep(40);
    }
    window.scrollTo(0, end - 2);
  });
  await expect(hud).toContainText("5 passed", { timeout: 8000 });
  await expect(page.locator("[data-dot]").last()).toHaveAttribute("aria-current", "step");
});
