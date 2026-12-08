"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { profile, type Experience as Job } from "@/content/profile";
import { gsap, motionOk, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useFxReady } from "@/lib/fx-ready";
import { getLenis } from "@/lib/scroll";
import { invalidateLayout } from "@/lib/frame";
import { returnFocus } from "@/lib/quiet-focus";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { CloseIcon } from "@/components/chrome/icons";

/** Branch (TwoWayTech) first: it runs alongside everything, so it sits at the top of its own lane. */
const entries: Job[] = [
  ...profile.experience.filter((e) => e.track === "branch"),
  ...profile.experience.filter((e) => e.track === "main"),
];

/**
 * The timeline drawn like `git log --graph`: jobs on the main line, newest first; TwoWayTech on a parallel
 * branch line. Lines draw as you scroll (DrawSVG, scrubbed); commit nodes pop in when reached.
 * Each entry is one InteractiveCard: hover/focus lights it (and its node + graph segment); opening grows the whole
 * card as one shape to the full column width, then the details fade in. One open at a time; Esc, the close button
 * or the header collapses it. ScrollTrigger refreshes once each animation ends.
 *
 * Update 3: transform + clip-path only (no animated width/height, so no text reflow per frame). Closing folds the
 * open card down to its header with a clip, then the new layout commits; every card then glides from its old
 * position (translate) and a newly opened card grows from its old box to its new one (clip-path inset).
 */
