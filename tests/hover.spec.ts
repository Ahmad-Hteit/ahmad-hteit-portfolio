import { expect, isMobileProject, test } from "./fixtures";
import type { Locator, Page } from "@playwright/test";

/**
 * Hover follows the mouse after a card is opened and closed with it. Closing returns focus to the card; a mouse
 * user must not see that card stay lit and lifted (only keyboard focus keeps the light), and the hover highlight,
 * spotlight and cursor box must land on whatever card is under the pointer, even when the layout moved under a
 * resting mouse.
 */
test.beforeEach(({}, info) => {
  test.skip(isMobileProject(info.project.name), "Mouse hover only.");
});

const settle = (page: Page, ms = 900) => page.waitForTimeout(ms);

/**
 * Bring an element to ~260px from the top. Sections above mount and pin as they near the viewport, and the Journey
 * snaps, so one jump can land somewhere else: re-apply until it holds.
 */
async function bringIntoView(page: Page, el: Locator) {
  await expect
    .poll(
      async () => {
        const top = await el.evaluate((n) => {
          const t = n.getBoundingClientRect().top;
          if (t < 120 || t > 520) window.scrollTo(0, t + window.scrollY - 260);
          return t;
        });
        await page.waitForTimeout(500);
        return top >= 120 && top <= 520 ? (await el.evaluate((n) => n.getBoundingClientRect().top)) === top : false;
      },
      { timeout: 20_000 },
    )
    .toBe(true);
}

/**
 * The closed card is back to rest while another card is hovered: no lift, no light, no focus ring, and in a group
 * (experience) dimmed like the other cards.
 */
async function expectAtRest(card: Locator, inGroup: boolean) {
  await expect(card).not.toHaveAttribute("data-hot");
  await expect
    .poll(() =>
      card.evaluate((el) => {
        const cs = getComputedStyle(el);
        const ring = el.querySelector(":focus-visible:not([data-quiet-focus])");
        return {
          translate: cs.translate === "none" || cs.translate === "0px" ? "rest" : cs.translate,
          lit: cs.getPropertyValue("--lit").trim() || "0",
          ring: !!ring,
          dimmed: Number(cs.opacity) < 0.7,
        };
      }),
    )
    .toEqual({ translate: "rest", lit: "0", ring: false, dimmed: inGroup });
}

/** The hovered card is hot, its spotlight sits under the pointer, and the cursor box hugs it. */
async function expectHovered(page: Page, card: Locator, at: { x: number; y: number }) {
  await expect(card).toHaveAttribute("data-hot");
  await expect
    .poll(
      () =>
        card.evaluate((el, p) => {
          const b = el.getBoundingClientRect();
          const mx = parseFloat(el.style.getPropertyValue("--mx"));
          const my = parseFloat(el.style.getPropertyValue("--my"));
          const box = document.querySelector<SVGRectElement>(".cursor-box-line");
          const bx = box ? Number(box.getAttribute("x")) + 4 : b.left;
          const by = box ? Number(box.getAttribute("y")) + 4 : b.top;
          // Within a pixel counts as on target (sub-pixel layout and the eased box).
          const r = (n: number) => (Math.abs(n) <= 1 ? 0 : Math.round(n));
          return { spotX: r(mx - (p.x - b.left)), spotY: r(my - (p.y - b.top)), boxX: r(bx - b.left), boxY: r(by - b.top) };
        }, at),
      // Generous: WebKit on a Windows runner renders in software at a few frames per second, and the box eases in.
      { timeout: 20_000 },
    )
    .toEqual({ spotX: 0, spotY: 0, boxX: 0, boxY: 0 });
}

test("after an experience entry is opened and closed with the mouse, hover follows the mouse", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("#experience [data-card]");
  await bringIntoView(page, cards.nth(0));

  await cards.nth(0).locator("button").first().click();
  await expect(cards.nth(0)).toHaveAttribute("data-open", "true");
  await settle(page, 1500);
  await cards.nth(0).getByRole("button", { name: /^Close/ }).click();
  await expect(cards.nth(0)).toHaveAttribute("data-open", "false");
  await settle(page, 1500);

  const other = cards.nth(2);
  const b = (await other.boundingBox())!;
  const at = { x: Math.round(b.x + 60), y: Math.round(b.y + 30) };
  await page.mouse.move(at.x, at.y, { steps: 4 });
  await settle(page, 700);
  await expectHovered(page, other, at);
  await expectAtRest(cards.nth(0), true);
});

test("after a project panel is opened and closed with the mouse, hover follows the mouse", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("#projects [data-card]");
  await bringIntoView(page, page.locator("#projects-title"));

  await cards.nth(0).getByRole("button").first().click();
  const close = page.getByRole("button", { name: "Close project details" });
  await expect(close).toBeVisible();
  await settle(page, 1200);
  await close.click();
  await expect(page.locator(".project-dialog")).toHaveCount(0);
  await settle(page, 600);

  const other = cards.nth(1);
  const b = (await other.boundingBox())!;
  const at = { x: Math.round(b.x + 80), y: Math.round(b.y + 60) };
  await page.mouse.move(at.x, at.y, { steps: 4 });
  await settle(page, 700);
  await expectHovered(page, other, at);
  await expectAtRest(cards.nth(0), false);
});

test("a card that slides under a resting mouse takes the hover", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("#experience [data-card]");
  await bringIntoView(page, cards.nth(0));

  // Rest the mouse on the second entry, then open the first one from the keyboard: the cards below slide down.
  const second = cards.nth(1);
  const b = (await second.boundingBox())!;
  await page.mouse.move(b.x + 60, b.y + 30, { steps: 4 });
  await settle(page, 500);
  await expect(second).toHaveAttribute("data-hot");
  await cards.nth(0).locator("button").first().focus();
  await page.keyboard.press("Enter");
  await expect(cards.nth(0)).toHaveAttribute("data-open", "true");
  await settle(page, 1800);

  const hot = await page.evaluate(
    ([x, y]) => {
      const under = document.elementFromPoint(x, y)?.closest("#experience .ic") ?? null;
      const hot = document.querySelector("#experience .ic[data-hot]");
      return under === hot;
    },
    [b.x + 60, b.y + 30],
  );
  expect(hot).toBe(true);
});
