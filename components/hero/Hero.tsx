import { profile } from "@/content/profile";
import { ChatCard } from "@/components/chat/ChatCard";
import { ExternalIcon, GitHubIcon, LinkedInIcon, MailIcon } from "@/components/chrome/icons";
import { HeroName } from "./HeroName";
import { LocalTime } from "./LocalTime";
import { HeroActions } from "./HeroActions";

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
      {/* Mobile order: name + role, then the chat, then the lede. Desktop: 6/6 split, chat beside the name. */}
      <div className="page grid-12 gap-y-8 lg:gap-y-10">
        <div className="order-1 col-span-12 flex flex-col lg:col-span-6 lg:row-start-1">
          <p className="flex items-center gap-3 text-sm text-mist">
            <span className="pulse-dot run-accent" aria-hidden />
            {profile.now.text}
          </p>

          <div className="mt-6 md:mt-8">
            <HeroName />
          </div>

          <p className="mt-8 text-lg text-chalk">{profile.role}, {profile.location.city}.</p>
        </div>

        {/* Mobile: the wrapper dissolves (display: contents) so the chat sits under the name and "Currently
            building" comes after the CTAs. Desktop: one right-hand column, the link right under the card. */}
        <div className="contents lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-4 lg:pt-2">
          <div className="order-2 col-span-12">
            <ChatCard aiEnabled={aiEnabled} />
          </div>
          <a
            href={profile.building.href}
            target="_blank"
            rel="noopener noreferrer"
            className="glass group order-4 col-span-12 flex items-center justify-between gap-4 rounded-[16px] px-4 py-3"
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

        <div className="order-3 col-span-12 flex flex-col lg:col-span-6 lg:row-start-2">
          <p className="max-w-[46ch] text-lg text-mist">
            <Lede text={profile.lede} />
          </p>

          <HeroActions />
        </div>

        <div className="order-5 col-span-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-mist">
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
