"use client";

import { gsap } from "@/lib/gsap";

/**
 * One clock for everything that moves per frame (Update 3): GSAP's ticker drives Lenis, the WebGL background,
 * the fluid trail, the cursor, the card spotlight, the magnetic pull and the photo tilt. Nothing else runs its own
 * requestAnimationFrame loop.
 *
 * Also one pointer: a single passive window pointermove listener stores the latest mouse position and target;
 * consumers read it once per frame inside the ticker, never inside the event handler.
 */

export type Pointer = {
  x: number;
  y: number;
  target: Element | null;
  /** The mouse is over the document. */
  inside: boolean;
  /** performance.now() of the last move. */
  lastMove: number;
  /** Bumps on every move, so a frame can tell whether anything changed since it last looked. */
  version: number;
};

export const pointer: Pointer = { x: -100, y: -100, target: null, inside: false, lastMove: 0, version: 0 };

/**
 * Bumps on scroll (Lenis scrolls the window, so native scroll events cover it) and resize. Cached element rects are
 * re-measured when it changes, on pointerenter (target change), and never on a quiet frame.
 */
export const layout = { epoch: 0 };

let installed = false;

/** Install the shared listeners once (idempotent). Call from any client effect that reads `pointer` or `layout`. */
export function installPointer() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.target = e.target as Element | null;
      pointer.inside = true;
      pointer.lastMove = performance.now();
      pointer.version++;
    },
    { passive: true },
  );
  const leave = () => {
    pointer.inside = false;
    pointer.target = null;
    pointer.version++;
  };
  document.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  const bump = () => void layout.epoch++;
  window.addEventListener("scroll", bump, { passive: true });
  window.addEventListener("resize", bump, { passive: true });
}

/** Frame callback: time (s), dt (s, clamped to 1/30 so a dropped frame or a tab switch never jumps). */
export type FrameFn = (time: number, dt: number) => void;

/** Run `fn` on every shared tick until the returned function is called. */
export function onFrame(fn: FrameFn): () => void {
  const cb = (time: number, deltaMs: number) => fn(time, Math.min(deltaMs / 1000, 1 / 30));
  gsap.ticker.add(cb);
  return () => gsap.ticker.remove(cb);
}

/**
 * Read phase: `fn` runs at the very start of each shared tick, before any frame callback or GSAP tween writes a
 * style, so getBoundingClientRect there reads the layout the browser already has instead of forcing a recalc.
 * Measure in onRead, write in onFrame.
 */
const readers = new Set<() => void>();
let readHub = false;
export function onRead(fn: () => void): () => void {
  if (!readHub) {
    readHub = true;
    gsap.ticker.add(() => readers.forEach((r) => r()), false, true);
  }
  readers.add(fn);
  return () => void readers.delete(fn);
}

/**
 * Throttle to the shared tick: calling the returned function any number of times within a frame runs `fn` once on
 * the next tick (the one-off replacement for `if (!raf) raf = requestAnimationFrame(fn)`).
 */
export function frameThrottle(fn: () => void): { schedule: () => void; cancel: () => void } {
  let queued = false;
  const run = () => {
    queued = false;
    fn();
  };
  return {
    schedule() {
      if (queued) return;
      queued = true;
      gsap.ticker.add(run, true);
    },
    cancel() {
      if (!queued) return;
      queued = false;
      gsap.ticker.remove(run);
    },
  };
}

/** Frame-rate independent lerp factor: a per-60Hz-frame k, applied over dt seconds (same feel at 60 and 120Hz). */
export const lerpK = (k: number, dt: number) => 1 - Math.pow(1 - k, dt * 60);
