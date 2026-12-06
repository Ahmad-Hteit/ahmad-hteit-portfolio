"use client";

declare global {
  interface Window {
    __bootDone?: boolean;
  }
}

/** Calls `cb` once the boot sequence hands off (immediately when there is no boot this visit). */
export function whenBootDone(cb: () => void): () => void {
  const html = document.documentElement;
  if (!html.hasAttribute("data-boot") || window.__bootDone) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener("boot:done", handler, { once: true });
  return () => window.removeEventListener("boot:done", handler);
}

export function signalBootDone() {
  if (window.__bootDone) return;
  window.__bootDone = true;
  window.dispatchEvent(new Event("boot:done"));
}
