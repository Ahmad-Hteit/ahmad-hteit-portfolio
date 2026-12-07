import { expect, scrollThrough, test } from "./fixtures";

test("no console errors @boot", async ({ page, baseURL }) => {
  const errors: string[] = [];
  const failed: string[] = [];
  const origin = new URL(baseURL!).origin;

  page.on("console", (msg) => {
    // Firefox reports GitHub refusing its own cookies on the footer's CI badge image: a browser privacy notice about
    // a third-party response, not an error in this page.
    if (msg.type() === "error" && !/Cookie “.+” has been rejected because it is in a cross-site context/.test(msg.text())) errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("requestfailed", (req) => {
    if (req.url().startsWith(origin)) failed.push(`${req.failure()?.errorText} ${req.url()}`);
  });
  page.on("response", (res) => {
    if (res.url().startsWith(origin) && res.status() >= 400) failed.push(`${res.status()} ${res.url()}`);
  });

  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await scrollThrough(page);
  await page.waitForTimeout(800);

  expect(errors, errors.join("\n")).toEqual([]);
  expect(failed, failed.join("\n")).toEqual([]);
});
