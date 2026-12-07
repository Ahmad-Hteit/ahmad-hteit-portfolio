"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/scroll";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useFxReady } from "@/lib/fx-ready";

/**
 * Lenis smooth scroll driven by GSAP's ticker, so ScrollTrigger and Lenis share one clock (lib/frame.ts).
 * Wheel only: touch keeps native momentum (syncTouch false), and Lenis is the only smoothing layer (no CSS
 * scroll-behavior on html), so a Mac trackpad never gets double smoothing or a lag after the fingers lift.
 * Rendered as a sibling (not a wrapper) so toggling reduced motion never remounts the page.
 * Under prefers-reduced-motion there's no Lenis at all: native scroll.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const fx = useFxReady();

  useEffect(() => {
    if (reduced || !fx) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, anchors: false });
    lenis.on("scroll", ScrollTrigger.update);
    const update = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    setLenis(lenis);
    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
      setLenis(null);
    };
  }, [reduced, fx]);

  return null;
}
