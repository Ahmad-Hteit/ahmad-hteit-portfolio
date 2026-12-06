"use client";

import { useEffect, useRef } from "react";
import { interactiveSelector, locatorFor } from "@/lib/locator";
import { FluidTrail } from "@/lib/fluid";

const RING = 28;
const PAD = 4;
const LERP = 0.18;

/**
 * Desktop-only cursor (mounted only for `(pointer: fine)` without reduced motion):
 * an 8px glowing chalk dot at the pointer, a 28px scanner reticle (rotating ion segment + four ticks) that follows
 * with a 0.18 lerp, tightens on press, and morphs into a Playwright-style element highlight with the element's real
 * locator (glow + one scan line when it locks on), plus the fluid trail (click = burst).
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const d = dot.current!;
    const r = ring.current!;
    const t = tip.current!;
    html.classList.add("has-cursor");

    const fluid = canvas.current ? FluidTrail.create(canvas.current) : null;
    if (!fluid && canvas.current) canvas.current.style.display = "none";

    const pos = { x: -100, y: -100 };
    const cur = { x: -100, y: -100, w: RING, h: RING };
    let target: Element | null = null;
    let visible = false;
    let native = false;
    let raf = 0;

    const setVisible = (v: boolean) => {
      if (visible === v) return;
      visible = v;
      d.style.opacity = v && !native ? "1" : "0";
      r.style.opacity = v && !native ? "1" : "0";
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      fluid?.move(e.clientX, e.clientY);
      const el = (e.target as Element | null)?.closest?.(interactiveSelector) ?? null;
      const isText = !!el && (el.matches("textarea") || (el.matches("input") && !el.matches("[type=button],[type=submit],[type=checkbox],[type=radio]")));
      if (isText !== native) {
        native = isText;
        d.style.opacity = native ? "0" : "1";
        r.style.opacity = native ? "0" : "1";
      }
      if (el !== target) {
        target = isText ? null : el;
        if (target) {
          t.textContent = locatorFor(target);
          t.style.opacity = "1";
          r.dataset.state = "locate";
          // Restart the one-shot scan line each time the box locks onto a new element.
          r.classList.remove("scan");
          void r.offsetWidth;
          r.classList.add("scan");
        } else {
          t.style.opacity = "0";
          r.dataset.state = "";
        }
      }
      setVisible(true);
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const tick = () => {
      raf = 0;
      d.style.transform = `translate3d(${pos.x - 4}px, ${pos.y - 4}px, 0)`;
      let tx: number, ty: number, tw: number, th: number;
      if (target && target.isConnected) {
        // Whole-card buttons (data-hug="<selector>") outline their card, not just themselves.
        const hug = target.getAttribute("data-hug");
        const b = ((hug && target.closest(hug)) || target).getBoundingClientRect();
        tx = b.left - PAD;
        ty = b.top - PAD;
        tw = b.width + PAD * 2;
        th = b.height + PAD * 2;
      } else {
        tx = pos.x - RING / 2;
        ty = pos.y - RING / 2;
        tw = RING;
        th = RING;
      }
      cur.x += (tx - cur.x) * LERP;
      cur.y += (ty - cur.y) * LERP;
      cur.w += (tw - cur.w) * LERP;
      cur.h += (th - cur.h) * LERP;
      r.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
      r.style.width = `${cur.w}px`;
      r.style.height = `${cur.h}px`;
      if (target) {
        const below = cur.y + cur.h + 8;
        const above = below + 28 > window.innerHeight;
        const x = Math.min(Math.max(8, cur.x), window.innerWidth - t.offsetWidth - 8);
        t.style.transform = `translate3d(${x}px, ${above ? cur.y - 30 : below}px, 0)`;
      }
      const settled =
        Math.abs(tx - cur.x) < 0.3 && Math.abs(ty - cur.y) < 0.3 && Math.abs(tw - cur.w) < 0.3 && Math.abs(th - cur.h) < 0.3;
      if (!settled || target) raf = requestAnimationFrame(tick);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      r.dataset.press = "true";
      fluid?.burst(e.clientX, e.clientY);
    };
    const onUp = () => delete r.dataset.press;
    const onLeave = () => setVisible(false);
    const onScroll = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };
    const onVisibility = () => {
      if (document.hidden) fluid?.stop();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      html.classList.remove("has-cursor");
      cancelAnimationFrame(raf);
      fluid?.dispose();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      {/* Negative z-index: above the site background, below all page content. Screen blending makes the dye glow. */}
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full mix-blend-screen" />
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[200] overflow-hidden [contain:strict]">
        <div
          ref={ring}
          data-state=""
          className="cursor-ring absolute top-0 left-0 opacity-0"
          style={{ width: RING, height: RING }}
        >
          <svg className="reticle" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="12" className="reticle-base" />
            <circle cx="16" cy="16" r="12" className="reticle-seg" />
            <path d="M16 0.5v4M16 27.5v4M0.5 16h4M27.5 16h4" className="reticle-ticks" />
          </svg>
          <span className="cursor-scan" />
        </div>
        <div ref={dot} className="cursor-dot absolute top-0 left-0 size-2 rounded-full bg-chalk opacity-0 transition-opacity duration-150" />
        <div
          ref={tip}
          className="absolute top-0 left-0 max-w-[90vw] truncate rounded-md border border-line bg-panel px-2 py-1 font-display text-[11px] leading-none whitespace-nowrap text-chalk opacity-0 transition-opacity duration-150"
        />
      </div>
    </>
  );
}
