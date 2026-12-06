"use client";

/**
 * Registers every GSAP plugin exactly once on the client. Import gsap from here, never from "gsap" directly.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, ScrambleTextPlugin, DrawSVGPlugin, Flip, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: "expo.out", duration: 0.8 });
}

export const prefersReduced = "(prefers-reduced-motion: reduce)";
export const motionOk = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, ScrambleTextPlugin, DrawSVGPlugin, Flip, SplitText, useGSAP };
