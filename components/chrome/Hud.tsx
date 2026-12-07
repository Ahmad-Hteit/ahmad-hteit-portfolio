"use client";

import { sections } from "@/content/profile";
import { LocalTime } from "@/components/hero/LocalTime";
import { useActiveSection } from "@/lib/active-section";

/**
 * Desktop HUD (gutters ≥ 56px, decorative, aria-hidden): thin viewport corner brackets and two readouts with real
 * state only: the current spec and run progress (bottom-left), Beirut time and the deployed commit (bottom-right).
 * The readouts run vertically in the side gutters so they never sit over content.
 * The readouts step aside inside the Journey (it has its own HUD) and the full-bleed Projects rail.
 */
export function Hud({ commit }: { commit: string }) {
  const { active, passed, finished } = useActiveSection();
  const spec = sections.find((s) => s.id === active)?.spec ?? sections[0].spec;
  const done = finished ? sections.length : passed.size;
  const inJourney = active === "journey";
  // The Projects rail is full-bleed: both readouts step aside so cards never pass under them.
  const fullBleed = inJourney || active === "projects";

  return (
    <div aria-hidden className="hud pointer-events-none fixed inset-0 z-20 gutter-chrome font-display text-[11px] text-mist">
      <span className="hud-corners hud-viewport">
        <i />
        <i />
        <i />
        <i />
      </span>
      <p className={`hud-readout hud-left transition-opacity duration-300 ${fullBleed ? "opacity-0" : ""}`}>
        <span className={`size-1.5 rounded-full ${finished ? "bg-pass" : "bg-run"}`} />
        <span className="text-chalk/80">{spec}.ts</span>
        <span>·</span>
        <span className="tabular-nums">
          {done}/{sections.length} {finished ? "passed" : "run"}
        </span>
      </p>
      <p className={`hud-readout hud-right transition-opacity duration-300 ${active === "projects" ? "opacity-0" : ""}`}>
        <span>Beirut</span>
        <LocalTime className="text-chalk/80" />
        <span>·</span>
        <span>{commit}</span>
      </p>
    </div>
  );
}
