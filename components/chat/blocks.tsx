"use client";

import Image from "next/image";
import type { ChatBlock } from "@/content/chat";
import { chips } from "@/content/chat";
import { profile, projects, skills } from "@/content/profile";
import { DownloadIcon, ExternalIcon, GitHubIcon, LinkedInIcon, MailIcon } from "@/components/chrome/icons";
import { ProjectPreview } from "@/components/sections/ProjectPreview";

export function ChatBlockView({ block, onChip }: { block: ChatBlock; onChip: (prompt: string) => void }) {
  switch (block.type) {
    case "projects":
      return <ProjectsCarousel first={block.first} />;
    case "experience":
      return <ExperienceList only={block.only} />;
    case "skills":
      return <SkillsGrid />;
    case "contact":
      return <ContactCard />;
    case "certifications":
      return <CertificationsList />;
    case "resume":
      return <ResumeCard />;
    case "link":
      return (
        <a
          href={block.href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-3 rounded-[16px] border border-line bg-ink/60 p-3 hover:border-mist"
        >
          <span>
            <span className="block font-semibold">{block.label}</span>
            <span className="block text-sm text-mist">{block.note}</span>
          </span>
          <ExternalIcon />
        </a>
      );
    case "chips":
      return (
        <div className="flex flex-wrap gap-2">
          {chips.map((c) => (
            <button key={c.label} type="button" className="chip min-h-11 hover:border-mist" onClick={() => onChip(c.prompt)}>
              {c.label}
            </button>
          ))}
        </div>
      );
  }
}

function ProjectsCarousel({ first }: { first?: string }) {
  const list = first ? [...projects].sort((a, b) => (a.slug === first ? -1 : b.slug === first ? 1 : 0)) : projects;
  return (
    <div data-block="projects" className="no-scrollbar relative -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1" data-lenis-prevent>
      {list.map((p) => (
        <article key={p.slug} className="relative w-56 flex-none snap-start overflow-hidden rounded-[16px] border border-line bg-ink/60">
          <div className="relative aspect-[16/10] overflow-hidden border-b border-line">
            <ProjectPreview project={p} sizes="224px" />
          </div>
          <div className="p-3">
            <h4 className="text-sm font-semibold">{p.name}</h4>
            <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-mist">{p.description}</p>
            <div className="mt-2 flex gap-3 text-[13px]">
              {p.live && (
                <a className="underline decoration-line underline-offset-4 hover:decoration-run" href={p.live} target="_blank" rel="noopener noreferrer">
                  Live<span className="sr-only">: {p.name}</span>
                </a>
              )}
              {p.isPublic && p.code && (
                <a className="underline decoration-line underline-offset-4 hover:decoration-run" href={p.code} target="_blank" rel="noopener noreferrer">
                  Code<span className="sr-only">: {p.name}</span>
                </a>
              )}
              {!p.live && !(p.isPublic && p.code) && <span className="text-mist">{p.status}</span>}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function ExperienceList({ only }: { only?: string }) {
  const list = only ? profile.experience.filter((e) => e.id === only) : profile.experience;
  return (
    <ol data-block="experience" className="flex flex-col gap-2">
      {list.map((e) => (
        <li key={e.id} className="rounded-[16px] border border-line bg-ink/60 p-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-semibold">{e.company}</span>
            <span className="font-display text-[12px] text-mist">{e.period}</span>
          </div>
          <p className="text-sm text-mist">{e.role}</p>
          {only && (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">
              {e.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}

function SkillsGrid() {
  const groups = skills.slice(0, 6);
  return (
    <div data-block="skills" className="grid gap-2 sm:grid-cols-2">
      {groups.map((g) => (
        <div key={g.group} className="rounded-[16px] border border-line bg-ink/60 p-3">
          <p className="text-sm font-semibold">{g.group}</p>
          <p className="mt-1 text-[13px] leading-snug text-mist">{g.tools.slice(0, 4).join(", ")}</p>
        </div>
      ))}
    </div>
  );
}

function ContactCard() {
  return (
    <div data-block="contact" className="flex flex-wrap gap-2">
      <a href={`mailto:${profile.email}`} className="btn btn-run">
        <MailIcon /> Email me
      </a>
      <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
        <LinkedInIcon /> LinkedIn
      </a>
      <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
        <GitHubIcon /> GitHub
      </a>
      {profile.cv && (
        <a href={profile.cv} download className="btn btn-ghost">
          <DownloadIcon /> Download CV
        </a>
      )}
    </div>
  );
}

function CertificationsList() {
  return (
    <ul data-block="certifications" className="flex flex-col gap-2">
      {profile.certifications.map((c) => (
        <li key={c.name} className="flex items-baseline justify-between gap-3 rounded-[16px] border border-line bg-ink/60 p-3 text-sm">
          <span>{c.name}</span>
          <span className="flex-none font-display text-[12px] text-mist">{c.date}</span>
        </li>
      ))}
      <li className="flex items-baseline justify-between gap-3 rounded-[16px] border border-line bg-ink/60 p-3 text-sm">
        <span>
          {profile.education.degree}, {profile.education.school}
        </span>
        <span className="flex-none font-display text-[12px] text-mist">{profile.education.years}</span>
      </li>
    </ul>
  );
}

function ResumeCard() {
  if (!profile.cv) return null;
  return (
    <a
      data-block="resume"
      href={profile.cv}
      download
      className="flex items-center gap-3 rounded-[16px] border border-line bg-ink/60 p-3 hover:border-mist"
    >
      {profile.avatar && <Image src={profile.avatar} alt="" width={36} height={36} className="rounded-full" />}
      <span className="flex-1">
        <span className="block font-semibold">Ahmad Hteit · CV</span>
        <span className="block text-sm text-mist">PDF</span>
      </span>
      <DownloadIcon />
    </a>
  );
}
