/**
 * Frame probe (Update 3, section 5). Records requestAnimationFrame frame times and long tasks while Playwright
 * scrolls the whole page with the mouse wheel at a steady pace, then sweeps the pointer across the hero,
 * 5 experience cards and 5 project cards. Reports p50, p95, the longest frame and long tasks > 50 ms.
 *
 * Chromium and WebKit at normal speed; Chromium again with 4× CPU throttling (CDP).
 *
 * Usage: BASE_URL=https://ahmad-hteit.vercel.app PROBE_OUT=review/before-3 npx tsx scripts/frame-probe.ts
 * The same recorder ships in the site behind ?debug=fps (lib/fps-probe.ts) for manual checks.
 */
import { chromium, webkit, type Browser, type Page } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = process.env.PROBE_OUT ?? "review/probe";
const HEADED = process.env.HEADED === "1";
/** Headless Chromium otherwise renders WebGL with SwiftShader (CPU); these flags use the real GPU (D3D11 on Windows). */
const GPU_ARGS = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"];

type Stats = { frames: number; p50: number; p95: number; max: number; maxAt: string; longTasks: number; longestTask: number };
type Result = { engine: string; throttle: number; phase: "scroll" | "hover"; renderer: string } & Stats;

const recorder = () => {
  const w = window as unknown as { __probe: { on: boolean; frames: number[]; tasks: number[]; at: string[] } };
  w.__probe = { on: false, frames: [], tasks: [], at: [] };
  let last = 0;
  const loop = (t: number) => {
    if (w.__probe.on && last) {
      w.__probe.frames.push(t - last);
      // Where it happened (scroll position; mapped to a section when the report is built).
      w.__probe.at.push(String(Math.round(scrollY)));
    }
    last = t;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  try {
    new PerformanceObserver((l) => {
      if (w.__probe.on) for (const e of l.getEntries()) w.__probe.tasks.push(e.duration);
    }).observe({ type: "longtask", buffered: false });
  } catch {
    /* WebKit has no long task API */
  }
};

async function phase(page: Page, fn: () => Promise<void>): Promise<Stats> {
  await page.evaluate(() => {
    const p = (window as unknown as { __probe: { on: boolean; frames: number[]; tasks: number[] } }).__probe;
    p.frames = [];
    p.tasks = [];
    (p as unknown as { at: string[] }).at = [];
    p.on = true;
  });
  await fn();
  return page.evaluate(() => {
    const p = (window as unknown as { __probe: { on: boolean; frames: number[]; tasks: number[] } }).__probe;
    p.on = false;
    const at = (p as unknown as { at: string[] }).at;
    const where = (y: number) => {
      const mid = y + innerHeight / 2;
      let name = "hero";
      for (const sec of Array.from(document.querySelectorAll<HTMLElement>("main section[id]"))) {
        if (sec.getBoundingClientRect().top + scrollY <= mid) name = sec.id;
      }
      return `${name}@${y}`;
    };
    let mi = 0;
    p.frames.forEach((v, i) => void (v > p.frames[mi] ? (mi = i) : 0));
    const f = [...p.frames].sort((a, b) => a - b);
    const q = (x: number) => f[Math.min(f.length - 1, Math.floor(x * f.length))] ?? 0;
    const r = (n: number) => Math.round(n * 10) / 10;
    return { frames: f.length, p50: r(q(0.5)), p95: r(q(0.95)), max: r(f[f.length - 1] ?? 0), maxAt: where(Number(at[mi] ?? 0)), longTasks: p.tasks.length, longestTask: r(Math.max(0, ...p.tasks)) };
  });
}

async function scrollPage(page: Page) {
  await page.mouse.move(700, 450);
  const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  // Steady wheel: 100px every 40ms (2500 px/s), like a firm trackpad or a fast wheel.
  for (let y = 0; y < height + 400; y += 100) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(800);
}

async function sweepPointer(page: Page) {
  // Only pointer movement is measured: recording pauses while the probe jumps to the next card.
  const record = (on: boolean) => page.evaluate((v) => void ((window as unknown as { __probe: { on: boolean } }).__probe.on = v), on);
  const sweep = async (selector: string, count: number) => {
    const items = page.locator(selector);
    const n = Math.min(count, await items.count());
    for (let i = 0; i < n; i++) {
      const el = items.nth(i);
      await record(false);
      await el.evaluate((e) => e.scrollIntoView({ block: "center" }));
      await page.waitForTimeout(700);
      await record(true);
      const b = await el.boundingBox();
      if (!b) continue;
      await page.mouse.move(b.x + 4, b.y + b.height / 2);
      await page.mouse.move(b.x + b.width - 4, b.y + b.height / 2, { steps: 30 });
      await page.mouse.move(b.x + b.width / 2, b.y + 4, { steps: 15 });
    }
  };
  await record(false);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(700);
  await record(true);
  await page.mouse.move(40, 300);
  await page.mouse.move(1400, 600, { steps: 60 });
  await sweep("#experience [data-card]", 5);
  await sweep("#projects .ic", 5);
}

async function run(engine: string, browser: Browser, throttle: number): Promise<Result[]> {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(() => {
    sessionStorage.setItem("ah-boot-seen", "1");
    sessionStorage.setItem("ah-chat", "scripted");
  });
  // tsx (esbuild keepNames) wraps named functions in __name(); give the page a no-op so evaluated code runs.
  await context.addInitScript("window.__name = (f) => f;");
  await context.addInitScript(recorder);
  if (process.env.PROBE_INIT) await context.addInitScript(process.env.PROBE_INIT);
  if (process.env.PROBE_CSS) await context.addInitScript((css) => document.addEventListener("DOMContentLoaded", () => document.head.append(Object.assign(document.createElement("style"), { textContent: css }))), process.env.PROBE_CSS);
  const page = await context.newPage();
  if (throttle > 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttle });
  }
  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForTimeout(3000);
  // Wake the deferred effects (fx-ready waits for the first interaction), then let the WebGL background load
  // (it mounts after idle time) so neither run measures a one-off shader compile.
  await page.mouse.move(600, 400);
  await page.mouse.wheel(0, 1);
  await page.locator(".lab-bg canvas").first().waitFor({ state: "attached", timeout: 10_000 }).catch(() => undefined);
  await page.waitForTimeout(2000);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  const renderer = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    return ext ? String(gl!.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "unknown";
  });
  const scroll = await phase(page, () => scrollPage(page));
  const hover = await phase(page, () => sweepPointer(page));
  await context.close();
  return [
    { engine, throttle, phase: "scroll", renderer, ...scroll },
    { engine, throttle, phase: "hover", renderer, ...hover },
  ];
}

