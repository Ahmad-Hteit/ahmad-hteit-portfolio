import { expect, test } from "./fixtures";

test("chat answers @boot", async ({ page }) => {
  await page.goto("/");
  const card = page.locator("#chat");
  await expect(card).toHaveAttribute("data-hydrated", "");
  const thread = card.getByRole("list", { name: "Conversation" });

  // The "Projects" chip renders the projects block.
  await card.getByRole("button", { name: "Projects", exact: true }).click();
  await expect(card).toHaveAttribute("data-expanded", "true");
  await expect(thread.locator("[data-block=projects]")).toBeVisible();

  // A free-form question about Appium mentions ET3 Labs.
  const input = card.getByPlaceholder("Ask anything, e.g. does he use Appium?");
  await input.fill("does he use appium?");
  await input.press("Enter");
  await expect(thread.locator("> li").last()).toContainText("ET3 Labs");

  // Nonsense gets the fallback reply plus chips.
  await input.fill("qwxz blorf vvv");
  await input.press("Enter");
  const last = thread.locator("> li").last();
  await expect(last).toContainText("I can answer questions about Ahmad's work");
  await expect(last.getByRole("button", { name: "Contact" })).toBeVisible();

  // Esc collapses the card.
  await input.press("Escape");
  await expect(card).toHaveAttribute("data-expanded", "false");
});

test("chat engine tolerates typos and ties", async ({ page }) => {
  await page.goto("/");
  const card = page.locator("#chat");
  await expect(card).toHaveAttribute("data-hydrated", "");
  const input = card.getByPlaceholder("Ask anything, e.g. does he use Appium?");
  const last = card.getByRole("list", { name: "Conversation" }).locator("> li").last();

  await input.fill("Has he done perfomance testing?"); // typo in "performance"
  await input.press("Enter");
  await expect(last).toContainText("k6 suites");

  await input.fill("is he certifed?"); // typo in "certified"
  await input.press("Enter");
  await expect(last).toContainText("AWS Certified SysOps");
  await expect(last).not.toContainText("ISTQB Foundation Level certified");
});

test("the expanded chat's close button is reachable by pointer", async ({ page }) => {
  await page.goto("/");
  const card = page.locator("#chat");
  await expect(card).toHaveAttribute("data-hydrated", "");
  await card.getByRole("button", { name: "Projects", exact: true }).click();
  await expect(card).toHaveAttribute("data-expanded", "true");
  // A real click/tap (not keyboard): fails if anything (e.g. the site header) sits on top of the button.
  await card.getByRole("button", { name: "Collapse chat" }).click({ timeout: 5000 });
  await expect(card).toHaveAttribute("data-expanded", "false");
});
