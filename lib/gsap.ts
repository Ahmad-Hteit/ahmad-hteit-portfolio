"use client";

/**
 * Registers every GSAP plugin exactly once on the client. Import gsap from here, never from "gsap" directly.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import type { Flip as FlipPlugin } from "gsap/Flip";
import type { SplitText as SplitTextPlugin } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, ScrambleTextPlugin, DrawSVGPlugin);
  ScrollTrigger.config({ ignoreMobileResize: true, limitCallbacks: true });
  gsap.defaults({ ease: "expo.out", duration: 0.8 });
  // One real-time clock from the first frame (Lenis needs it anyway): a slow frame never stretches an animation.
  gsap.ticker.lagSmoothing(0);
}

export const prefersReduced = "(prefers-reduced-motion: reduce)";
export const motionOk = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, ScrambleTextPlugin, DrawSVGPlugin, useGSAP };

/* Flip (card expands) and SplitText (heading reveals) only run after a visitor interacts, so they load on demand
   and stay out of the initial bundle. */
let flip: Promise<typeof FlipPlugin> | null = null;
let split: Promise<typeof SplitTextPlugin> | null = null;
export const loadFlip = () =>
  (flip ??= import("gsap/Flip").then((m) => {
    gsap.registerPlugin(m.Flip);
    return m.Flip;
  }));
export const loadSplitText = () =>
  (split ??= import("gsap/SplitText").then((m) => {
    gsap.registerPlugin(m.SplitText);
    return m.SplitText;
  }));
export type { FlipPlugin, SplitTextPlugin };
