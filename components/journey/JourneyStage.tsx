"use client";

import { useRef, type ReactNode } from "react";
import { journey } from "@/content/profile";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useFxReady } from "@/lib/fx-ready";
import { getLenis } from "@/lib/scroll";
import { stationTimelines } from "./timelines";

type Pose = gsap.TweenVars;

const REST: Pose = { xPercent: 0, yPercent: 0, z: 0, rotationY: 0, rotationX: 0, scale: 1, opacity: 1 };

/** How each device leaves and arrives. Rotations shrink on mobile. */
function poses(mobile: boolean) {
  const r = mobile ? 0.45 : 1;
  const enter: Pose[] = [
    REST,
    { xPercent: 55, z: -300, rotationY: -25 * r, opacity: 0 },
    { yPercent: 35, z: -600, rotationX: 18 * r, opacity: 0 },
    { xPercent: 40, z: -500, rotationY: -20 * r, opacity: 0 },
    { z: 380, scale: 1.18, opacity: 0 },
  ];
  const exit: Pose[] = [
    { xPercent: -32, z: -520, rotationY: 25 * r, opacity: 0 },
    { xPercent: -45, z: -420, rotationY: 22 * r, opacity: 0 },
    { xPercent: -22, z: -700, rotationY: -15 * r, opacity: 0 },
    { yPercent: -18, z: -420, scale: 0.85, opacity: 0 },
    REST,
  ];
  return { enter, exit };
}

/**
 * The Journey's pinned CSS-3D stage. Server markup is the static variant (five stacked stations in their
 * final state), which is also what reduced motion and low-power touch devices keep. On capable devices the
 * same DOM switches to data-mode="stage": one master timeline, scrubbed by ScrollTrigger, moves the camera
 * between stations while each station's screen plays its own time-based animation.
 */
