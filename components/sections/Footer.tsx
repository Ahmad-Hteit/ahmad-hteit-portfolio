import { profile, site } from "@/content/profile";

export function Footer() {
  return (
    <footer className="pt-10 pb-12 text-sm text-mist">
      <div className="page flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1.5">
          <p className="text-chalk">© 2026 {profile.name}</p>
          <p>Built with Next.js, GSAP and a lot of Playwright.</p>
          <p>This site is tested by its own Playwright suite.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <a href={site.ciRuns} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center" aria-label="Latest CI run on GitHub Actions">
            {/* eslint-disable-next-line @next/next/no-img-element -- external, auto-updating status badge */}
            <img src={site.ciBadge} alt="CI status" width={108} height={20} loading="lazy" decoding="async" className="h-5 w-auto" />
          </a>
          <a href={profile.links.source} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline decoration-line underline-offset-4 hover:text-chalk hover:decoration-run">
            Source on GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