async function main() {
  await mkdir(OUT, { recursive: true });
  // PROBE_ONLY=chromium-1 (or chromium-4, webkit-1) runs a single configuration while investigating.
  const only = process.env.PROBE_ONLY;
  const want = (k: string) => !only || only === k;
  const results: Result[] = [];
  const cr = await chromium.launch({ headless: !HEADED, args: GPU_ARGS });
  if (want("chromium-1")) results.push(...(await run("chromium", cr, 1)));
  if (want("chromium-4")) results.push(...(await run("chromium", cr, 4)));
  await cr.close();
  if (want("webkit-1")) {
    const wk = await webkit.launch({ headless: !HEADED });
    results.push(...(await run("webkit", wk, 1)));
    await wk.close();
  }

  await writeFile(`${OUT}/frames.json`, JSON.stringify(results, null, 2));
  const md =
    "| Engine | CPU | Phase | Frames | p50 ms | p95 ms | Longest frame ms | Long tasks > 50 ms | Longest task ms |\n|---|---|---|---|---|---|---|---|---|\n" +
    results
      .map((r) => `| ${r.engine} | ${r.throttle}× | ${r.phase} | ${r.frames} | ${r.p50} | ${r.p95} | ${r.max} (${r.maxAt}) | ${r.engine === "webkit" ? "n/a" : r.longTasks} | ${r.engine === "webkit" ? "n/a" : r.longestTask} |`)
      .join("\n") +
    `\n\nRenderer: ${[...new Set(results.map((r) => `${r.engine}: ${r.renderer}`))].join("; ")}\n`;
  await writeFile(`${OUT}/frames.md`, md);
  console.log(md);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
