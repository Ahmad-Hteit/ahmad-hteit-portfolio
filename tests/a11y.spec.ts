import AxeBuilder from "@axe-core/playwright";
import { expect, scrollThrough, test } from "./fixtures";

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`axe finds no serious or critical violations (motion: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    await scrollThrough(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    // Let scroll-triggered entrances finish (mid-fade text would read as low contrast).
    await page.waitForTimeout(2000);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    const report = serious
      .map((v) => `${v.impact} ${v.id}: ${v.help}\n  ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join("\n  ")}`)
      .join("\n");
    expect(serious, report).toEqual([]);
  });
}
