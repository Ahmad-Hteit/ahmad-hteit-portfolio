"use client";

import { useSyncExternalStore } from "react";

/**
 * Scroll-driven effects (ScrollTrigger setups, the Journey's 3D stage, Lenis, the R3F field) start on the
 * visitor's first interaction, or right away when the page loads already scrolled (reload, deep link).
 * Until then every section renders statically in its final state, so nothing is hidden and the main thread
 * stays free while the page loads.
 */
let ready = false;
const listeners = new Set<() => void>();
let armed = false;

const EVENTS = ["scroll", "wheel", "touchstart", "pointerdown", "keydown", "pointermove"] as const;

function fire() {
  if (ready) return;
  ready = true;
  EVENTS.forEach((e) => window.removeEventListener(e, fire, true));
  listeners.forEach((fn) => fn());
}

function arm() {
  if (armed || typeof window === "undefined") return;
  armed = true;
  if (window.scrollY > 0 || location.hash) {
    fire();
    return;
  }
  EVENTS.forEach((e) => window.addEventListener(e, fire, { capture: true, passive: true, once: true }));
}

function subscribe(fn: () => void) {
  arm();
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useFxReady() {
  return useSyncExternalStore(
    subscribe,
    () => ready,
    () => false,
  );
}
