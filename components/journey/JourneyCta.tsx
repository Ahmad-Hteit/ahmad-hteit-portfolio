"use client";

import { scrollToId } from "@/lib/scroll";

export function JourneyCta() {
  return (
    <a
      href="#projects"
      className="btn btn-ghost mt-5"
      onClick={(e) => {
        e.preventDefault();
        scrollToId("projects", { focus: true });
      }}
    >
      See the projects
    </a>
  );
}
