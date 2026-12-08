"use client";

import { useEffect, useRef } from "react";
import { interactiveSelector, locatorFor } from "@/lib/locator";
import { FluidTrail } from "@/lib/fluid";
import { gsap } from "@/lib/gsap";
import { installPointer, layout, lerpK, onFrame, onRead, pointer } from "@/lib/frame";

const RING = 28;
const PAD = 4;
/** Follow factor per 60Hz frame, applied frame-rate independently (the same feel at 120Hz). */
const FOLLOW = 0.2;
/** Seconds after locking on to measure once more, after a card's hover lift (180ms) has settled. */
const REMEASURE_S = 0.25;
const SCAN_S = 0.5;

const easeOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Desktop-only cursor (mounted only for `(pointer: fine)` without reduced motion): an 8px glowing chalk dot at the
 * pointer, a 28px scanner reticle that follows with k = 0.2 and tightens on press, and a Playwright-style element
 * highlight with the element's real locator (glow + one scan line when it locks on), plus the fluid trail.
 *
 * Update 3: everything runs in the shared GSAP ticker and reads the shared pointer (lib/frame.ts). The dot and
 * reticle move with quickSetter transforms; the highlight box is SVG geometry, so nothing animates CSS width,
 * height or box-shadow. Rects are measured in the tick's read phase (before any style writes): when the target
 * changes, once more after its hover lift, and on scroll/resize, never on a quiet frame.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const box = useRef<SVGGElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const d = dot.current!;
    const r = ring.current!;
    const g = box.current!;
    const t = tip.current!;
    const rects = Array.from(g.querySelectorAll<SVGRectElement>("[data-box]"));
    const scan = g.querySelector<SVGRectElement>("[data-scan]")!;
    html.classList.add("has-cursor");
    installPointer();

    // The tooltip's width arrives after layout (no forced layout inside the frame).
    const tipObserver = new ResizeObserver(([e]) => void (tipW = e.borderBoxSize?.[0]?.inlineSize ?? t.offsetWidth));
    tipObserver.observe(t);

    const fluid = canvas.current ? FluidTrail.create(canvas.current) : null;
    if (!fluid && canvas.current) canvas.current.style.display = "none";

    const dotX = gsap.quickSetter(d, "x", "px");
    const dotY = gsap.quickSetter(d, "y", "px");
    const ringX = gsap.quickSetter(r, "x", "px");
    const ringY = gsap.quickSetter(r, "y", "px");
    const tipX = gsap.quickSetter(t, "x", "px");
    const tipY = gsap.quickSetter(t, "y", "px");

    const cur = { x: -100, y: -100, w: RING, h: RING, rx: RING / 2 };
    const goal = { x: 0, y: 0, w: RING, h: RING };
    let seen = -1;
    let epoch = -1;
    let target: Element | null = null;
    let hugBox: Element | null = null;
    let measured = false;
    let lockedAt = 0;
    let remeasured = true;
    let tipW = 0;
    let scanAt = -1;
    let visible = false;
    let native = false;
    /** Ticker time until which the SVG box is drawn (it keeps drawing through its fade-out after unlocking). */
    let drawBoxUntil = 0;
    let lastDot = "";
    let lastRing = "";
    let trailX = NaN;
    let trailY = NaN;

    const show = (v: boolean, n: boolean) => {
      if (visible === v && native === n) return;
      visible = v;
      native = n;
      const o = v && !n ? "1" : "0";
      d.style.opacity = o;
      r.style.opacity = target ? "0" : o;
    };

    const lock = (el: Element | null) => {
      target = el;
      if (el) {
        // Whole-card buttons (data-hug="<selector>") outline their card, not just themselves.
        const hug = el.getAttribute("data-hug");
        hugBox = (hug && el.closest(hug)) || el;
        t.textContent = locatorFor(el);
        t.style.opacity = "1";
        g.dataset.on = "true";
        r.style.opacity = "0";
        measured = false;
        remeasured = false;
        lockedAt = gsap.ticker.time;
        scanAt = -1;
      } else {
        hugBox = null;
        drawBoxUntil = gsap.ticker.time + 0.35;
        t.style.opacity = "0";
        g.dataset.on = "false";
        r.style.opacity = visible && !native ? "1" : "0";
      }
    };

    const stopRead = onRead(() => {
      if (!hugBox) return;
      const late = !remeasured && gsap.ticker.time - lockedAt > REMEASURE_S;
      if (measured && epoch === layout.epoch && !late) return;
      if (late) remeasured = true;
      epoch = layout.epoch;
      const b = hugBox.getBoundingClientRect();
      goal.x = b.left - PAD;
      goal.y = b.top - PAD;
      goal.w = b.width + PAD * 2;
      goal.h = b.height + PAD * 2;
      if (!measured) scanAt = gsap.ticker.time;
      measured = true;
    });

    const stop = onFrame((time, dt) => {
      if (pointer.version !== seen) {
        seen = pointer.version;
        // The trail moves only when the mouse does (a layout change under a resting mouse also bumps the version).
        if (pointer.inside && (pointer.x !== trailX || pointer.y !== trailY)) {
          trailX = pointer.x;
          trailY = pointer.y;
          fluid?.move(pointer.x, pointer.y);
        }
        const el = pointer.inside ? (pointer.target?.closest?.(interactiveSelector) ?? null) : null;
        const isText =
          !!el && (el.matches("textarea") || (el.matches("input") && !el.matches("[type=button],[type=submit],[type=checkbox],[type=radio]")));
        show(pointer.inside, isText);
        const next = isText ? null : el;
        if (next !== target) lock(next);
      }
      if (!visible) return;

      // Skip writes that wouldn't change anything (a resting pointer costs nothing per frame).
      const dotKey = `${pointer.x},${pointer.y}`;
      if (dotKey !== lastDot) {
        lastDot = dotKey;
        dotX(pointer.x - 4);
        dotY(pointer.y - 4);
      }

      if (target && !target.isConnected) lock(null);
      // Locked on: the goal comes from the read phase. Free: the reticle centres on the pointer.
      if (!hugBox) {
        goal.x = pointer.x - RING / 2;
        goal.y = pointer.y - RING / 2;
        goal.w = RING;
        goal.h = RING;
      }
      const k = lerpK(FOLLOW, dt);
      cur.x += (goal.x - cur.x) * k;
      cur.y += (goal.y - cur.y) * k;
      cur.w += (goal.w - cur.w) * k;
      cur.h += (goal.h - cur.h) * k;
      cur.rx += ((hugBox ? 6 : RING / 2) - cur.rx) * k;

      // The reticle keeps its size and only translates; the box is SVG geometry (no CSS layout per frame), drawn only
      // while it is locked on or fading out, and only when it moved.
      const ringKey = `${cur.x.toFixed(1)},${cur.y.toFixed(1)},${cur.w.toFixed(1)},${cur.h.toFixed(1)}`;
      if (ringKey === lastRing && scanAt < 0) return;
      lastRing = ringKey;
      ringX(cur.x + (cur.w - RING) / 2);
      ringY(cur.y + (cur.h - RING) / 2);
      if (!hugBox && time > drawBoxUntil) return;
      for (const el of rects) {
        el.setAttribute("x", cur.x.toFixed(1));
        el.setAttribute("y", cur.y.toFixed(1));
        el.setAttribute("width", Math.max(0, cur.w).toFixed(1));
        el.setAttribute("height", Math.max(0, cur.h).toFixed(1));
        el.setAttribute("rx", cur.rx.toFixed(1));
      }
      if (hugBox) {
        const below = cur.y + cur.h + 8;
        const above = below + 28 > window.innerHeight;
        tipX(Math.min(Math.max(8, cur.x), window.innerWidth - tipW - 8));
        tipY(above ? cur.y - 30 : below);
      }
      // One scan line down the box each time it locks onto a new element.
      if (scanAt >= 0) {
        const p = Math.min(1, (time - scanAt) / SCAN_S);
        scan.setAttribute("x", cur.x.toFixed(1));
        scan.setAttribute("width", Math.max(0, cur.w).toFixed(1));
        scan.setAttribute("y", (cur.y + easeOut(p) * Math.max(0, cur.h - 2)).toFixed(1));
        scan.style.opacity = p < 0.85 ? "1" : String(Math.max(0, (1 - p) / 0.15));
        if (p >= 1) scanAt = -1;
      }
    });

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      r.dataset.press = "true";
      fluid?.burst(e.clientX, e.clientY);
    };
    const onUp = () => delete r.dataset.press;
    const onVisibility = () => {
      if (document.hidden) fluid?.stop();
    };

    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      html.classList.remove("has-cursor");
      stop();
      stopRead();
      tipObserver.disconnect();
      fluid?.dispose();
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      {/* Negative z-index: above the site background, below all page content. Screen blending makes the dye glow. */}
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full mix-blend-screen" />
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[200] overflow-hidden [contain:strict]">
        <svg className="cursor-box absolute inset-0 h-full w-full overflow-visible" fill="none">
          <g ref={box} data-on="false" className="cursor-box-g">
            {/* The glow is two soft strokes, not an SVG blur filter (a filter re-blurs on every frame). */}
            <rect data-box className="cursor-box-glow cursor-box-glow-wide" />
            <rect data-box className="cursor-box-glow" />
            <rect data-box className="cursor-box-fill" />
            <rect data-box className="cursor-box-line" />
            <rect data-scan className="cursor-box-scan" height="2" />
          </g>
        </svg>
        <div ref={ring} className="cursor-ring absolute top-0 left-0 opacity-0" style={{ width: RING, height: RING }}>
          <svg className="reticle" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="12" className="reticle-base" />
            <circle cx="16" cy="16" r="12" className="reticle-seg" />
            <path d="M16 0.5v4M16 27.5v4M0.5 16h4M27.5 16h4" className="reticle-ticks" />
          </svg>
        </div>
        <div ref={dot} className="cursor-dot absolute top-0 left-0 size-2 rounded-full bg-chalk opacity-0 transition-opacity duration-150" />
        <div
          ref={tip}
          className="absolute top-0 left-0 max-w-[90%] truncate rounded-md border border-line bg-panel px-2 py-1 font-display text-[11px] leading-none whitespace-nowrap text-chalk opacity-0 transition-opacity duration-150"
        />
      </div>
    </>
  );
}
