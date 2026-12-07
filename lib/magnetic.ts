"use client";

import { gsap } from "@/lib/gsap";
import { installPointer, layout, onFrame, onRead, pointer } from "@/lib/frame";

const MAX = 6;

type Pull = { x: gsap.QuickToFunc; y: gsap.QuickToFunc };

/**
 * Magnetic buttons (fine pointer, motion allowed): every .btn leans toward the pointer by up to 6px while hovered.
 * Reads the shared pointer once per shared tick; the offset goes through gsap.quickTo (one reusable tween per axis
 * per button, never a new tween per move). The rect is measured in the tick's read phase on enter and on
 * scroll/resize, without the pull.
 */
export function initMagnetic(): () => void {
  installPointer();
  const pulls = new WeakMap<HTMLElement, Pull>();
  const pullFor = (btn: HTMLElement) => {
    let p = pulls.get(btn);
    if (!p) {
      p = {
        x: gsap.quickTo(btn, "x", { duration: 0.32, ease: "power3.out" }),
        y: gsap.quickTo(btn, "y", { duration: 0.32, ease: "power3.out" }),
      };
      pulls.set(btn, p);
    }
    return p;
  };

  let current: HTMLElement | null = null;
  let centre: { x: number; y: number; hw: number; hh: number } | null = null;
  let measuredFor: HTMLElement | null = null;
  let seen = -1;
  let epoch = -1;

  const release = () => {
    if (!current) return;
    const p = pullFor(current);
    p.x(0);
    p.y(0);
    current = null;
  };

  const stopRead = onRead(() => {
    if (!current || (measuredFor === current && epoch === layout.epoch)) return;
    measuredFor = current;
    epoch = layout.epoch;
    // Measure without the current pull so the button doesn't chase itself.
    const b = current.getBoundingClientRect();
    const px = Number(gsap.getProperty(current, "x")) || 0;
    const py = Number(gsap.getProperty(current, "y")) || 0;
    centre = { x: b.left - px + b.width / 2, y: b.top - py + b.height / 2, hw: b.width / 2, hh: b.height / 2 };
    seen = -1;
  });

  const stop = onFrame(() => {
    if (pointer.version === seen) return;
    seen = pointer.version;
    const btn = pointer.inside ? (pointer.target?.closest?.<HTMLElement>(".btn") ?? null) : null;
    if (btn !== current) {
      release();
      current = btn;
      centre = null;
      measuredFor = null;
    }
    if (!btn || !centre || measuredFor !== btn) return;
    const dx = Math.max(-1, Math.min(1, (pointer.x - centre.x) / centre.hw));
    const dy = Math.max(-1, Math.min(1, (pointer.y - centre.y) / centre.hh));
    const p = pullFor(btn);
    p.x(dx * MAX);
    p.y(dy * MAX * 0.6);
  });

  return () => {
    stop();
    stopRead();
    release();
  };
}
