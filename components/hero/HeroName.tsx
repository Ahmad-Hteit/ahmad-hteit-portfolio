"use client";

import { useRef } from "react";
import { profile } from "@/content/profile";
import { gsap, motionOk, useGSAP } from "@/lib/gsap";
import { whenBootDone } from "@/lib/boot";

/**
 * The page's single load moment: wdth 75 → 112.5 (0.9s), then "Hteit" resolves with ScrambleText (0.6s),
 * then the hand-drawn underline draws (0.8s) and the Caveat note lands.
 */
export function HeroName() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionOk, () => {
        const name = root.current!.querySelector<HTMLElement>(".hero-name")!;
        const last = root.current!.querySelector<HTMLElement>("[data-last]")!;
        const path = root.current!.querySelector<SVGPathElement>("[data-annot-path]")!;
        const note = root.current!.querySelector<HTMLElement>("[data-annot-note]")!;

        gsap.set(path, { drawSVG: "0%", opacity: 1 });
        gsap.set(note, { opacity: 0, y: 8 });

        const tl = gsap.timeline({ paused: true });
        tl.fromTo(name, { "--wdth": 75 }, { "--wdth": 112.5, duration: 0.9, ease: "expo.out" })
          .to(last, {
            duration: 0.6,
            scrambleText: { text: profile.lastName, chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", speed: 0.6 },
            ease: "none",
          })
          .to(path, { drawSVG: "100%", duration: 0.8, ease: "power2.inOut" })
          .to(note, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" }, "-=0.35");

        const off = whenBootDone(() => tl.play());
        return () => {
          off();
          tl.kill();
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative">
      <h1 id="hero-title" className="hero-name text-chalk">
        <span className="sr-only">{profile.name}</span>
        <span aria-hidden className="block">
          {profile.firstName}
        </span>
        <span aria-hidden className="block" data-last>
          {profile.lastName}
        </span>
      </h1>
      <div className="relative mt-1 flex w-full max-w-[min(100%,40rem)] flex-col items-end md:mt-2" aria-hidden={false}>
        <svg
          viewBox="0 0 460 44"
          preserveAspectRatio="none"
          className="h-6 w-[78%] max-w-[28rem] text-run md:h-9"
          aria-hidden
          focusable="false"
        >
          <path
            data-annot-path
            className="annot-path"
            d="M6 30 C 70 21, 170 17, 270 20 C 330 22, 380 27, 408 22 C 436 17, 438 4, 424 5 C 408 6, 410 30, 452 36"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <p
          data-annot-note
          className="annot-note -mt-1 mr-2 origin-right -rotate-[4deg] font-hand text-[26px] leading-none text-run md:text-[32px]"
        >
          {profile.annotation}
        </p>
      </div>
    </div>
  );
}
