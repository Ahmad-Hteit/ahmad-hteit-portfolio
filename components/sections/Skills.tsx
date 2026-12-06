"use client";

import { AnimatePresence, m } from "motion/react";
import { useState } from "react";
import { skills, usedIn } from "@/content/profile";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Reveal } from "./Reveal";

type Active = { group: string; tool: string };

/**
 * A test matrix: rows are skill groups, chips are tools. Hover, focus or tap a chip and the side panel
 * lists where Ahmad used it (or only its group when there's no mapping).
 */
export function Skills() {
  const [active, setActive] = useState<Active>({ group: skills[0].group, tool: skills[0].tools[0] });
  const reduced = useReducedMotion();

  return (
    <section id="skills" aria-labelledby="skills-title" className="pt-32 md:pt-44">
      <div className="page">
        <Reveal>
          <p className="spec-label">skills.spec.ts</p>
          <h2 id="skills-title" className="section-title mt-2">
            What I work with
          </h2>
          <p className="prose-measure mt-4 text-lg text-mist">Pick a tool to see where I&apos;ve used it.</p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ul className="divide-y divide-line border-y border-line">
              {skills.map((g) => (
                <li key={g.group} className="grid gap-3 py-4 md:grid-cols-[180px_1fr] md:gap-6">
                  <h3 className="pt-1.5 text-sm text-mist">{g.group}</h3>
                  <div>
                    <ul className="flex flex-wrap gap-2">
                      {g.tools.map((t) => {
                        const on = active.tool === t && active.group === g.group;
                        return (
                          <li key={t}>
                            <button
                              type="button"
                              aria-pressed={on}
                              aria-controls="skill-panel skill-panel-m"
                              onPointerEnter={(e) => e.pointerType === "mouse" && setActive({ group: g.group, tool: t })}
                              onFocus={() => setActive({ group: g.group, tool: t })}
                              onClick={() => setActive({ group: g.group, tool: t })}
                              className={`chip min-h-11 transition-colors md:min-h-9 ${
                                on ? "border-chalk bg-chalk text-ink" : "hover:border-mist"
                              }`}
                            >
                              {t}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
            {/* Mobile: one sticky panel below the matrix, so chips never move under a finger. */}
            <div className="sticky bottom-4 z-10 mt-4 lg:hidden">
              <Panel active={active} reduced={reduced} id="skill-panel-m" compact />
            </div>
          </div>
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-28">
              <Panel active={active} reduced={reduced} id="skill-panel" />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Panel({ active, reduced, id, compact = false }: { active: Active; reduced: boolean; id?: string; compact?: boolean }) {
  const places = usedIn[active.tool];
  return (
    <div id={id} aria-live="polite" className={`rounded-[16px] border border-line bg-panel ${compact ? "p-4" : "p-5"}`}>
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={active.tool}
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-display text-sm text-mist">{active.group}</p>
          <p className={`mt-1 font-display font-semibold ${compact ? "text-lg" : "text-xl"}`}>{active.tool}</p>
          {places ? (
            <>
              <p className="mt-4 text-sm text-mist">Where I used it</p>
              <ul className="mt-2 flex flex-col gap-1.5">
                {places.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-chalk">
                    <span aria-hidden className="size-1.5 rounded-full bg-mist" />
                    {p}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-4 text-sm text-mist">Part of my {active.group.toLowerCase()} toolkit.</p>
          )}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
