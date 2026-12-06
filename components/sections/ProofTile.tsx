"use client";

import { useRef } from "react";
import { profile } from "@/content/profile";
import { gsap, motionOk, useGSAP } from "@/lib/gsap";
import { useFxReady } from "@/lib/fx-ready";

/** The one metric worth a visual: suite runtime 9.5 h → 2 h. Markup shows the final state; the bar animates once. */
export function ProofTile() {
  const ref = useRef<HTMLDivElement>(null);
  const { before, after, unit, label, caption } = profile.proof;
  const ratio = after / before;

  const fx = useFxReady();

  useGSAP(
    () => {
      if (!fx) return;
      const mm = gsap.matchMedia();
      mm.add(motionOk, () => {
        const bar = ref.current!.querySelector<HTMLElement>("[data-bar]")!;
        const value = ref.current!.querySelector<HTMLElement>("[data-value]")!;
        const o = { v: before };
        gsap.set(bar, { scaleX: 1 });
        value.textContent = `${before} ${unit}`;
        gsap
          .timeline({ scrollTrigger: { trigger: ref.current, start: "top 80%", once: true }, delay: 0.2 })
          .to(bar, { scaleX: ratio, duration: 1.4, ease: "expo.inOut" }, 0)
          .to(
            o,
            {
              v: after,
              duration: 1.4,
              ease: "expo.inOut",
              onUpdate: () => {
                value.textContent = `${o.v.toFixed(1).replace(/\.0$/, "")} ${unit}`;
              },
            },
            0,
          );
      });
    },
    { scope: ref, dependencies: [fx], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className="glass flex flex-col justify-between rounded-[16px] p-6 lg:col-span-2">
      <h3 className="text-sm text-mist">The proof</h3>
      <div>
        <p className="text-sm text-mist">{label}</p>
        <p data-value className="mt-1 font-display text-2xl font-bold tabular-nums">
          {after} {unit}
        </p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" role="img" aria-label={`Runtime cut from ${before} hours to ${after} hours`}>
          <div data-bar className="run-accent h-full origin-left rounded-full bg-run" style={{ transform: `scaleX(${ratio})` }} />
        </div>
        <p className="mt-3 font-display text-sm text-chalk">{caption}</p>
      </div>
    </div>
  );
}
