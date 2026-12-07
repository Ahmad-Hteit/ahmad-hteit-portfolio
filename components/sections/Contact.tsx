"use client";

import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { profile, sections } from "@/content/profile";
import { gsap, motionOk, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useFxReady } from "@/lib/fx-ready";
import { ChatIcon, CopyIcon, DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon } from "@/components/chrome/icons";

/**
 * The run finishes green: entering Contact turns the rail's last tick green, reveals "7 specs passed",
 * and switches the amber accents to green for one beat (skipped under reduced motion).
 */
export function Contact() {
  const root = useRef<HTMLElement>(null);
  const [toast, setToast] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fx = useFxReady();

  useGSAP(
    () => {
      if (!fx) return;
      const summary = root.current!.querySelector<HTMLElement>("[data-summary]")!;
      const mm = gsap.matchMedia();
      mm.add(motionOk, () => {
        gsap.set(summary, { opacity: 0, y: 10 });
        ScrollTrigger.create({
          trigger: root.current,
          start: "top 60%",
          once: true,
          onEnter: () => {
            gsap.to(summary, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out" });
            const html = document.documentElement;
            html.dataset.run = "green";
            setTimeout(() => delete html.dataset.run, 1100);
          },
        });
        gsap.from("[data-contact-reveal]", {
          opacity: 0,
          y: 28,
          duration: 0.8,
          ease: "expo.out",
          stagger: 0.06,
          scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
        });
      });
    },
    { scope: root, dependencies: [fx], revertOnUpdate: true },
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      // Clipboard can be blocked (permissions, insecure context); fall back to a hidden textarea.
      const ta = document.createElement("textarea");
      ta.value = profile.email;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setToast(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(false), 2200);
  };

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className="pt-24 pb-24 md:pt-32 md:pb-32">
      <div className="page @container">
        <p data-contact-reveal className="spec-label">
          contact.spec.ts
        </p>
        <h2 data-contact-reveal id="contact-title" className="mt-3 max-w-[16ch] font-display text-[clamp(36px,5.8cqi,64px)] leading-[1.02] font-bold tracking-tight">
          Need something tested, or built?
        </h2>
        <p data-contact-reveal className="prose-measure mt-6 text-lg text-mist">
          Email is the fastest way to reach me.
        </p>

        <div data-contact-reveal className="mt-10 flex flex-wrap gap-3">
          <a href={`mailto:${profile.email}`} className="btn btn-run run-accent">
            <MailIcon /> Email me
          </a>
          <button type="button" onClick={copy} className="btn btn-ghost">
            <CopyIcon /> Copy email
          </button>
          <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            <LinkedInIcon /> LinkedIn
          </a>
          <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            <GitHubIcon /> GitHub
          </a>
          <button type="button" onClick={() => window.dispatchEvent(new Event("chat:focus"))} className="btn btn-ghost">
            <ChatIcon /> Ask the assistant
          </button>
          {profile.cv && (
            <a href={profile.cv} download className="btn btn-ghost">
              <DownloadIcon /> Download CV
            </a>
          )}
        </div>

        <p data-summary className="mt-14 flex items-center gap-3 font-display text-sm text-pass">
          <span aria-hidden>✓</span> {sections.length} specs passed
        </p>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center" role="status" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <m.p
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-full border border-line bg-panel px-4 py-2.5 text-sm text-chalk"
            >
              <span className="mr-2 text-pass" aria-hidden>
                ✓
              </span>
              Email copied
            </m.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
