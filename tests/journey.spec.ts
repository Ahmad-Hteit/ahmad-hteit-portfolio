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
  // Scroll to the stage's start. Under load a smooth scroll or snap still in flight can carry the stage on, so the
  // position is re-applied until the HUD settles on the first station.
  await expect
    .poll(
      async () => {
        await page.evaluate(() => {
          const stage = document.querySelector(".journey-stage")!.parentElement!;
          window.scrollTo(0, stage.getBoundingClientRect().top + window.scrollY + 2);
        });
        await page.waitForTimeout(400);
        return hud.textContent();
      },
      { timeout: 15_000 },
    )
    .toContain("1/5");
  await expect(hud).toBeVisible();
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
  await expect(hud).toContainText("5 passed", { timeout: 15_000 });
  await expect(page.locator("[data-dot]").last()).toHaveAttribute("aria-current", "step");
});

test("the locator highlight lands on its target", async ({ page }) => {
  await page.goto("/");
  const journey = page.locator(".journey");
  await journey.scrollIntoViewIfNeeded();
  if ((await journey.getAttribute("data-mode")) === "static") return;
  await page.evaluate(() => {
    const stage = document.querySelector(".journey-stage")!.parentElement!;
    window.scrollTo(0, stage.getBoundingClientRect().top + window.scrollY + 2);
  });
  // web.spec: around 2.0–2.6s into the station the highlight rests on the "Sign in" button.
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const root = document.querySelector('.station[data-station="0"]')!;
          const c = (el: Element) => {
            const b = el.getBoundingClientRect();
            return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
          };
          const hl = c(root.querySelector("[data-hl]")!);
          const t = c(root.querySelector("[data-signin]")!);
          return Math.max(Math.abs(hl.x - t.x), Math.abs(hl.y - t.y));
        }),
      { timeout: 6000, intervals: [100] },
    )
    .toBeLessThan(12);
});
