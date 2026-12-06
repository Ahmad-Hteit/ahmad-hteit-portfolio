import { Boot } from "@/components/boot/Boot";
import { Nav } from "@/components/chrome/Nav";
import { ScrollProgress } from "@/components/chrome/ScrollProgress";
import { SectionRail } from "@/components/chrome/SectionRail";
import { Hero } from "@/components/hero/Hero";
import { Journey } from "@/components/journey/Journey";
import { ClientEffects } from "@/components/providers/ClientEffects";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { PersonJsonLd } from "@/components/PersonJsonLd";

export default function Home() {
  // AI chat turns on only when the server has a key. The value never reaches the client.
  const aiEnabled = Boolean(process.env.ANTHROPIC_API_KEY);

  return (
    <MotionProvider>
      <a
        href="#main"
        className="sr-only-focusable fixed top-3 left-3 z-[110] rounded-full bg-run px-4 py-3 text-sm font-semibold text-ink"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <Nav />
      <SectionRail />
      <main id="main" tabIndex={-1} className="relative z-[1] outline-none">
        <Hero aiEnabled={aiEnabled} />
        <Journey />
      </main>
      <Boot />
      <ClientEffects />
      <PersonJsonLd />
    </MotionProvider>
  );
}
