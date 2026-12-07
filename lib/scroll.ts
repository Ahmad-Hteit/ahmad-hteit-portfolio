"use client";

import type Lenis from "lenis";

let instance: Lenis | null = null;
const listeners = new Set<() => void>();

export function setLenis(l: Lenis | null) {
  instance = l;
  listeners.forEach((fn) => fn());
}

export function getLenis() {
  return instance;
}

export function subscribeLenis(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/** Height of the fixed header, so anchor jumps land below it. */
function navOffset() {
  return document.querySelector("header")?.getBoundingClientRect().height ?? 0;
}

/**
 * Scroll to an element id (or "top"): lenis.scrollTo with the nav height as offset and an expo-out ease when Lenis
 * runs, native scrolling otherwise. Moves focus for keyboard users.
 */
export function scrollToId(id: string, opts: { focus?: boolean; offset?: number } = {}) {
  const target = id === "top" ? document.body : document.getElementById(id);
  if (!target) return;
  const offset = opts.offset ?? -navOffset();
  if (instance) {
    instance.scrollTo(id === "top" ? 0 : target, { offset, duration: 1.2, easing: expoOut });
  } else {
    const y = id === "top" ? 0 : target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y, behavior: reducedMotion() ? "auto" : "smooth" });
  }
  if (opts.focus && id !== "top") {
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }
}
