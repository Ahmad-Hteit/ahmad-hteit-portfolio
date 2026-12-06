"use client";

import { useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { signalBootDone } from "@/lib/boot";

const HANDOFF_MS = 1550;

export function BootController() {
  useEffect(() => {
    const html = document.documentElement;
    if (!html.hasAttribute("data-boot")) {
      signalBootDone();
      return;
    }
    const overlay = document.querySelector<HTMLElement>("[data-boot-overlay]");
    const card = document.querySelector<HTMLElement>("[data-boot-card]");
    overlay?.setAttribute("data-boot-ready", "");
    if (!overlay || !card) {
      html.removeAttribute("data-boot");
      signalBootDone();
      return;
    }

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      cleanup();
      // Late hydration: the CSS safety net already hid the overlay. Hand off without re-showing it.
      if (getComputedStyle(overlay).visibility === "hidden" || parseFloat(getComputedStyle(overlay).opacity) < 0.05) {
        html.removeAttribute("data-boot");
        signalBootDone();
        return;
      }
      overlay.style.animation = "none";
      const name = document.getElementById("hero-title");
      const c = card.getBoundingClientRect();
      const n = name?.getBoundingClientRect();
      const dx = n ? n.left + n.width * 0.3 - (c.left + c.width / 2) : 0;
      const dy = n ? n.top + n.height / 2 - (c.top + c.height / 2) : 0;

      signalBootDone();
      const done = () => {
        html.removeAttribute("data-boot");
        overlay.style.removeProperty("clip-path");
      };
      // The wipe is visual only: a plain timer guarantees the hand-off even if animation frames stall
      // (background tabs, throttled headless browsers).
      window.setTimeout(done, 800);
      gsap
        .timeline({ onComplete: done })
        .to(card, { x: dx, y: dy, scale: 0.35, opacity: 0, duration: 0.5, ease: "expo.in" }, 0)
        .fromTo(
          overlay,
          { clipPath: "inset(0% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 100% 0%)", duration: 0.55, ease: "expo.inOut" },
          0.1,
        );
    };

    // CSS started the lines at first paint; hand off on the same clock even if hydration was late.
    const timer = window.setTimeout(finish, Math.max(0, HANDOFF_MS - performance.now() + 250));
    const onAny = () => finish();
    window.addEventListener("keydown", onAny, { once: true });
    window.addEventListener("pointerdown", onAny, { once: true });
    window.addEventListener("wheel", onAny, { once: true, passive: true });

    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onAny);
      window.removeEventListener("pointerdown", onAny);
      window.removeEventListener("wheel", onAny);
    }
    return cleanup;
  }, []);

  return null;
}
