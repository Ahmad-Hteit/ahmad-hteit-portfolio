"use client";

import Image from "next/image";
import { useRef } from "react";
import { profile } from "@/content/profile";
import { gsap, motionOk, useGSAP } from "@/lib/gsap";
import { useFxReady } from "@/lib/fx-ready";

/**
 * The About portrait as a feature: animated amber→ion frame with a soft backlight, a gentle grade (contrast lift,
 * warm highlights, cool shadows, vignette, bottom fade into the tile), a one-time scan-line reveal, a pointer tilt
 * (max 8°) with a holographic glare on fine pointers, and a thin HUD overlay. Reduced motion: static, no tilt.
 */
export function PhotoFeature({ className = "" }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const fx = useFxReady();

  useGSAP(
    () => {
      if (!fx) return;
      const mm = gsap.matchMedia();
      mm.add(motionOk, () => {
        const img = root.current!.querySelector<HTMLElement>("[data-photo-img]");
        const scan = root.current!.querySelector<HTMLElement>("[data-photo-scan]");
        if (!img || !scan) return;
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 75%", once: true } });
        tl.fromTo(img, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power2.inOut" }, 0)
          .fromTo(scan, { y: 0, opacity: 1 }, { y: () => img.offsetHeight, duration: 1.1, ease: "power2.inOut" }, 0)
          .to(scan, { opacity: 0, duration: 0.3 }, ">-0.1");
      });
      mm.add(`${motionOk} and (pointer: fine)`, () => {
        const el = root.current!;
        const card = el.querySelector<HTMLElement>("[data-photo-card]")!;
        const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
        const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const b = el.getBoundingClientRect();
          const px = (e.clientX - b.left) / b.width;
          const py = (e.clientY - b.top) / b.height;
          ry((px - 0.5) * 16);
          rx((0.5 - py) * 16);
          el.style.setProperty("--gx", `${px * 100}%`);
          el.style.setProperty("--gy", `${py * 100}%`);
        };
        const leave = () => {
          rx(0);
          ry(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: root, dependencies: [fx], revertOnUpdate: true },
  );

  return (
    <div ref={root} className={`photo-feature relative ${className}`}>
      <div aria-hidden className="photo-backlight" />
      <div data-photo-card className="photo-card relative h-full">
        <span aria-hidden className="photo-frame">
          <span className="photo-frame-spin" />
        </span>
        <div className="relative h-full overflow-hidden rounded-[24px] bg-panel">
          <div data-photo-img className="absolute inset-0">
            {profile.portrait ? (
              <Image
                src={profile.portrait}
                alt="Portrait of Ahmad Hteit"
                fill
                sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 420px"
                className="photo-grade object-cover object-[50%_18%]"
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center font-display text-[120px] font-extrabold text-line">AH</span>
            )}
            <span aria-hidden className="photo-tone" />
            <span aria-hidden className="photo-vignette" />
          </div>
          <span aria-hidden data-photo-scan className="photo-scan" />
          <span aria-hidden className="photo-glare" />
          <span aria-hidden className="hud-corners">
            <i />
            <i />
            <i />
            <i />
          </span>
          <p className="absolute bottom-5 left-5 z-10 font-display text-[11px] text-chalk/85">{profile.portraitLabel}</p>
        </div>
      </div>
    </div>
  );
}
