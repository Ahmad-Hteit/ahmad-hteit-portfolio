"use client";

import { useEffect, useSyncExternalStore } from "react";
import { sections } from "@/content/profile";

type State = { active: string; passed: Set<string>; finished: boolean };

let state: State = { active: "hero", passed: new Set(), finished: false };
const listeners = new Set<() => void>();
let started = false;

function emit(next: State) {
  state = next;
  listeners.forEach((fn) => fn());
}

function compute() {
  const probe = window.innerHeight * 0.4;
  let active: string = sections[0].id;
  const passed = new Set<string>();
  for (const s of sections) {
    const el = document.getElementById(s.id);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.top <= probe) active = s.id;
    if (r.bottom <= probe) passed.add(s.id);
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
  let raf = 0;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      compute();
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  compute();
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
