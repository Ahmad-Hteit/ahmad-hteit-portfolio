"use client";

import { useRef } from "react";
import { navLinks, profile } from "@/content/profile";
import { scrollToId } from "@/lib/scroll";
import { CloseIcon } from "./icons";

/**
 * Full-screen menu built on a modal <dialog>: the browser traps focus (everything else becomes inert)
 * and Esc closes it.
 */
export function MobileMenu({ active }: { active: string }) {
  const ref = useRef<HTMLDialogElement>(null);

  const open = () => ref.current?.showModal();
  const close = () => ref.current?.close();

  const onNav = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const id = e.currentTarget.hash.slice(1);
    ref.current?.close();
    // Wait a frame so the dialog's inertness is gone before moving focus.
    requestAnimationFrame(() => scrollToId(id, { focus: true }));
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="btn btn-ghost glass glass-live lg:hidden"
        aria-haspopup="dialog"
        aria-controls="mobile-menu"
      >
        Menu
      </button>
      <dialog
        id="mobile-menu"
        ref={ref}
        aria-label="Menu"
        className="mobile-menu m-0 h-dvh max-h-none w-screen max-w-none overscroll-contain bg-ink p-0 text-chalk backdrop:bg-ink"
      >
        <div className="page flex h-full flex-col pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between">
            <span className="grid size-11 place-items-center font-display text-sm font-bold" aria-hidden>
              AH
            </span>
            <button type="button" onClick={close} className="btn btn-ghost" aria-label="Close menu">
              <CloseIcon />
              Close
            </button>
          </div>
          <ul className="mt-12 flex flex-col gap-2">
            {navLinks.map((l, i) => (
              <li key={l.id} style={{ "--i": i } as React.CSSProperties} className="menu-item">
                <a
                  href={`#${l.id}`}
                  onClick={onNav}
                  aria-current={active === l.id ? "true" : undefined}
                  className="flex min-h-14 items-center font-display text-[clamp(32px,9vw,48px)] font-semibold tracking-tight aria-[current=true]:text-run"
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li className="menu-item" style={{ "--i": navLinks.length } as React.CSSProperties}>
              <a
                href="#skills"
                onClick={onNav}
                className="flex min-h-14 items-center font-display text-[clamp(32px,9vw,48px)] font-semibold tracking-tight"
              >
                Skills
              </a>
            </li>
          </ul>
          <div className="mt-auto flex flex-wrap gap-3">
            <a href="#contact" onClick={onNav} className="btn btn-run">
              Let&apos;s talk
            </a>
            {profile.cv && (
              <a href={profile.cv} download className="btn btn-ghost">
                Download CV
              </a>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
