"use client";

import { sections } from "@/content/profile";
import { useActiveSection } from "@/lib/active-section";
import { scrollToId } from "@/lib/scroll";

/** Right-edge rail (only when the gutter is ≥ 56px wide): one tick per section, spec name on hover/focus, green tick once passed. */
export function SectionRail() {
  const { active, passed, finished } = useActiveSection();
  // Full-bleed sections (the Journey stage, the Projects rail) run under the gutter: the rail steps aside there.
  const aside = active === "journey" || active === "projects";

  return (
    <nav
      aria-label="Sections"
      data-hidden={aside ? "true" : "false"}
      inert={aside}
      className="section-rail fixed top-1/2 right-4 z-30 gutter-chrome -translate-y-1/2 transition-opacity duration-300"
    >
      <ol className="flex flex-col items-end gap-1">
        {sections.map((s) => {
          const isActive = active === s.id;
          const isPassed = passed.has(s.id) && (!isActive || finished);
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(s.id === "hero" ? "top" : s.id, { focus: s.id !== "hero" });
                }}
                aria-current={isActive ? "location" : undefined}
                className="group relative flex h-7 w-8 items-center justify-end"
              >
                <span className="pointer-events-none absolute right-full mr-2 translate-x-1 font-display whitespace-nowrap text-[12px] text-mist opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                  {s.spec}
                  <span className="sr-only">{isPassed ? ", passed" : isActive ? ", running" : ""}</span>
                </span>
                <span className="relative flex h-3 w-5 items-center justify-end" aria-hidden>
                  {isPassed ? (
                    <span className="font-display text-[11px] leading-none text-pass">✓</span>
                  ) : (
                    <span
                      className={`block h-px transition-[width,background-color] duration-300 ${
                        isActive ? "run-accent w-5 bg-run" : "w-3 bg-mist/60 group-hover:w-4 group-hover:bg-chalk"
                      }`}
                    />
                  )}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
