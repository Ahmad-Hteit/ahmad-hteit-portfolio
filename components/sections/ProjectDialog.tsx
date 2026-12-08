"use client";

import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Project } from "@/content/profile";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/scroll";
import { invalidateLayout } from "@/lib/frame";
import { CloseIcon, ExternalIcon, GitHubIcon } from "@/components/chrome/icons";
import { ProjectPreview } from "./ProjectPreview";

type Props = {
  project: Project;
  /** The card the panel grows out of (and shrinks back into). */
  origin: HTMLElement;
  reduced: boolean;
  /** `byPointer`: closed with the mouse (close button or backdrop), not Esc or the keyboard. */
  onClose: (byPointer: boolean) => void;
};

const rectOf = (el: Element) => {
  const b = el.getBoundingClientRect();
  return { left: b.left, top: b.top, width: b.width, height: b.height };
};
type Rect = ReturnType<typeof rectOf>;

/** clip-path that shows only `from` inside a shape laid out at `box` (both in viewport coordinates). */
const clipTo = (from: Rect, box: Rect, radius: number) =>
  `inset(${(from.top - box.top).toFixed(1)}px ${(box.left + box.width - from.left - from.width).toFixed(1)}px ${(box.top + box.height - from.top - from.height).toFixed(1)}px ${(from.left - box.left).toFixed(1)}px round ${radius}px)`;
const OPEN_CLIP = "inset(0px 0px 0px 0px round 24px)";

/**
 * Project detail panel: a real modal <dialog> (focus trapped, Esc closes, inert page) rendered in a portal.
 * The glass shape grows from the card's exact box to a centred min(1100px, 92%) × 80dvh panel, then the content
 * fades and staggers in; closing reverses it back into the card. The shape is laid out once at the panel's size and
 * the morph is a clip-path inset (Update 3: no animated left/top/width/height). Lenis stops while it is open; focus returns to
 * the card. Reduced motion: instant.
 */
