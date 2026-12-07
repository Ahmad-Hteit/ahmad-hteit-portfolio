"use client";

import { useEffect, useSyncExternalStore } from "react";
import { sections } from "@/content/profile";
import { ScrollTrigger } from "@/lib/gsap";
import { frameThrottle } from "@/lib/frame";

type State = { active: string; passed: Set<string>; finished: boolean };

let state: State = { active: "hero", passed: new Set(), finished: false };
const listeners = new Set<() => void>();
let started = false;

function emit(next: State) {
  state = next;
  listeners.forEach((fn) => fn());
}

/** Section bounds in document coordinates, cached on resize and ScrollTrigger refresh (pins move them). */
let bounds: { id: string; top: number; bottom: number }[] = [];
let probeOffset = 0;

function measure() {
  probeOffset = window.innerHeight * 0.4;
  const y = window.scrollY;
  bounds = [];
  for (const s of sections) {
    const el = document.getElementById(s.id);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    bounds.push({ id: s.id, top: r.top + y, bottom: r.bottom + y });
  }
}

function compute() {
  const probe = window.scrollY + probeOffset;
  let active: string = sections[0].id;
  const passed = new Set<string>();
  for (const b of bounds) {
    if (b.top <= probe) active = b.id;
    if (b.bottom <= probe) passed.add(b.id);
  }
  // The run finishes green once Contact is reached; it stays finished for the session.
  const finished = state.finished || active === "contact";
  if (finished) {
    sections.forEach((s) => passed.add(s.id));
  }
  const same =
    active === state.active &&
    finished === state.finished &&
    passed.size === state.passed.size &&
    [...passed].every((p) => state.passed.has(p));
  if (!same) emit({ active, passed, finished });
}

function start() {
  if (started) return;
  started = true;
  const tick = frameThrottle(compute);
  const remeasure = () => {
    measure();
    tick.schedule();
  };
  window.addEventListener("scroll", tick.schedule, { passive: true });
  window.addEventListener("resize", remeasure, { passive: true });
  ScrollTrigger.addEventListener("refresh", remeasure);
  // Late layout changes (fonts, images, expanding cards) also move sections.
  new ResizeObserver(remeasure).observe(document.body);
  remeasure();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const serverState: State = { active: "hero", passed: new Set(), finished: false };

export function useActiveSection() {
  useEffect(start, []);
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => serverState,
  );
}
