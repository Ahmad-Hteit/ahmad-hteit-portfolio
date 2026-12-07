import { journey } from "@/content/profile";
import { JourneyCta } from "./JourneyCta";
import { JourneyStage } from "./JourneyStage";
import { BuildScreen, DataScreen, LoadScreen, MobileScreen, WebScreen } from "./screens";

const screens = [<WebScreen key="web" />, <MobileScreen key="mobile" />, <LoadScreen key="load" />, <DataScreen key="data" />, <BuildScreen key="build" />];

function StepGlyphs() {
  return (
    <span className="relative inline-grid w-4 flex-none place-items-center pt-px font-display" aria-hidden>
      <span data-s="pending" className="col-start-1 row-start-1 text-mist opacity-0">○</span>
      <span data-s="run" className="col-start-1 row-start-1 text-run opacity-0">●</span>
      <span data-s="fail" className="col-start-1 row-start-1 text-fail opacity-0">✗</span>
      <span data-s="pass" className="col-start-1 row-start-1 text-pass">✓</span>
    </span>
  );
}

export function Journey() {
  return (
    <section id="journey" aria-labelledby="journey-title" className="relative pt-24 md:pt-36">
      <div className="page @container">
        <p className="spec-label">journey.spec.ts</p>
        <h2 id="journey-title" className="section-title mt-2">
          How I test a product
        </h2>
        <p className="prose-measure mt-4 text-lg text-mist">
          Five specs, five devices. Scroll and the suite runs: a browser, a phone, a load test, the database, and the
          products I build.
        </p>
      </div>

      <JourneyStage count={journey.length}>
        {journey.map((s, i) => (
          <article key={s.id} className="station" data-station={i} aria-labelledby={`station-${s.id}`}>
            <div className="station-text">
              <p className="font-display text-sm text-mist">{s.spec}.ts</p>
              <h3 id={`station-${s.id}`} className="mt-2 font-display text-[clamp(22px,2.7cqi,32px)] leading-tight font-semibold tracking-tight">
                {s.title}
              </h3>
              <p className="prose-measure mt-3 text-base text-mist md:text-lg">{s.caption}</p>
              <ol translate="no" className="steps mt-5 flex flex-col gap-2 rounded-[16px] border border-line bg-panel/70 p-3 font-display text-[11.5px] leading-relaxed md:text-[12px]">
                {s.steps.map((step, j) => (
                  <li key={step} data-state="pass" className="gap-2">
                    <StepGlyphs />
                    <span className="min-w-0 flex-1 break-words text-chalk">
                      <code>{step}</code>
                      {s.id === "web" && j === s.steps.length - 1 && (
                        <span data-error className="block overflow-hidden text-fail" style={{ height: 0, opacity: 0 }}>
                          ✗ expected &quot;Leads&quot;, received &quot;Lead&quot;
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ol>
              {s.id === "build" && <JourneyCta />}
            </div>
            <div className="station-device">{screens[i]}</div>
          </article>
        ))}
      </JourneyStage>
    </section>
  );
}

