"use client";

import { m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { navLinks, profile } from "@/content/profile";
import { useActiveSection } from "@/lib/active-section";
import { scrollToId } from "@/lib/scroll";
import { MobileMenu } from "./MobileMenu";

export function Nav() {
  const { active } = useActiveSection();
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - last.current;
      if (Math.abs(delta) > 6) {
        setHidden(delta > 0 && y > 120);
        last.current = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id, { focus: true });
  };

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 pt-3 transition-transform duration-500 ease-[var(--ease-expo)] md:pt-4"
      style={{ transform: hidden ? "translate3d(0,-120%,0)" : "translate3d(0,0,0)" }}
      onFocusCapture={() => setHidden(false)}
    >
      <nav aria-label="Main" className="page flex items-center justify-between gap-4">
        <a
          href="#top"
          onClick={go("top")}
          className="glass glass-live grid size-11 place-items-center rounded-full font-display text-sm font-bold tracking-tight"
        >
          AH<span className="sr-only">: Ahmad Hteit, back to top</span>
        </a>

        <ul className="glass glass-live hidden items-center gap-1 rounded-full p-1 lg:flex">
          {navLinks.map((l) => {
            const isActive = active === l.id;
            return (
              <li key={l.id} className="relative">
                {isActive && (
                  <m.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-line"
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    aria-hidden
                  />
                )}
                <a
                  href={`#${l.id}`}
                  onClick={go(l.id)}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative flex min-h-11 items-center rounded-full px-4 text-sm transition-colors ${
                    isActive ? "text-chalk" : "text-mist hover:text-chalk"
                  }`}
                >
                  {l.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          {profile.cv && (
            <a href={profile.cv} download className="btn btn-ghost glass glass-live">
              Download CV
            </a>
          )}
          <a href="#contact" onClick={go("contact")} className="btn btn-run">
            Let&apos;s talk
          </a>
        </div>

        <MobileMenu active={active} />
      </nav>
    </header>
  );
}
