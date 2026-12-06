"use client";

import { useEffect, useRef } from "react";
import { archive, projects, type Project } from "@/content/profile";
import { gsap, motionOk, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useFxReady } from "@/lib/fx-ready";
import { ExternalIcon, GitHubIcon, PlayIcon } from "@/components/chrome/icons";
import { ProjectPreview } from "./ProjectPreview";

/**
 * Featured projects: at ≥ 1024px the section pins and vertical scroll drives a horizontal rail with an
 * "n / 7" counter. Below that, a native swipe rail with scroll-snap and no pin. Then a compact archive.
 */
export function Projects() {
  const root = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  const fx = useFxReady();

  useGSAP(
    () => {
      if (!fx) return;
      const mm = gsap.matchMedia();
      mm.add(`(min-width: 1024px) and ${motionOk}`, () => {
        const pin = root.current!.querySelector<HTMLElement>("[data-pin]")!;
        const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
        const viewport = root.current!.querySelector<HTMLElement>("[data-viewport]")!;
        const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
        viewport.style.overflowX = "clip";
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: pin,
            pin: true,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (counter.current) {
                const i = Math.min(projects.length, Math.round(self.progress * (projects.length - 1)) + 1);
                counter.current.textContent = String(i);
              }
            },
          },
        });
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          viewport.style.overflowX = "";
          gsap.set(track, { clearProps: "transform" });
        };
      });
    },
    { scope: root, dependencies: [fx], revertOnUpdate: true },
  );

  // Below 1024px (or reduced motion) the rail scrolls natively; keep the counter in sync.
  useEffect(() => {
    const viewport = root.current?.querySelector<HTMLElement>("[data-viewport]");
    if (!viewport) return;
    const cards = Array.from(viewport.querySelectorAll<HTMLElement>("[data-card]"));
    const io = new IntersectionObserver(
      (items) => {
        if (ScrollTrigger.getAll().some((st) => st.pin === root.current?.querySelector("[data-pin]"))) return;
        const visible = items.filter((x) => x.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible && counter.current) counter.current.textContent = String(cards.indexOf(visible.target as HTMLElement) + 1);
      },
      { root: viewport, threshold: [0.6] },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} id="projects" aria-labelledby="projects-title" className="pt-32 md:pt-44">
      <div data-pin className="flex flex-col justify-center lg:min-h-[100svh] lg:py-16">
        <div className="page flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="spec-label">projects.spec.ts</p>
            <h2 id="projects-title" className="section-title mt-2">
              Things I&apos;ve built
            </h2>
          </div>
          <p className="font-display text-sm text-mist" aria-hidden>
            <span ref={counter} className="text-chalk">
              1
            </span>{" "}
            / {projects.length}
          </p>
        </div>

        <div
          data-viewport
          // scroll-padding matches the track padding, so the first snap point is scrollLeft 0: no snap-scroll on load
          // (a load-time scroll would stop Chrome from recording LCP).
          className="no-scrollbar relative mt-8 snap-x snap-mandatory scroll-pl-4 overflow-x-auto overscroll-x-contain scroll-smooth md:scroll-pl-6 lg:scroll-pl-[max(24px,calc((100vw-1320px)/2+24px))]"
          tabIndex={0}
          role="region"
          aria-label="Featured projects, scroll sideways"
        >
          <ul data-track className="flex w-max gap-4 px-4 pb-2 md:gap-6 md:px-6 lg:px-[max(24px,calc((100vw-1320px)/2+24px))]">
            {projects.map((p, i) => (
              <ProjectCard key={p.slug} project={p} index={i} />
            ))}
          </ul>
        </div>
      </div>

      <div className="page mt-20">
        <h3 className="font-display text-lg font-semibold">Archive</h3>
        <p className="mt-1 text-mist">Earlier projects from university and practice.</p>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {archive.map((a) => (
            <li key={a.name} className="grid grid-cols-1 gap-x-6 gap-y-1 py-4 md:grid-cols-[1.1fr_0.9fr_2fr_15rem] md:items-center">
              <span className="font-semibold text-chalk">{a.name}</span>
              <span className="font-display text-sm text-mist">{a.tech}</span>
              <span className="text-mist">{a.oneLiner}</span>
              <span className="flex gap-1">
                <a href={a.code} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm text-chalk hover:bg-panel">
                  <GitHubIcon width={16} height={16} /> Code<span className="sr-only">: {a.name}</span>
                </a>
                {a.demo && (
                  <a href={a.demo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm text-chalk hover:bg-panel">
                    <PlayIcon width={16} height={16} /> Demo video<span className="sr-only">: {a.name}</span>
                  </a>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  const showCode = p.isPublic && p.code;
  return (
    <li
      data-card
      className="relative flex w-[min(84vw,420px)] flex-none snap-start flex-col overflow-hidden rounded-[28px] border border-line bg-panel lg:w-[480px]"
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-ink">
        <ProjectPreview project={p} sizes="(max-width: 1024px) 84vw, 480px" priority={false} />
        <span className="absolute top-3 left-3 rounded-full border border-line bg-ink/80 px-2.5 py-1 font-display text-[11px] text-chalk backdrop-blur-sm">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold tracking-tight">{p.name}</h3>
            <p className="text-sm text-mist">{p.kind}</p>
          </div>
          <span className="chip flex-none text-[12px] text-mist">{p.status}</span>
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-chalk">{p.description}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Stack">
          {p.stack.map((s) => (
            <li key={s} className="rounded-full bg-line/70 px-2.5 py-1 text-[12px] text-mist">
              {s}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex gap-2 pt-5">
          {p.live && (
            <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <ExternalIcon width={16} height={16} /> Live<span className="sr-only">: {p.name}</span>
            </a>
          )}
          {showCode && (
            <a href={p.code} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <GitHubIcon width={16} height={16} /> Code<span className="sr-only">: {p.name}</span>
            </a>
          )}
        </div>
      </div>
    </li>
  );
}
