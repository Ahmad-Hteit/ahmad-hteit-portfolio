/** CSS dot-grid backdrop (the fallback for, and base layer under, the R3F device-farm field). */
export function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="dot-grid absolute inset-0" />
      <div
        className="absolute top-[8%] right-[-10%] h-[70%] w-[60%] rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(closest-side, rgba(120,150,200,0.06), transparent)" }}
      />
      <div id="hero-gl" className="absolute inset-0" />
    </div>
  );
}