export function ProjectDialog({ project: p, origin, reduced, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const shape = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const titleId = useId();
  const showCode = p.isPublic && p.code;

  const close = (byPointer: boolean) => {
    if (closing.current) return;
    closing.current = true;
    const d = dialog.current;
    const s = shape.current;
    const pn = panel.current;
    const done = () => {
      d?.close();
      onClose(byPointer);
    };
    if (reduced || !d || !s || !pn) return done();
    const to = clipTo(rectOf(origin), rectOf(s), 28);
    gsap
      .timeline({ onComplete: done })
      .to(pn.querySelectorAll("[data-reveal]"), { opacity: 0, y: 6, duration: 0.18, ease: "power2.in" })
      .fromTo(s, { clipPath: OPEN_CLIP }, { clipPath: to, duration: 0.5, ease: "expo.inOut" }, ">-0.05")
      .to(d, { "--scrim": 0, duration: 0.4, ease: "power2.out" }, "<0.1")
      .to(s, { opacity: 0, duration: 0.12 }, ">-0.08");
  };

  useLayoutEffect(() => {
    const d = dialog.current!;
    const s = shape.current!;
    const pn = panel.current!;
    d.showModal();
    // The panel now sits under the mouse; on unmount the card is back under it. Either way hover asks again what is
    // under the pointer (no pointermove fires for a resting mouse).
    invalidateLayout();
    const lenis = getLenis();
    lenis?.stop();
    const target = rectOf(pn);
    gsap.set(s, { ...target, borderRadius: 24 });
    if (reduced) {
      gsap.set(d, { "--scrim": 1 });
      return () => {
        lenis?.start();
        invalidateLayout();
      };
    }
    const from = clipTo(rectOf(origin), target, 28);
    const items = pn.querySelectorAll("[data-reveal]");
    gsap.set(items, { opacity: 0, y: 12 });
    const tl = gsap
      .timeline()
      .fromTo(d, { "--scrim": 0 }, { "--scrim": 1, duration: 0.45, ease: "power2.out" }, 0)
      .fromTo(
        s,
        { clipPath: from },
        { clipPath: OPEN_CLIP, duration: 0.6, ease: "expo.inOut", onComplete: () => void gsap.set(s, { clearProps: "clipPath" }) },
        0,
      )
      .to(items, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out", stagger: 0.05 }, 0.42);
    return () => {
      tl.kill();
      lenis?.start();
      invalidateLayout();
    };
    // The panel opens once per mount; origin/reduced are fixed for its lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the shape on the panel if the viewport changes while open.
  useEffect(() => {
    const onResize = () => {
      if (shape.current && panel.current && !closing.current) gsap.set(shape.current, rectOf(panel.current));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return createPortal(
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="project-dialog"
      onCancel={(e) => {
        e.preventDefault();
        close(false);
      }}
      onKeyDown={(e) => {
        // Keep Tab inside the panel (a modal dialog would otherwise let focus reach the browser chrome).
        if (e.key !== "Tab") return;
        const items = Array.from(panel.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
        if (!items.length) return;
        // Step through the panel's own focusables (WebKit's default Tab skips links and would leave the panel).
        e.preventDefault();
        const i = items.indexOf(document.activeElement as HTMLElement);
        const next = i === -1 ? (e.shiftKey ? items.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + items.length) % items.length;
        items[next].focus();
      }}
    >
      <div className="project-scrim" onClick={() => close(true)} aria-hidden />
      <div ref={shape} aria-hidden className="glass project-shape" />
      <div
        ref={panel}
        data-lenis-prevent
        className="project-panel no-scrollbar overflow-y-auto overscroll-contain"
      >
        <button
          type="button"
          // detail 0: Enter/Space on the button, not a click.
          onClick={(e) => close(e.detail > 0)}
          data-reveal
          className="btn btn-ghost glass absolute top-3 right-3 z-10 size-11 p-0 md:top-5 md:right-5"
          aria-label="Close project details"
        >
          <CloseIcon />
        </button>
        <div className="flex min-h-full flex-col gap-6 p-4 md:gap-8 md:p-7">
          <div data-reveal className="relative aspect-[16/10] flex-none overflow-hidden rounded-[18px] border border-line bg-ink md:aspect-auto md:min-h-[300px] md:flex-1">
            <ProjectPreview project={p} sizes="(max-width: 768px) 92vw, 1040px" priority={false} />
          </div>
          <div className="grid gap-6 md:grid-cols-[1.4fr_1fr] md:gap-10">
            <div>
              <div data-reveal className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <h3 id={titleId} className="font-display text-[26px] leading-tight font-bold tracking-tight md:text-[32px]">
                  {p.name}
                </h3>
                <span className="chip text-[12px] text-mist">{p.status}</span>
              </div>
              <p data-reveal className="mt-1 text-mist">
                {p.kind}
              </p>
              <p data-reveal className="mt-4 text-[17px] leading-relaxed text-chalk">
                {p.description}
              </p>
              {p.role && (
                <div data-reveal className="mt-5">
                  <h4 className="text-sm text-mist">My role</h4>
                  <p className="mt-1 text-chalk">{p.role}</p>
                </div>
              )}
              {p.results && p.results.length > 0 && (
                <div data-reveal className="mt-5">
                  <h4 className="text-sm text-mist">Results</h4>
                  <ul className="mt-1 flex list-disc flex-col gap-1 pl-5 text-chalk marker:text-mist">
                    {p.results.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="flex flex-col">
              <div data-reveal>
                <h4 className="text-sm text-mist">Stack</h4>
                <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Stack">
                  {p.stack.map((s) => (
                    <li key={s} className="chip text-[13px] text-mist">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              {(p.live || showCode) && (
                <div data-reveal className="mt-6 flex flex-wrap gap-2">
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-run">
                      <ExternalIcon width={16} height={16} /> Open live site
                    </a>
                  )}
                  {showCode && (
                    <a href={p.code} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                      <GitHubIcon width={16} height={16} /> Code
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