const FOLD = "inset(0px 0px 0px 0px round 20px)";
export function Experience() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const before = useRef<Map<HTMLElement, DOMRect> | null>(null);
  const opened = useRef<string | null>(null);
  const current = useRef<string | null>(null);
  const toggled = useRef(false);
  const folding = useRef<gsap.core.Timeline | null>(null);

  const fx = useFxReady();

  const toggle = useCallback(
    (id: string | null) => {
      const el = root.current;
      if (!el) return;
      const animate = fx && !reduced;
      const commit = () => {
        folding.current = null;
        const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-card]"));
        before.current = animate ? new Map(cards.map((c) => [c, c.getBoundingClientRect()])) : null;
        opened.current = id;
        current.current = id;
        toggled.current = true;
        setOpen(id);
      };
      folding.current?.kill();
      const prev = current.current;
      const card = prev ? el.querySelector<HTMLElement>(`[data-card="${prev}"]`) : null;
      if (!animate || !card) return commit();
      // Fold the open card down to its header first: details out, clip to the collapsed box.
      const head = card.querySelector<HTMLElement>("button")!;
      const li = card.parentElement!;
      const w = card.offsetWidth;
      const h = card.offsetHeight;
      const column = li.clientWidth - parseFloat(getComputedStyle(li).paddingLeft);
      const foldedW = window.matchMedia("(min-width: 1024px)").matches ? column * 0.88 : w;
      folding.current = gsap
        .timeline({ onComplete: commit })
        .to(card.querySelectorAll("[data-detail]"), { opacity: 0, y: 6, duration: 0.16, ease: "power2.in" })
        .fromTo(
          card,
          { clipPath: FOLD },
          { clipPath: `inset(0px ${Math.max(0, w - foldedW).toFixed(1)}px ${Math.max(0, h - head.offsetHeight).toFixed(1)}px 0px round 20px)`, duration: 0.32, ease: "expo.inOut" },
          0.06,
        );
    },
    [fx, reduced],
  );

  // After React commits the new open/closed layout: grow/shrink every card from its old box, then reveal details.
  useLayoutEffect(() => {
    // Only after a visitor opens or closes an entry (never on mount: a refresh there costs a full layout pass).
    if (!toggled.current) return;
    toggled.current = false;
    const prev = before.current;
    before.current = null;
    const id = opened.current;
    const card = id ? root.current?.querySelector<HTMLElement>(`[data-card="${id}"]`) : null;
    const cards = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-card]") ?? []);
    // The folded card now has its collapsed layout, so its clip can go.
    gsap.set(cards, { clearProps: "clipPath" });
    const finish = () => {
      ScrollTrigger.refresh();
      if (!card) return;
      const b = card.getBoundingClientRect();
      if (b.top < 90 || b.bottom > window.innerHeight) {
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(card, { offset: -110, duration: 0.9 });
        else window.scrollTo({ top: b.top + window.scrollY - 110, behavior: reduced ? "auto" : "smooth" });
      }
    };
    if (!prev) {
      finish();
      return;
    }
    const details = card?.querySelectorAll("[data-detail]");
    if (details?.length) gsap.set(details, { opacity: 0, y: 10 });
    // The cards glide under a resting mouse: hover re-measures every frame of it (lib/frame.ts).
    const tl = gsap.timeline({
      onUpdate: invalidateLayout,
      onComplete: () => {
        gsap.set(cards, { clearProps: "transform,clipPath" });
        invalidateLayout();
        finish();
      },
    });
    const ease = "expo.inOut";
    for (const c of cards) {
      const a = prev.get(c);
      if (!a) continue;
      const b = c.getBoundingClientRect();
      const dy = a.top - b.top;
      if (c === card) {
        // Grow from the old box to the new one, starting where it was.
        const clip = `inset(0px ${Math.max(0, b.width - a.width).toFixed(1)}px ${Math.max(0, b.height - a.height).toFixed(1)}px 0px round 20px)`;
        tl.fromTo(c, { y: dy, clipPath: clip }, { y: 0, clipPath: FOLD, duration: 0.55, ease }, 0);
      } else if (Math.abs(dy) > 0.5) {
        tl.fromTo(c, { y: dy }, { y: 0, duration: 0.55, ease }, 0);
      }
    }
    if (details?.length) tl.to(details, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out", stagger: 0.05 }, 0.43);
    return () => {
      tl.kill();
    };
  }, [open, reduced]);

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
          ScrollTrigger.removeEventListener("refreshInit", fit);
        };
      });
    },
    { scope: root, dependencies: [fx], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="experience" aria-labelledby="experience-title" className="pt-32 md:pt-44">
      <div className="page @container">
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

          <ol className="ic-group flex flex-col gap-3">
            {entries.map((e) => {
              const isOpen = open === e.id;
              const branch = e.track === "branch";
              const panelId = `exp-${e.id}`;
              const headId = `exp-head-${e.id}`;
              return (
                <li
                  key={e.id}
                  data-entry
                  data-open={isOpen}
                  className="exp-entry relative pl-12 md:pl-20"
                  onKeyDown={(ev) => {
                    if (ev.key === "Escape" && isOpen) {
                      ev.stopPropagation();
                      toggle(null);
                      document.getElementById(headId)?.focus();
                    }
                  }}
                >
                  <span aria-hidden className={`exp-seg left-[14.25px] ${branch ? "md:left-[42.25px]" : ""}`} />
                  <span
                    data-node
                    aria-hidden
                    className={`exp-node absolute top-[26px] size-3 md:top-[34px] rounded-full border-2 border-ink ${
                      branch ? "left-[9px] bg-mist md:left-[37px]" : "left-[9px] bg-chalk"
                    }`}
                  />
                  <div
                    data-card={e.id}
                    data-open={isOpen}
                    className={`glass ic rounded-[20px] ${isOpen ? "w-full" : "w-full lg:w-[88%]"}`}
                  >
                    <button
                      id={headId}
                      type="button"
                      data-hug=".ic"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(isOpen ? null : e.id)}
                      className="relative z-[1] grid w-full grid-cols-1 gap-x-6 gap-y-1 rounded-[20px] p-4 text-left md:grid-cols-[1fr_auto] md:p-6"
                    >
                      <span>
                        <span className="block font-display text-[clamp(18px,2.1cqi,22px)] font-semibold tracking-tight text-chalk">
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
                    <div id={panelId} role="region" aria-labelledby={headId} hidden={!isOpen} className="relative z-[1]">
                      {isOpen && (
                        <div className="px-4 pb-5 md:px-6 md:pb-6">
                          <ul className="prose-measure flex list-disc flex-col gap-2 pl-5 text-chalk marker:text-mist">
                            {e.points.map((p) => (
                              <li key={p} data-detail>
                                {p}
                              </li>
                            ))}
                          </ul>
                          {e.stack.length > 0 && (
                            <ul data-detail data-stack className="mt-5 flex flex-wrap gap-2" aria-label="Stack">
                              {e.stack.map((s) => (
                                <li key={s} className="chip text-mist">
                                  {s}
                                </li>
                              ))}
                            </ul>
                          )}
                          <div data-detail className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            {e.link ? (
                              <a href={e.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm underline decoration-line underline-offset-4 hover:decoration-run">
                                Visit {e.company}
                              </a>
                            ) : (
                              <span />
                            )}
                            <button
                              type="button"
                              onClick={(ev) => {
                                toggle(null);
                                const head = document.getElementById(headId);
                                if (head) returnFocus(head, ev.detail > 0);
                              }}
                              className="btn btn-ghost min-h-11 gap-2 px-4"
                              aria-label={`Close ${e.company}`}
                            >
                              <CloseIcon width={16} height={16} /> Close
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
