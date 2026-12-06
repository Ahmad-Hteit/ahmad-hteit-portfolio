"use client";

import { gsap } from "@/lib/gsap";

/**
 * Time-based screen animations, one per station. Each returns a paused timeline that starts from the
 * station's initial state and ends in the final state the markup already shows. The stage restarts a
 * station's timeline when it becomes active and pauses it when it leaves.
 */

type Steps = HTMLElement[];

/** Offset of `el` relative to `root`, ignoring transforms (safe inside the rotated 3D stage). */
function offsetWithin(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function q<T extends Element = HTMLElement>(root: Element, sel: string) {
  return root.querySelector<T>(sel)!;
}

function stepState(tl: gsap.core.Timeline, step: HTMLElement, state: "pending" | "run" | "pass" | "fail", at: number | string) {
  const parts = {
    pending: step.querySelector("[data-s=pending]"),
    run: step.querySelector("[data-s=run]"),
    pass: step.querySelector("[data-s=pass]"),
    fail: step.querySelector("[data-s=fail]"),
  };
  (Object.keys(parts) as (keyof typeof parts)[]).forEach((k) => {
    if (parts[k]) tl.set(parts[k], { opacity: k === state ? 1 : 0 }, at);
  });
  tl.set(step, { attr: { "data-state": state } }, at);
}

function resetSteps(tl: gsap.core.Timeline, steps: Steps) {
  steps.forEach((s) => stepState(tl, s, "pending", 0));
}

/**
 * Moves the locator highlight onto `target`. Positions are measured against the highlight's own offsetParent,
 * lazily (function-based values), so they're right for the current layout each time the station restarts
 * (the stage calls `invalidate()` before `restart()`).
 */
function moveHighlight(tl: gsap.core.Timeline, root: HTMLElement, target: HTMLElement, label: string, at: number | string) {
  const hl = q(root, "[data-hl]");
  const tip = q(root, "[data-hl-tip]");
  const box = () => offsetWithin(target, hl.offsetParent as HTMLElement);
  tl.to(
    hl,
    {
      x: () => box().x - 3,
      y: () => box().y - 3,
      width: () => box().w + 6,
      height: () => box().h + 6,
      opacity: 1,
      duration: 0.45,
      ease: "power3.inOut",
    },
    at,
  );
  tl.set(tip, { textContent: label }, at);
}

function typeInto(tl: gsap.core.Timeline, el: HTMLElement, text: string, duration: number, at: number | string) {
  const o = { n: 0 };
  tl.set(el, { textContent: "" }, at);
  tl.fromTo(
    o,
    { n: 0 },
    {
      n: text.length,
      duration,
      ease: "none",
      onUpdate: () => {
        el.textContent = text.slice(0, Math.round(o.n));
      },
    },
    at,
  );
}

export function webTimeline(device: HTMLElement, steps: Steps) {
  const root = q(device, "[data-root]");
  const tl = gsap.timeline({ paused: true });
  const login = q(root, "[data-view=login]");
  const leadsView = q(root, "[data-view=leads]");
  const url = q(device, "[data-url]");
  const email = q(root, "[data-email]");
  const emailField = q(root, "[data-email-field]");
  const signin = q(root, "[data-signin]");
  const heading = q(root, "[data-heading]");
  const hl = q(root, "[data-hl]");
  const error = steps[3]?.querySelector<HTMLElement>("[data-error]");

  resetSteps(tl, steps);
  tl.set(login, { opacity: 1 }, 0)
    .set(leadsView, { opacity: 0 }, 0)
    .set(url, { textContent: "/login" }, 0)
    .set(email, { textContent: "" }, 0)
    .set(hl, { opacity: 0 }, 0)
    .set(heading, { textContent: "Leads" }, 0);
  if (error) tl.set(error, { opacity: 0, height: 0 }, 0);

  stepState(tl, steps[0], "run", 0.1);
  stepState(tl, steps[0], "pass", 0.5);

  stepState(tl, steps[1], "run", 0.6);
  moveHighlight(tl, root, emailField, "getByLabel('Email')", 0.6);
  typeInto(tl, email, "qa@example.com", 0.7, 1.05);
  stepState(tl, steps[1], "pass", 1.8);

  stepState(tl, steps[2], "run", 1.9);
  moveHighlight(tl, root, signin, "getByRole('button', { name: 'Sign in' })", 1.9);
  tl.to(signin, { scale: 0.96, duration: 0.1, yoyo: true, repeat: 1, ease: "power1.inOut" }, 2.4);
  tl.to(login, { opacity: 0, duration: 0.3 }, 2.6)
    .set(url, { textContent: "/leads" }, 2.6)
    .set(heading, { textContent: "Lead" }, 2.6)
    .to(leadsView, { opacity: 1, duration: 0.3 }, 2.65);
  stepState(tl, steps[2], "pass", 2.7);

  // The planted bug: the heading renders "Lead", the assertion fails red for 300ms, then re-runs green.
  stepState(tl, steps[3], "run", 2.8);
  moveHighlight(tl, root, heading, "getByRole('heading', { name: 'Leads' })", 2.8);
  stepState(tl, steps[3], "fail", 3.3);
  if (error) tl.to(error, { opacity: 1, height: "auto", duration: 0.15, ease: "power2.out" }, 3.3);
  tl.set(heading, { textContent: "Leads" }, 3.6);
  stepState(tl, steps[3], "run", 3.6);
  if (error) tl.to(error, { opacity: 0, height: 0, duration: 0.2, ease: "power2.in" }, 3.6);
  stepState(tl, steps[3], "pass", 3.95);
  tl.to(hl, { opacity: 0, duration: 0.4 }, 4.6);
  return tl;
}

export function mobileTimeline(device: HTMLElement, steps: Steps) {
  const root = q(device, "[data-root]");
  const tl = gsap.timeline({ paused: true });
  const login = q(root, "[data-view=login]");
  const shop = q(root, "[data-view=shop]");
  const badge = q(root, "[data-badge]");
  const ripple = q(root, "[data-ripple]");
  const hl = q(root, "[data-hl]");
  const loginBtn = q(root, "[data-t=login]");
  const add = q(root, "[data-t=add-to-cart]");
  const cart = q(root, "[data-t=cart-badge]");

  const tap = (target: HTMLElement, at: number) => {
    const b = () => offsetWithin(target, ripple.offsetParent as HTMLElement);
    tl.set(ripple, { x: () => b().x + b().w / 2 - 20, y: () => b().y + b().h / 2 - 20, scale: 0.2, opacity: 0.9 }, at);
    tl.to(ripple, { scale: 2.4, opacity: 0, duration: 0.55, ease: "expo.out" }, at);
  };

  resetSteps(tl, steps);
  tl.set(login, { opacity: 1 }, 0).set(shop, { opacity: 0 }, 0).set(badge, { scale: 0, textContent: "0" }, 0).set(hl, { opacity: 0 }, 0);

  stepState(tl, steps[0], "run", 0.2);
  moveHighlight(tl, root, loginBtn, "~login", 0.2);
  tap(loginBtn, 0.8);
  tl.to(login, { opacity: 0, duration: 0.3 }, 1.1).to(shop, { opacity: 1, duration: 0.3 }, 1.15);
  stepState(tl, steps[0], "pass", 1.2);

  stepState(tl, steps[1], "run", 1.4);
  moveHighlight(tl, root, add, "~add-to-cart", 1.4);
  tap(add, 1.95);
  tl.set(badge, { textContent: "1" }, 2.05).to(badge, { scale: 1, duration: 0.35, ease: "back.out(3)" }, 2.05);
  tap(add, 2.45);
  tl.set(badge, { textContent: "2" }, 2.55).fromTo(badge, { scale: 1.4 }, { scale: 1, duration: 0.35, ease: "back.out(3)" }, 2.55);
  stepState(tl, steps[1], "pass", 2.6);

  stepState(tl, steps[2], "run", 2.8);
  moveHighlight(tl, root, cart, "~cart-badge", 2.8);
  stepState(tl, steps[2], "pass", 3.4);
  tl.to(hl, { opacity: 0, duration: 0.4 }, 4.2);
  return tl;
}

export function loadTimeline(device: HTMLElement, steps: Steps) {
  const root = q(device, "[data-root]");
  const tl = gsap.timeline({ paused: true });
  const vuPath = q<SVGPathElement>(root, "[data-vu-path]");
  const p95Path = q<SVGPathElement>(root, "[data-p95-path]");
  const vus = q(root, "[data-vus]");
  const err = q(root, "[data-err]");
  const checks = Array.from(root.querySelectorAll<HTMLElement>("[data-check]"));

  resetSteps(tl, steps);
  tl.set([vuPath, p95Path], { drawSVG: "0%" }, 0).set(vus, { textContent: "0" }, 0).set(err, { textContent: "0.0%" }, 0);
  checks.forEach((c) => {
    tl.set(c.querySelector("[data-tick-pending]"), { opacity: 1 }, 0).set(c.querySelector("[data-tick-pass]"), { opacity: 0 }, 0);
  });

  stepState(tl, steps[0], "run", 0.1);
  tl.to([vuPath, p95Path], { drawSVG: "100%", duration: 3.2, ease: "none" }, 0.2);
  // VU counter follows the stages: 0 → 50 → 200 → 0 across the 400-unit chart (x: 60, 120, 180, 280, 340).
  const vu = { v: 0 };
  const set = () => (vus.textContent = String(Math.round(vu.v)));
  tl.set(vu, { v: 0 }, 0)
    .to(vu, { v: 50, duration: 0.48, ease: "none", onUpdate: set }, 0.2)
    .to(vu, { v: 200, duration: 0.48, ease: "none", onUpdate: set }, 1.16)
    .to(vu, { v: 0, duration: 0.48, ease: "none", onUpdate: set }, 2.44);
  stepState(tl, steps[0], "pass", 3.4);
  tl.set(err, { textContent: "0.2%" }, 1.2);
  stepState(tl, steps[1], "run", 3.4);
  tl.set(checks[0].querySelector("[data-tick-pending]"), { opacity: 0 }, 3.7).set(checks[0].querySelector("[data-tick-pass]"), { opacity: 1 }, 3.7);
  stepState(tl, steps[1], "pass", 3.7);
  stepState(tl, steps[2], "run", 3.8);
  tl.set(checks[1].querySelector("[data-tick-pending]"), { opacity: 0 }, 4.05).set(checks[1].querySelector("[data-tick-pass]"), { opacity: 1 }, 4.05);
  stepState(tl, steps[2], "pass", 4.05);
  return tl;
}

export function dataTimeline(device: HTMLElement, steps: Steps) {
  const root = q(device, "[data-root]");
  const tl = gsap.timeline({ paused: true });
  const sql = q(root, "[data-sql]");
  const sqlResult = q(root, "[data-sql-result]");
  const redis = q(root, "[data-redis]");
  const redisResult = q(root, "[data-redis-result]");
  const match = q(root, "[data-match]");

  resetSteps(tl, steps);
  tl.set([sqlResult, redisResult], { opacity: 0 }, 0)
    .set(match.querySelector("[data-tick-pending]"), { opacity: 1 }, 0)
    .set(match.querySelector("[data-tick-pass]"), { opacity: 0 }, 0)
    .set(redis, { textContent: "" }, 0);

  stepState(tl, steps[0], "run", 0.1);
  typeInto(tl, sql, "SELECT COUNT(*) FROM orders WHERE user_id = 1187;", 1.3, 0.2);
  tl.to(sqlResult, { opacity: 1, duration: 0.2 }, 1.65);
  stepState(tl, steps[0], "pass", 1.7);
  stepState(tl, steps[1], "run", 1.8);
  typeInto(tl, redis, "GET cart:1187", 0.5, 1.9);
  tl.to(redisResult, { opacity: 1, duration: 0.2 }, 2.55);
  stepState(tl, steps[1], "pass", 2.6);
  stepState(tl, steps[2], "run", 2.75);
  tl.set(match.querySelector("[data-tick-pending]"), { opacity: 0 }, 3.15).set(match.querySelector("[data-tick-pass]"), { opacity: 1 }, 3.15);
  stepState(tl, steps[2], "pass", 3.15);
  return tl;
}

export function buildTimeline(device: HTMLElement, steps: Steps) {
  const tl = gsap.timeline({ paused: true });
  const cards = Array.from(device.querySelectorAll<HTMLElement>("[data-build-card]"));
  resetSteps(tl, steps);
  // fromTo (not from): the stage invalidates before each restart, and a from() would re-record a half-faded state.
  tl.fromTo(cards, { opacity: 0, yPercent: 12 }, { opacity: 1, yPercent: 0, duration: 0.8, stagger: 0.06, ease: "expo.out" }, 0.1);
  steps.forEach((s, i) => {
    stepState(tl, s, "run", 0.2 + i * 0.35);
    stepState(tl, s, "pass", 0.45 + i * 0.35);
  });
  return tl;
}

export const stationTimelines = [webTimeline, mobileTimeline, loadTimeline, dataTimeline, buildTimeline];
