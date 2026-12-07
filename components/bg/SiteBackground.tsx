"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/use-reduced-motion";
import { useFxReady } from "@/lib/fx-ready";
import { GLBoundary } from "./GLBoundary";
import { installPointer, onFrame, pointer } from "@/lib/frame";

const LabField = dynamic(() => import("./LabField"), { ssr: false });

/** WebGL2 available? (three.js needs it.) The probe context is released straight away. */
function hasWebGL2() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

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
    // No WebGL (GPU blocklisted, acceleration off): keep the CSS layers, never mount a renderer that would throw.
    if (!hasWebGL2()) return;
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
  // Reads the shared pointer once per shared tick (lib/frame.ts).
  useEffect(() => {
    const el = spot.current;
    if (!fine || reduced || !el) return;
    installPointer();
    let seen = -1;
    let on = false;
    return onFrame(() => {
      if (pointer.version === seen) return;
      seen = pointer.version;
      if (on !== pointer.inside) {
        on = pointer.inside;
        el.style.opacity = on ? "1" : "0";
      }
      if (!on) return;
      const x = pointer.x - 220;
      const y = pointer.y - 220;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      // Keep the spotlight's own dot grid aligned with the page grid underneath (28px pitch).
      el.style.backgroundPosition = `center, ${-x % 28}px ${-y % 28}px`;
    });
  }, [fine, reduced]);

  const gl = load && !failed && !reduced;

  return (
    <div ref={root} aria-hidden data-dim="false" className="lab-bg pointer-events-none fixed inset-0 -z-20 overflow-hidden">
      <div className="aurora aurora-run" />
      <div className="aurora aurora-ion" />
      <div className={`dot-grid absolute inset-0 transition-opacity duration-1000 ${gl ? "opacity-25" : ""}`} />
      {gl && (
        <GLBoundary onError={onFallback}>
          <LabField onFallback={onFallback} />
        </GLBoundary>
      )}
      <div ref={spot} className="lab-spot" />
      <div className="lab-grain" />
    </div>
  );
}
