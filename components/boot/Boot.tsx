import { bootTests } from "@/content/profile";
import { BootController } from "./BootController";

/**
 * Server-rendered boot overlay, slightly translucent: the hero is really painted underneath (an opaque
 * full-screen layer would make Chrome skip painting it and delay LCP). It only displays when the inline head script set html[data-boot]
 * (first visit this session, motion allowed), so it paints instantly and crawlers / LCP never wait on JS.
 * Lines reveal with CSS delays; BootController handles the handoff, Skip, and any key or click.
 */
export function Boot() {
  const total = bootTests.reduce((s, t) => s + t.ms, 0);
  return (
    <div className="boot fixed inset-0 z-[100] place-items-center bg-ink/[0.88] px-4" data-boot-overlay aria-hidden="true">
      <div data-boot-card className="w-full max-w-[34rem] rounded-[20px] border border-line bg-panel p-5 font-display text-[12px] leading-[1.9] sm:p-6 sm:text-sm">
        <p className="boot-line text-chalk" style={{ "--i": 0 } as React.CSSProperties}>
          <span className="text-mist">$</span> npx playwright test --grep @boot
        </p>
        <p className="boot-line text-mist" style={{ "--i": 1 } as React.CSSProperties}>
          Running {bootTests.length} tests using 3 workers
        </p>
        {bootTests.map((t, i) => (
          <p key={t.title} className="boot-line flex gap-3 pl-3" style={{ "--i": i + 2 } as React.CSSProperties}>
            <span className="text-pass">✓</span>
            <span className="flex-1 truncate text-chalk">{t.title}</span>
            <span className="text-mist">({t.ms}ms)</span>
          </p>
        ))}
        <p className="boot-line mt-1 pl-3 text-pass" style={{ "--i": bootTests.length + 2 } as React.CSSProperties}>
          {bootTests.length} passed ({(total / 1000).toFixed(1)}s)
        </p>
        <div className="mt-4 h-0.5 overflow-hidden rounded-full bg-line">
          <div className="boot-bar h-full bg-run" />
        </div>
        <div className="mt-4 flex justify-end">
          <button type="button" tabIndex={-1} data-boot-skip className="rounded-full px-3 py-1 font-sans text-sm text-mist hover:text-chalk">
            Skip
          </button>
        </div>
      </div>
      <BootController />
    </div>
  );
}
