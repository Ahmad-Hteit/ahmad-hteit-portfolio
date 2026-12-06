"use client";

import { useEffect } from "react";
import { gsap, loadSplitText, motionOk } from "@/lib/gsap";
import { useFxReady } from "@/lib/fx-ready";

/**
 * Section headings reveal once as they enter: each line rises inside its own mask with a slight blur-to-sharp.
 * Headings are complete in the server HTML; nothing runs under reduced motion or before the first interaction
 * (SplitText loads on demand then). SplitText keeps the heading's accessible name intact.
 */
export function HeadingReveals() {
  const fx = useFxReady();
  useEffect(() => {
    if (!fx) return;
    let ctx: gsap.Context | null = null;
    let live = true;
    loadSplitText().then((SplitText) => {
      if (!live) return;
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add(motionOk, () => {
          const vh = window.innerHeight;
          gsap.utils.toArray<HTMLElement>(".section-title").forEach((el) => {
            // Already on screen (or passed) when effects start: leave it alone, never re-hide visible text.
            if (el.getBoundingClientRect().top < vh * 0.9) return;
            SplitText.create(el, {
              type: "lines",
              mask: "lines",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 105,
                  opacity: 0,
                  filter: "blur(6px)",
                  duration: 0.9,
                  ease: "expo.out",
                  stagger: 0.06,
                  clearProps: "filter",
                  scrollTrigger: { trigger: el, start: "top 88%", once: true },
                }),
            });
          });
        });
      });
    });
    return () => {
      live = false;
      ctx?.revert();
    };
  }, [fx]);
  return null;
}
