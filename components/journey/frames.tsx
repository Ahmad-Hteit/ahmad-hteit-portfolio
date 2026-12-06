import type { ReactNode } from "react";

/**
 * Device frames for the Journey. Thickness comes from a layered back plate pushed back in Z
 * (visible when the stage rotates); depth comes from a soft glow, never box shadows.
 */

function Glow({ tone }: { tone: "amber" | "cool" }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -inset-[18%] -z-10"
      style={{
        background:
          tone === "amber"
            ? "radial-gradient(closest-side, rgba(255,178,36,0.10), transparent 70%)"
            : "radial-gradient(closest-side, rgba(140,170,230,0.06), transparent 70%)",
      }}
    />
  );
}

function Plate({ radius }: { radius: number }) {
  return (
    <>
      <div aria-hidden className="device-plate absolute inset-0 bg-[#05070b]" style={{ borderRadius: radius, transform: "translateZ(-14px)" }} />
      <div aria-hidden className="device-plate absolute inset-0 bg-[#0a0e15]" style={{ borderRadius: radius, transform: "translateZ(-7px)" }} />
    </>
  );
}

export function BrowserFrame({
  url,
  children,
  label,
  glow = "amber",
  className = "",
}: {
  url: ReactNode;
  children: ReactNode;
  label: string;
  glow?: "amber" | "cool";
  className?: string;
}) {
  return (
    <div className={`device relative [transform-style:preserve-3d] ${className}`}>
      <Glow tone={glow} />
      <Plate radius={28} />
      <div role="img" aria-label={label} className="relative flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-panel">
        <div aria-hidden className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-[#3a4352]" />
            <span className="size-2.5 rounded-full bg-[#3a4352]" />
            <span className="size-2.5 rounded-full bg-[#3a4352]" />
          </span>
          <span className="flex-1 truncate rounded-full border border-line bg-ink/60 px-3 py-1 font-display text-[11px] text-mist">{url}</span>
        </div>
        <div aria-hidden className="relative min-h-0 flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}

export function PhoneFrame({ children, label, className = "" }: { children: ReactNode; label: string; className?: string }) {
  return (
    <div className={`device relative aspect-[9/19.5] [transform-style:preserve-3d] ${className}`}>
      <Glow tone="cool" />
      <Plate radius={44} />
      <div role="img" aria-label={label} className="relative h-full overflow-hidden rounded-[44px] border border-line bg-panel p-[3.5%]">
        <div aria-hidden className="relative h-full overflow-hidden rounded-[36px] bg-ink">
          <div className="absolute top-2 left-1/2 z-20 h-5 w-[34%] -translate-x-1/2 rounded-full bg-[#020305]" />
          {children}
        </div>
      </div>
    </div>
  );
}

export function MonitorFrame({ children, label, className = "" }: { children: ReactNode; label: string; className?: string }) {
  return (
    <div className={`device relative [transform-style:preserve-3d] ${className}`}>
      <Glow tone="amber" />
      <Plate radius={28} />
      <div role="img" aria-label={label} className="relative overflow-hidden rounded-[28px] border border-line bg-panel p-3">
        <div aria-hidden className="relative overflow-hidden rounded-[18px] border border-line bg-ink">
          {children}
        </div>
      </div>
      <div aria-hidden className="mx-auto h-6 w-[18%] border-x border-line bg-panel" />
      <div aria-hidden className="mx-auto h-2 w-[34%] rounded-full border border-line bg-panel" />
    </div>
  );
}

export function TerminalFrame({ children, label, title, className = "" }: { children: ReactNode; label: string; title: string; className?: string }) {
  return (
    <div className={`device relative [transform-style:preserve-3d] ${className}`}>
      <Glow tone="cool" />
      <Plate radius={28} />
      <div role="img" aria-label={label} className="relative flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-[#090c12]">
        <div aria-hidden className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-[#3a4352]" />
            <span className="size-2.5 rounded-full bg-[#3a4352]" />
            <span className="size-2.5 rounded-full bg-[#3a4352]" />
          </span>
          <span className="flex-1 text-center font-display text-[11px] text-mist">{title}</span>
          <span className="w-[42px]" />
        </div>
        <div aria-hidden className="relative min-h-0 flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}
