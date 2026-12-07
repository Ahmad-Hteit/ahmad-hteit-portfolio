"use client";

import { useSyncExternalStore } from "react";
import { ScrollTrigger } from "@/lib/gsap";

/**
 * Scroll-driven effects (ScrollTrigger setups, the Journey's 3D stage, Lenis, the R3F field) start on the
 * visitor's first interaction, or right away when the page loads already scrolled (reload, deep link).
 * Until then every section renders statically in its final state, so nothing is hidden and the main thread
 * stays free while the page loads.
 *
 * Update 3: effects start only once web fonts are ready and the loaded images have decoded (capped at 1.5 s), so
 * every ScrollTrigger measures final layout; then one ScrollTrigger.refresh() runs after they are all created.
 */
let ready = false;
const listeners = new Set<() => void>();
let armed = false;

const EVENTS = ["scroll", "wheel", "touchstart", "pointerdown", "keydown", "pointermove"] as const;

let firing = false;

function settled(): Promise<unknown> {
  const images = Array.from(document.images)
    .filter((img) => img.loading !== "lazy" || img.complete)
    .map((img) => img.decode().catch(() => undefined));
  const cap = new Promise((r) => setTimeout(r, 1500));
  return Promise.race([Promise.all([document.fonts.ready, ...images]), cap]);
}

function fire() {
  if (firing) return;
  firing = true;
  EVENTS.forEach((e) => window.removeEventListener(e, fire, true));
  void settled().then(() => {
    ready = true;
    listeners.forEach((fn) => fn());
    // Listeners re-render synchronously (useSyncExternalStore) and create their triggers in layout effects;
    // one refresh afterwards measures everything together.
    setTimeout(() => ScrollTrigger.refresh(), 0);
  });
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
