/**
 * Frame probe (Update 3, `?debug=fps`): records requestAnimationFrame frame times and long tasks, shows a small
 * live readout (p50 / p95 / longest frame over the last 600 frames) and exposes `window.__fps` for scripts:
 *   __fps.reset()   start a fresh sample
 *   __fps.report()  { frames, p50, p95, max, longTasks, longestTask } since the last reset
 * The probe's own rAF loop is the measurement, so it is the one exception to the single-clock rule; it only exists
 * when the query parameter is present. scripts/frame-probe.ts uses the same recorder.
 */
type Report = { frames: number; p50: number; p95: number; max: number; longTasks: number; longestTask: number };

export function startFpsProbe() {
  const frames: number[] = [];
  const tasks: number[] = [];
  let last = 0;
  let painted = 0;

  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText =
    "position:fixed;left:8px;bottom:8px;z-index:9999;padding:6px 8px;border-radius:6px;background:#0e131c;border:1px solid #1c2430;color:#eceff4;font:11px/1.3 ui-monospace,monospace;pointer-events:none;white-space:pre";
  document.body.appendChild(el);

  const stats = (sample: number[]): Report => {
    const f = [...sample].sort((a, b) => a - b);
    const q = (x: number) => f[Math.min(f.length - 1, Math.floor(x * f.length))] ?? 0;
    const r = (n: number) => Math.round(n * 10) / 10;
    return { frames: f.length, p50: r(q(0.5)), p95: r(q(0.95)), max: r(f[f.length - 1] ?? 0), longTasks: tasks.length, longestTask: r(Math.max(0, ...tasks)) };
  };

  const loop = (t: number) => {
    if (last) frames.push(t - last);
    last = t;
    if (t - painted > 500) {
      painted = t;
      const s = stats(frames.slice(-600));
      el.textContent = `fps probe  p50 ${s.p50}ms  p95 ${s.p95}ms  max ${s.max}ms\nlong tasks ${tasks.length} (longest ${s.longestTask}ms)`;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) tasks.push(e.duration);
    }).observe({ type: "longtask", buffered: false });
  } catch {
    /* No Long Tasks API (WebKit, Firefox). */
  }

  (window as unknown as { __fps: unknown }).__fps = {
    reset() {
      frames.length = 0;
      tasks.length = 0;
      last = 0;
    },
    report: () => stats(frames),
  };
}
