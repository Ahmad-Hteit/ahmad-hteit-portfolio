"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/scroll";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useFxReady } from "@/lib/fx-ready";

/**
 * Lenis smooth scroll driven by GSAP's ticker, so ScrollTrigger and Lenis share one clock.
 * Rendered as a sibling (not a wrapper) so toggling reduced motion never remounts the page.
 * Under prefers-reduced-motion there's no Lenis at all: native scroll.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const fx = useFxReady();

  useEffect(() => {
    if (reduced || !fx) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.1, anchors: false });
    lenis.on("scroll", ScrollTrigger.update);
    const update = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    setLenis(lenis);
    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
      setLenis(null);
    };
  }, [reduced, fx]);

  return null;
}
