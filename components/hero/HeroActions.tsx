"use client";

import { profile } from "@/content/profile";
import { scrollToId } from "@/lib/scroll";

export function HeroActions() {
  return (
    <div className="hero-actions flex flex-wrap gap-3">
      <a
        href="#journey"
        className="btn btn-run run-accent"
        onClick={(e) => {
          e.preventDefault();
          scrollToId("journey", { focus: true });
        }}
      >
        See how I test
      </a>
      {profile.cv && (
        <a href={profile.cv} download className="btn btn-ghost">
          Download CV
        </a>
      )}
    </div>
  );
}