export function JourneyStage({ children, count }: { children: ReactNode; count: number }) {
  const root = useRef<HTMLDivElement>(null);

  const fx = useFxReady();

  useGSAP(
    () => {
      if (!fx) return;
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", mobile: "(max-width: 767px)", coarse: "(pointer: coarse)" },
        (ctx) => {
          const { motion, mobile, coarse } = ctx.conditions as { motion: boolean; mobile: boolean; coarse: boolean };
          const lowPower = coarse && (navigator.hardwareConcurrency ?? 8) <= 4;
          if (!motion || lowPower) return;

          const el = root.current!;
          const stage = el.querySelector<HTMLElement>(".journey-stage")!;
          const texts = gsap.utils.toArray<HTMLElement>(".station-text", el);
          const devices = gsap.utils.toArray<HTMLElement>(".station-device", el);
          const stations = gsap.utils.toArray<HTMLElement>(".station", el);
          const hudCount = el.querySelector<HTMLElement>("[data-hud-count]")!;
          const hudSpec = el.querySelector<HTMLElement>("[data-hud-spec]")!;
          const hudRun = el.querySelector<HTMLElement>("[data-hud-run]")!;
          const hudDone = el.querySelector<HTMLElement>("[data-hud-done]")!;
          const hudBar = el.querySelector<HTMLElement>("[data-hud-bar]")!;
          const dots = gsap.utils.toArray<HTMLButtonElement>("[data-dot]", el);

          el.dataset.mode = "stage";

          // Scale each device down to the space its grid area actually has (short phone screens), so devices
          // never cover the captions. Uses the CSS `scale` property, which composes with GSAP's transforms.
          const fit = () => {
            devices.forEach((d) => {
              const inner = d.firstElementChild as HTMLElement | null;
              if (!inner) return;
              inner.style.scale = "";
              const s = Math.min(1, d.clientHeight / Math.max(1, inner.offsetHeight), d.clientWidth / Math.max(1, inner.offsetWidth));
              inner.style.scale = s < 0.995 ? s.toFixed(3) : "";
              // An oversized child grows its grid row downward from the top, so scale from the top edge.
              inner.style.transformOrigin = s < 0.995 ? "50% 0" : "";
            });
          };
          fit();
          ScrollTrigger.addEventListener("refreshInit", fit);

          // Per-station screen timelines (time-based, not scrubbed).
          const screenTls = stations.map((s, i) => {
            const steps = Array.from(s.querySelectorAll<HTMLElement>(".steps > li"));
            try {
              return stationTimelines[i](devices[i], steps);
            } catch {
              return gsap.timeline({ paused: true });
            }
          });

          const { enter, exit } = poses(mobile);
          gsap.set(devices, { force3D: true });
          devices.forEach((d, i) => gsap.set(d, i === 0 ? REST : enter[i]));
          texts.forEach((t, i) => gsap.set(t, { opacity: i === 0 ? 1 : 0, y: i === 0 ? 0 : 24 }));

          // Master timeline: hold(1) + transition(1) per station → 2n - 1 units. Labels at hold centers.
          const master = gsap.timeline({ defaults: { ease: "power2.inOut", duration: 1 } });
          for (let i = 0; i < count; i++) {
            master.addLabel(`s${i}`, i * 2 + 0.5);
            if (i < count - 1) {
              const at = i * 2 + 1;
              master
                .to(devices[i], { ...exit[i] }, at)
                .fromTo(devices[i + 1], enter[i + 1], { ...REST }, at)
                .to(texts[i], { opacity: 0, y: -24, duration: 0.45 }, at)
                .fromTo(texts[i + 1], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, at + 0.55);
            }
          }
          const total = (count - 1) * 2 + 1;
          master.to({}, { duration: total - master.duration() });
          // Let snapping rest at the very end too, so the run can finish ("5 passed").
          master.addLabel("end", total);

          let active = -1;
          let inView = false;
          let done = false;

          const setActive = (i: number) => {
            if (i === active) return;
            if (active >= 0) screenTls[active]?.pause();
            active = i;
            if (inView) screenTls[i]?.invalidate().restart();
            texts.forEach((t, j) => {
              t.inert = j !== i;
            });
            dots.forEach((d, j) => d.setAttribute("aria-current", j === i ? "step" : "false"));
            hudCount.textContent = `${i + 1}/${count}`;
            hudSpec.textContent = `${journey[i].spec}.ts`;
          };

          const setDone = (v: boolean) => {
            if (v === done) return;
            done = v;
            hudRun.hidden = v;
            hudDone.hidden = !v;
            el.dataset.done = v ? "true" : "false";
          };

          master.eventCallback("onUpdate", () => {
            const t = master.time();
            setActive(Math.min(count - 1, Math.max(0, Math.floor((t + 0.5) / 2))));
            hudBar.style.transform = `scaleX(${(t / total).toFixed(4)})`;
            setDone(t >= total - 0.35);
          });

          const st = ScrollTrigger.create({
            trigger: stage,
            pin: true,
            start: "top top",
            end: () => `+=${window.innerHeight * (mobile ? 3.5 : 5)}`,
            scrub: 0.8,
            animation: master,
            anticipatePin: 1,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
            snap: {
              snapTo: "labelsDirectional",
              duration: { min: 0.2, max: 0.6 },
              delay: 0.12,
              ease: "power2.inOut",
            },
          });

          const view = ScrollTrigger.create({
            trigger: el,
            start: "top 75%",
            end: "bottom top",
            onToggle: (self) => {
              inView = self.isActive;
              if (inView && active >= 0) screenTls[active]?.invalidate().restart();
              else if (!inView && active >= 0) screenTls[active]?.pause();
            },
          });

          // Layer hints only around the stage (Update 3: will-change while it can animate, off when far away). They go on a
          // screen before the Journey arrives, so the device layers are built before they are needed, not mid-scroll.
          const hints = ScrollTrigger.create({
            trigger: el,
            start: "top bottom+=100%",
            end: "bottom top-=100%",
            onToggle: (self) => void gsap.set([...devices, ...texts], { willChange: self.isActive ? "transform, opacity" : "auto" }),
          });

          const goTo = (i: number) => {
            const y = st.start + ((i * 2 + 0.5) / total) * (st.end - st.start);
            const lenis = getLenis();
            if (lenis) lenis.scrollTo(y, { duration: 1.2 });
            else window.scrollTo({ top: y, behavior: "smooth" });
          };
          const handlers = dots.map((d, i) => {
            const h = () => goTo(i);
            d.addEventListener("click", h);
            return h;
          });

          setActive(0);
          // No refresh here: lib/fx-ready.ts refreshes once after every section has created its triggers.

          return () => {
            dots.forEach((d, i) => d.removeEventListener("click", handlers[i]));
            screenTls.forEach((tl) => tl.revert());
            st.kill();
            view.kill();
            hints.kill();
            texts.forEach((t) => (t.inert = false));
            ScrollTrigger.removeEventListener("refreshInit", fit);
            devices.forEach((d) => (d.firstElementChild as HTMLElement | null)?.style.removeProperty("scale"));
            el.dataset.mode = "static";
            el.dataset.done = "false";
            hudRun.hidden = false;
            hudDone.hidden = true;
          };
        },
      );
    },
    { scope: root, dependencies: [fx], revertOnUpdate: true },
  );

  return (
    <div ref={root} className="journey" data-mode="static" data-done="false">
      <div className="journey-stage">
        {children}
        <div className="journey-hud">
          <p className="font-display text-[12px] text-chalk md:text-sm">
            <span data-hud-run>
              Running <span data-hud-count>1/{count}</span> · <span data-hud-spec>{journey[0].spec}.ts</span>
            </span>
            <span data-hud-done hidden className="text-pass">
              ✓ {count} passed
            </span>
          </p>
          <div className="mt-2 h-0.5 w-40 overflow-hidden rounded-full bg-line md:w-56">
            <div data-hud-bar className="journey-hud-bar h-full origin-left bg-run" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
        <nav className="journey-dots" aria-label="Journey stations">
          {journey.map((s, i) => (
            <button key={s.id} type="button" data-dot aria-current={i === 0 ? "step" : "false"} className="journey-dot">
              <span className="sr-only">
                Station {i + 1}: {s.title}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
