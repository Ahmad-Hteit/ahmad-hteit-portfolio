import { profile } from "../content/profile";
import { expect, test } from "./fixtures";

test("hero renders @boot", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: profile.name })).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByText(profile.now.text)).toBeVisible();
  await expect(page.locator("#chat")).toBeVisible();
  await expect(page.getByPlaceholder("Ask anything, e.g. does he use Appium?")).toBeVisible();
  // Landmarks
  await expect(page.locator("header")).toHaveCount(1);
  await expect(page.locator("main#main")).toHaveCount(1);
  await expect(page.locator("footer")).toHaveCount(1);
});
