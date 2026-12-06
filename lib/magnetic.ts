"use client";

const MAX = 6;

/**
 * Magnetic buttons (fine pointer, motion allowed): every .btn leans toward the pointer by up to 6px while hovered.
 * Writes --pull-x/--pull-y, which .btn turns into `translate` with a soft transition.
 */
export function initMagnetic(): () => void {
  let current: HTMLElement | null = null;
  let raf = 0;
  let ev: PointerEvent | null = null;
  const release = () => {
    current?.style.removeProperty("--pull-x");
    current?.style.removeProperty("--pull-y");
    current = null;
  };
  const paint = () => {
    raf = 0;
    if (!ev) return;
    const btn = (ev.target as Element | null)?.closest?.<HTMLElement>(".btn") ?? null;
    if (btn !== current) release();
    if (!btn) return;
    current = btn;
    // Measure without the current pull so the button doesn't chase itself.
    const b = btn.getBoundingClientRect();
    const px = parseFloat(btn.style.getPropertyValue("--pull-x")) || 0;
    const py = parseFloat(btn.style.getPropertyValue("--pull-y")) || 0;
    const cx = b.left - px + b.width / 2;
    const cy = b.top - py + b.height / 2;
    const dx = Math.max(-1, Math.min(1, (ev.clientX - cx) / (b.width / 2)));
    const dy = Math.max(-1, Math.min(1, (ev.clientY - cy) / (b.height / 2)));
    btn.style.setProperty("--pull-x", `${(dx * MAX).toFixed(2)}px`);
    btn.style.setProperty("--pull-y", `${(dy * MAX * 0.6).toFixed(2)}px`);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    ev = e;
    if (!raf) raf = requestAnimationFrame(paint);
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", release);
  return () => {
    cancelAnimationFrame(raf);
    release();
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerleave", release);
  };
}
