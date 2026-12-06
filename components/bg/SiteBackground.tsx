"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/use-reduced-motion";
import { useFxReady } from "@/lib/fx-ready";

const LabField = dynamic(() => import("./LabField"), { ssr: false });

/**
 * Fixed, site-wide background ("a night lab lit by its instruments"), behind every section:
 * - CSS layers, painted at first paint and the reduced-motion/fallback state: aurora (amber key light bottom-left,
 *   ion rim light top-right), static dot grid, film grain, and a pointer spotlight on fine pointers.
 * - One WebGL canvas (LabField) after the first interaction and idle time: never under reduced motion or Save-Data.
 * The whole layer dims while the Journey is on screen so the devices stay the focus.
 */
export function SiteBackground() {
  const reduced = useReducedMotion();
  const fine = useFinePointer();
  const fx = useFxReady();
  const [load, setLoad] = useState(false);
  const [failed, setFailed] = useState(false);
  const spot = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const onFallback = useCallback(() => setFailed(true), []);

  useEffect(() => {
    if (reduced || !fx) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;
    let idle = 0;
    let timer = 0;
    const start = () => {
      const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1));
      idle = ric(() => setLoad(true), { timeout: 4000 }) as number;
    };
    const onLoad = () => {
      timer = window.setTimeout(start, 800);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(timer);
      window.cancelIdleCallback?.(idle);
    };
  }, [reduced, fx]);

  // Dim inside the Journey.
  useEffect(() => {
    const journey = document.getElementById("journey");
    if (!journey || !root.current) return;
    const el = root.current;
    const io = new IntersectionObserver(([e]) => (el.dataset.dim = String(e.isIntersecting)), {
      rootMargin: "-45% 0px -45% 0px",
    });
    io.observe(journey);
    return () => io.disconnect();
  }, []);

  // Pointer spotlight (fine pointer, motion allowed): a 440px light that brightens the dots under it.
  useEffect(() => {
    const el = spot.current;
    if (!fine || reduced || !el) return;
    let raf = 0;
    let x = -999;
    let y = -999;
    const paint = () => {
      raf = 0;
      el.style.transform = `translate3d(${x - 220}px, ${y - 220}px, 0)`;
      // Keep the spotlight's own dot grid aligned with the page grid underneath (28px pitch).
      el.style.backgroundPosition = `center, ${-(x - 220) % 28}px ${-(y - 220) % 28}px`;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      el.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onLeave = () => (el.style.opacity = "0");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [fine, reduced]);

  const gl = load && !failed && !reduced;

  return (
    <div ref={root} aria-hidden data-dim="false" className="lab-bg pointer-events-none fixed inset-0 -z-20 overflow-hidden">
      <div className="aurora aurora-run" />
      <div className="aurora aurora-ion" />
      <div className={`dot-grid absolute inset-0 transition-opacity duration-1000 ${gl ? "opacity-25" : ""}`} />
      {gl && <LabField onFallback={onFallback} />}
      <div ref={spot} className="lab-spot" />
      <div className="lab-grain" />
    </div>
  );
}
