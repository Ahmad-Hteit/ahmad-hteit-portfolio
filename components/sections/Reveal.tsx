"use client";

import { useRef, type ReactNode } from "react";
import { gsap, motionOk, useGSAP } from "@/lib/gsap";
import { useFxReady } from "@/lib/fx-ready";

/**
 * A section's single entrance: children fade and rise once (expo.out, 0.8s, stagger ≤ 0.06).
 * Content is visible in the server HTML; the animation only runs when motion is allowed.
 */
export function Reveal({ children, className = "", stagger = false }: { children: ReactNode; className?: string; stagger?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  const fx = useFxReady();

  useGSAP(
    () => {
      if (!fx) return;
      const mm = gsap.matchMedia();
      mm.add(motionOk, () => {
        const targets = stagger ? Array.from(ref.current!.children) : [ref.current!];
        gsap.from(targets, {
          opacity: 0,
          y: 28,
          duration: 0.8,
          ease: "expo.out",
          stagger: stagger ? 0.06 : 0,
          scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
        });
      });
    },
    { scope: ref, dependencies: [fx], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
