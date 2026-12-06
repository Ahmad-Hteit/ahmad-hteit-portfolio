import { Boot } from "@/components/boot/Boot";
import { Nav } from "@/components/chrome/Nav";
import { ScrollProgress } from "@/components/chrome/ScrollProgress";
import { SectionRail } from "@/components/chrome/SectionRail";
import { Hero } from "@/components/hero/Hero";
import { Journey } from "@/components/journey/Journey";
import { PersonJsonLd } from "@/components/PersonJsonLd";
import { ClientEffects } from "@/components/providers/ClientEffects";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Footer } from "@/components/sections/Footer";
import { Marquee } from "@/components/sections/Marquee";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";

export default function Home() {
  // AI chat turns on only when the server has a key. The value never reaches the client.
  // CHAT_AI=off forces the scripted engine (the test suite uses it so tests never call a paid API).
  const aiEnabled = Boolean(process.env.ANTHROPIC_API_KEY) && process.env.CHAT_AI !== "off";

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
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Marquee />
        <Contact />
      </main>
      <Footer />
      <Boot />
      <ClientEffects />
      <PersonJsonLd />
    </MotionProvider>
  );
}
