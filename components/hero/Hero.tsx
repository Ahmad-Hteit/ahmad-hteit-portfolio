import { profile } from "@/content/profile";
import { ChatCard } from "@/components/chat/ChatCard";
import { ExternalIcon, GitHubIcon, LinkedInIcon, MailIcon } from "@/components/chrome/icons";
import { HeroName } from "./HeroName";
import { LocalTime } from "./LocalTime";
import { HeroActions } from "./HeroActions";
import { HeroBackdrop } from "./HeroBackdrop";

const keywords = ["Playwright", "Appium", "k6", "TwoWayTech"];

function Lede({ text }: { text: string }) {
  const parts = text.split(new RegExp(`(${keywords.join("|")})`, "g"));
  return (
    <>
      {parts.map((p, i) =>
        keywords.includes(p) ? (
          <span key={i} className="text-chalk">
            {p}
          </span>
        ) : (
          p
        ),
      )}
    </>
  );
}

export function Hero({ aiEnabled }: { aiEnabled: boolean }) {
  return (
    <section id="hero" aria-labelledby="hero-title" className="relative pt-24 pb-14 md:pt-32 lg:min-h-[100svh] lg:pb-16">
      <HeroBackdrop />
      <div className="page grid-12 gap-y-10 lg:gap-y-12">
        <div className="col-span-12 flex flex-col lg:col-span-7">
          <p className="flex items-center gap-3 text-sm text-mist">
            <span className="pulse-dot run-accent" aria-hidden />
            {profile.now.text}
          </p>

          <div className="mt-6 md:mt-8">
            <HeroName />
          </div>

          <p className="mt-8 text-lg text-chalk">{profile.role}, {profile.location.city}.</p>
          <p className="mt-3 max-w-[46ch] text-lg text-mist">
            <Lede text={profile.lede} />
          </p>

          <HeroActions />
        </div>

        <div className="col-span-12 flex flex-col gap-4 lg:col-span-5 lg:pt-2">
          <ChatCard aiEnabled={aiEnabled} />
          <a
            href={profile.building.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 rounded-[16px] border border-line bg-panel/70 px-4 py-3 transition-colors hover:border-mist"
          >
            <span>
              <span className="block text-sm text-mist">Currently building</span>
              <span className="block font-display text-[15px] font-semibold">{profile.building.name}</span>
            </span>
            <span
              aria-hidden
              className="grid size-10 place-items-center rounded-[12px] border border-line text-mist transition-[color,transform] duration-500 ease-[var(--ease-expo)] group-hover:-translate-y-0.5 group-hover:text-chalk"
            >
              <ExternalIcon width={18} height={18} />
            </span>
          </a>
        </div>

        <div className="col-span-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-mist">
          <p className="flex flex-wrap items-center gap-x-2">
            <span>{profile.location.city}</span>
            <LocalTime className="text-chalk" />
            <span aria-hidden>·</span>
            <span>{profile.availability}</span>
          </p>
          <ul className="flex items-center gap-1" aria-label="Profiles">
            <li>
              <a href={profile.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="grid size-11 place-items-center rounded-full text-mist transition-colors hover:text-chalk">
                <GitHubIcon />
              </a>
            </li>
            <li>
              <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="grid size-11 place-items-center rounded-full text-mist transition-colors hover:text-chalk">
                <LinkedInIcon />
              </a>
            </li>
            <li>
              <a href={`mailto:${profile.email}`} aria-label="Email" className="grid size-11 place-items-center rounded-full text-mist transition-colors hover:text-chalk">
                <MailIcon />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
