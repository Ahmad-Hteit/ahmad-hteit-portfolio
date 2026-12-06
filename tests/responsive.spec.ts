import { expect, scrollThrough, test } from "./fixtures";

test("works on a 360px screen @boot", async ({ page }) => {
  // Both Journey variants: the 3D stage, and the static list (reduced motion / low-power phones, e.g. on CI).
  for (const motion of ["no-preference", "reduce"] as const)
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.emulateMedia({ reducedMotion: motion });
    await page.setViewportSize({ width, height: 860 });
    await page.goto("/");
    await scrollThrough(page, 900);
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      const offenders = [...document.querySelectorAll<HTMLElement>("body *")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return false;
          // Ignore content inside elements that clip or scroll horizontally on purpose.
          let p: HTMLElement | null = el.parentElement;
          while (p && p !== document.body) {
            const ox = getComputedStyle(p).overflowX;
            if (ox !== "visible") return false;
            p = p.parentElement;
          }
          return r.right > doc.clientWidth + 1;
        })
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}.${el.className.toString().slice(0, 60)}`);
      return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, offenders };
    });
    expect(overflow.scrollWidth, `${motion} width ${width}: ${overflow.offenders.join(", ")}`).toBeLessThanOrEqual(overflow.clientWidth);
    expect(overflow.offenders, `${motion} width ${width}`).toEqual([]);
  }
});
