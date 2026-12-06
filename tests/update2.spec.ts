import { projects } from "../content/profile";
import { chatMode } from "../content/chat";
import { expect, test } from "./fixtures";

const LOCAL = !process.env.BASE_URL;

/** Wait until React has hydrated (clicks before that hit server HTML without handlers). */
async function hydrated(page: import("@playwright/test").Page) {
  await expect(page.locator("#chat[data-hydrated]")).toHaveCount(1);
}

test("an experience card opens to the full column width and wraps all its content", async ({ page }) => {
  await page.goto("/#experience");
  await hydrated(page);
  const head = page.getByRole("button", { name: /^Publicis Groupe/ });
  await head.click();
  await expect(head).toHaveAttribute("aria-expanded", "true");
  const card = page.locator('[data-card="publicis"]');
  await expect(card).toHaveAttribute("data-open", "true");
  // Let the Flip animation and the detail stagger finish.
  await page.waitForTimeout(1400);
  const m = await card.evaluate((el) => {
    const li = el.parentElement!;
    const column = li.clientWidth - parseFloat(getComputedStyle(li).paddingLeft);
    const box = el.getBoundingClientRect();
    const bottoms = Array.from(el.querySelectorAll("[data-detail], [data-stack] li")).map((x) => x.getBoundingClientRect().bottom);
    return { width: box.width, column, top: box.top, bottom: box.bottom, height: box.height, contentBottom: Math.max(...bottoms) };
  });
  expect(Math.abs(m.width - m.column), "open card spans the content column").toBeLessThanOrEqual(2);
  expect(m.contentBottom, "the card's box wraps every highlight and stack chip").toBeLessThanOrEqual(m.bottom);
  expect(m.height).toBeGreaterThan(200);
});

test("only one experience card is open at a time, and Esc closes it", async ({ page }) => {
  await page.goto("/#experience");
  await hydrated(page);
  const first = page.getByRole("button", { name: /^Publicis Groupe/ });
  const second = page.getByRole("button", { name: /^Vanrise Solutions/ });
  await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await page.waitForTimeout(900);
  await second.click();
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator('[data-card][data-open="true"]')).toHaveCount(1);
  await page.waitForTimeout(900);
  await second.focus();
  await page.keyboard.press("Escape");
  await expect(second).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator('[data-card][data-open="true"]')).toHaveCount(0);
});

test("the project dialog opens, traps focus, closes on Esc and returns focus to the card", async ({ page }) => {
  await page.goto("/#projects");
  await hydrated(page);
  const name = projects[0].name;
  const open = page.getByRole("button", { name: new RegExp(`^${name}\\s*: open details$`) });
  await open.click();
  const dialog = page.getByRole("dialog", { name });
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(900);
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    const inside = await page.evaluate(() => !!document.activeElement?.closest(".project-dialog"));
    expect(inside, `Tab ${i + 1} stays inside the dialog`).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
});

test("every Download CV link returns a PDF", async ({ page, request }) => {
  await page.goto("/");
  const href = await page.locator("a[download]").first().getAttribute("href");
  expect(href).toBe("/cv/Ahmad-Hteit-CV.pdf");
  const res = await request.get(href!);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("application/pdf");
});

test("the chat header shows the right mode", async ({ page }) => {
  await page.goto("/");
  const mode = page.locator("#chat [data-chat-mode]");
  const kind = await mode.getAttribute("data-chat-mode");
  await expect(mode).toHaveText(kind === "ai" ? chatMode.ai : chatMode.scripted);
  // The local server always runs with CHAT_AI=off.
  if (LOCAL) expect(kind).toBe("scripted");
});

test("AI mode answers with profile facts @ai", async ({ page }) => {
  test.skip(process.env.CHECK_AI !== "1", "Calls the paid API: run with CHECK_AI=1 against an AI-enabled deployment.");
  await page.goto("/");
  await expect(page.locator("#chat [data-chat-mode]")).toHaveText(chatMode.ai);
  const input = page.locator("#chat-input");
  await input.fill("Would Ahmad be a good fit for a fintech QA role?");
  await input.press("Enter");
  const last = page.locator("#chat").getByRole("list", { name: "Conversation" }).locator("> li").last();
  await expect(last).toContainText(/Vanrise|billing|SQL|k6|Publicis/, { timeout: 30_000 });
});
