import { marqueeTools } from "@/content/profile";

/** Decorative tool-name marquee between Skills and Contact (the tools are listed in Skills). Pauses on hover; static under reduced motion. */
export function Marquee() {
  const row = () => (
    <ul className="flex flex-none items-center gap-10 pr-10">
      {marqueeTools.map((t) => (
        <li key={t} className="flex items-center gap-10 font-display text-[clamp(28px,4vw,48px)] font-semibold tracking-tight whitespace-nowrap text-[#2a3342]">
          {t}
          <span aria-hidden className="text-[0.5em] text-mist/40">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee mt-32 overflow-hidden py-6 md:mt-44" aria-hidden>
      <div className="marquee-track flex w-max">
        {row()}
        {row()}
      </div>
    </div>
  );
}
