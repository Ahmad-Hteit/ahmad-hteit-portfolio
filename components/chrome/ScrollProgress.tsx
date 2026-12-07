"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { frameThrottle } from "@/lib/frame";

/**
 * 2px amber bar at the very top. Transform-only, updated at most once per shared tick. The scrollable height is
 * cached on resize and ScrollTrigger refresh, so a scroll frame reads only scrollY.
 */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let max = 1;
    const measure = () => {
      max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      tick.schedule();
    };
    const tick = frameThrottle(() => {
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, window.scrollY / max).toFixed(4)})`;
    });
    const onScroll = () => tick.schedule();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    ScrollTrigger.addEventListener("refresh", measure);
    measure();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      ScrollTrigger.removeEventListener("refresh", measure);
      tick.cancel();
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5" aria-hidden>
      <div ref={bar} className="run-accent h-full origin-left bg-run" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
