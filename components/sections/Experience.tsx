"use client";

import { AnimatePresence, m } from "motion/react";
import { useRef, useState } from "react";
import { profile, type Experience as Job } from "@/content/profile";
import { gsap, motionOk, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useFxReady } from "@/lib/fx-ready";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Branch (TwoWayTech) first: it runs alongside everything, so it sits at the top of its own lane. */
const entries: Job[] = [
  ...profile.experience.filter((e) => e.track === "branch"),
  ...profile.experience.filter((e) => e.track === "main"),
];

/**
 * The timeline drawn like `git log --graph`: jobs on the main line, newest first; TwoWayTech on a parallel
 * branch line. Lines draw as you scroll (DrawSVG, scrubbed); commit nodes pop in when reached.
 */
export function Experience() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const reduced = useReducedMotion();

  const fx = useFxReady();

  useGSAP(
    () => {
      if (!fx) return;
      const mm = gsap.matchMedia();
      mm.add(motionOk, () => {
        const lines = gsap.utils.toArray<SVGPathElement>("[data-graph-line]");
        const list = root.current!.querySelector<HTMLElement>("[data-graph]")!;
        // Lines match the list's real height, re-measured on every ScrollTrigger refresh (e.g. an entry expands).
        const fit = () => {
          const h = list.offsetHeight;
          lines.forEach((l) => l.setAttribute("d", `M${l.dataset.x} 12 L${l.dataset.x} ${h}`));
        };
        fit();
        ScrollTrigger.addEventListener("refreshInit", fit);
        gsap.fromTo(
          lines,
          { drawSVG: "0%" },
          {
            drawSVG: "100%",
            ease: "power2.inOut",
            scrollTrigger: { trigger: list, start: "top 75%", end: "bottom 60%", scrub: 0.6, invalidateOnRefresh: true },
          },
        );
        let pending = 0;
        const ro = new ResizeObserver(() => {
          cancelAnimationFrame(pending);
          pending = requestAnimationFrame(() => ScrollTrigger.refresh());
        });
        ro.observe(list);
        gsap.utils.toArray<HTMLElement>("[data-node]").forEach((node) => {
          gsap.from(node, {
            scale: 0,
            duration: 0.6,
            ease: "back.out(3)",
            scrollTrigger: { trigger: node, start: "top 72%", toggleActions: "play none none reverse" },
          });
        });
        gsap.from("[data-entry]", {
          opacity: 0,
          y: 24,
          duration: 0.8,
          ease: "expo.out",
          stagger: 0.06,
          scrollTrigger: { trigger: list, start: "top 80%", once: true },
        });
        return () => {
          ro.disconnect();
          cancelAnimationFrame(pending);
          ScrollTrigger.removeEventListener("refreshInit", fit);
        };
      });
    },
    { scope: root, dependencies: [fx], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="experience" aria-labelledby="experience-title" className="pt-32 md:pt-44">
      <div className="page">
        <p className="spec-label">experience.spec.ts</p>
        <h2 id="experience-title" className="section-title mt-2">
          Where I&apos;ve worked
        </h2>
        <p className="prose-measure mt-4 text-lg text-mist">Newest first. Open an entry for the details.</p>

        <div data-graph className="relative mt-12">
          {/* Lanes: main at 15px, branch at 43px (desktop). Mobile collapses to the main lane. */}
          {/* Pixel geometry (no viewBox): the paths run past the box and are clipped until JS sets exact lengths. */}
          <svg aria-hidden className="pointer-events-none absolute top-0 left-0 h-full w-[60px] overflow-hidden">
            <path data-graph-line data-x="15" d="M15 12 L15 8000" stroke="#8A94A6" strokeOpacity="0.55" strokeWidth="1.5" fill="none" />
            <path data-graph-line data-x="43" className="hidden md:block" d="M43 12 L43 8000" stroke="#8A94A6" strokeOpacity="0.3" strokeWidth="1.5" fill="none" />
          </svg>

          <ol className="flex flex-col gap-3">
            {entries.map((e) => {
              const isOpen = open === e.id;
              const branch = e.track === "branch";
              const panelId = `exp-${e.id}`;
              return (
                <m.li key={e.id} layout={reduced ? false : "position"} data-entry className="relative pl-12 md:pl-20">
                  <span
                    data-node
                    aria-hidden
                    className={`absolute top-7 size-3 rounded-full border-2 border-ink ${
                      branch ? "left-[9px] bg-mist md:left-[37px]" : "left-[9px] bg-chalk"
                    }`}
                  />
                  <m.div
                    layout={reduced ? false : true}
                    className={`rounded-[16px] border transition-colors ${isOpen ? "border-mist/50 bg-panel" : "border-transparent hover:border-line hover:bg-panel/50"}`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpen(isOpen ? null : e.id)}
                      className="grid w-full grid-cols-1 gap-x-6 gap-y-1 rounded-[16px] p-4 text-left md:grid-cols-[1fr_auto] md:p-5"
                    >
                      <span>
                        <span className="block font-display text-[clamp(18px,2vw,22px)] font-semibold tracking-tight text-chalk">
                          {e.company}
                          {branch && (
                            <>
                              {" "}
                              <span className="ml-2 align-middle font-display text-[12px] font-normal text-mist">branch</span>
                            </>
                          )}
                        </span>
                        {" "}<span className="mt-0.5 block text-chalk">{e.role}</span>{" "}
                        <span className="mt-1 block text-mist">{e.summary}</span>
                      </span>
                      <span className="flex flex-row gap-3 font-display text-sm text-mist md:flex-col md:items-end md:gap-1">
                        <span>{e.period}</span>
                        <span>{e.location}</span>
                        <span aria-hidden className={`hidden text-chalk transition-transform duration-300 md:block ${isOpen ? "rotate-45" : ""}`}>
                          +
                        </span>
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <m.div
                          id={panelId}
                          key="details"
                          initial={reduced ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={reduced ? undefined : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-5 md:px-5">
                            <ul className="prose-measure flex list-disc flex-col gap-2 pl-5 text-chalk marker:text-mist">
                              {e.points.map((p) => (
                                <li key={p}>{p}</li>
                              ))}
                            </ul>
                            {e.stack.length > 0 && (
                              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Stack">
                                {e.stack.map((s) => (
                                  <li key={s} className="chip text-mist">
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            )}
                            {e.link && (
                              <a href={e.link} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center text-sm underline decoration-line underline-offset-4 hover:decoration-run">
                                Visit {e.company}
                              </a>
                            )}
                          </div>
                        </m.div>
                      )}
                    </AnimatePresence>
                  </m.div>
                </m.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
