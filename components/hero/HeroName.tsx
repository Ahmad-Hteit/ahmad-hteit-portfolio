"use client";

import { useRef } from "react";
import { profile } from "@/content/profile";
import { gsap, motionOk, prefersReduced, useGSAP } from "@/lib/gsap";
import { whenBootDone } from "@/lib/boot";

/**
 * The page's single load moment: wdth 75 → 112.5 (0.9s, expo.out: never overshoots), then "Hteit" resolves with
 * ScrambleText (0.6s, A–Z and 0–9 only, each letter in a fixed-width box so the line never widens), then the
 * hand-drawn underline draws (0.8s) and the Caveat note lands. When it ends (or at once under reduced motion, after
 * fonts load) #hero gets data-hero-ready, which layout tests wait for.
 */
const markReady = (el: Element | null) =>
  void document.fonts.ready.then(() => el?.closest("#hero")?.setAttribute("data-hero-ready", ""));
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

        const tl = gsap.timeline({ paused: true, onComplete: () => markReady(root.current) });
        tl.fromTo(name, { "--wdth": 75 }, { "--wdth": 112.5, duration: 0.9, ease: "expo.out" });
        // "Hteit" resolves one letter at a time (0.6s). It stays a single text node during the width animation
        // (no per-letter boxes to shift), is split into fixed-width letters only for the scramble, then restored.
        const scrambleAt = tl.duration();
        const word = profile.lastName;
        let sub: gsap.core.Timeline | null = null;
        const scramble = () => {
          const node = last.firstChild;
          if (!node || node.nodeType !== Node.TEXT_NODE) return;
          const widths = [...word].map((_, i) => {
            const r = document.createRange();
            r.setStart(node, i);
            r.setEnd(node, i + 1);
            return r.getBoundingClientRect().width;
          });
          last.textContent = "";
          const letters = [...word].map((c, i) => {
            const el = document.createElement("span");
            el.className = "inline-block";
            el.style.width = `${widths[i]}px`;
            el.textContent = c;
            last.appendChild(el);
            return el;
          });
          sub = gsap.timeline({ onComplete: () => void (last.textContent = word) });
          letters.forEach((el, i) =>
            sub!.to(
              el,
              { duration: 0.42, scrambleText: { text: word[i], chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", speed: 0.6 }, ease: "none" },
              i * 0.045,
            ),
          );
        };
        tl.call(scramble, undefined, scrambleAt);
        tl.to(path, { drawSVG: "100%", duration: 0.8, ease: "power2.inOut" }, scrambleAt + 0.62).to(
          note,
          { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" },
          "-=0.35",
        );

        const off = whenBootDone(() => tl.play());
        return () => {
          root.current?.closest("#hero")?.removeAttribute("data-hero-ready");
          off();
          tl.kill();
          sub?.kill();
          last.textContent = word;
        };
      });
      mm.add(prefersReduced, () => markReady(root.current));
    },
    { scope: root },
  );

  return (
    <div ref={root} className="hero-name-box relative">
      <h1 id="hero-title" className="hero-name text-chalk" translate="no">
        <span className="sr-only">{profile.name}</span>
        <span aria-hidden className="block">
          {profile.firstName}
        </span>
        <span aria-hidden className="block" data-last>
          {profile.lastName}
        </span>
      </h1>
      <div className="relative mt-1 flex w-full flex-col items-end md:mt-2">
        <svg viewBox="0 0 460 44" className="hero-annot-svg h-auto text-run" aria-hidden focusable="false">
          <path
            data-annot-path
            className="annot-path"
            d="M6 30 C 70 21, 170 17, 270 20 C 330 22, 380 27, 408 22 C 436 17, 438 4, 424 5 C 408 6, 410 30, 452 36"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        <p
          data-annot-note
          className="annot-note hero-note -mt-1 mr-2 origin-right -rotate-[4deg] font-hand leading-none text-run"
        >
          {profile.annotation}
        </p>
      </div>
    </div>
  );
}
