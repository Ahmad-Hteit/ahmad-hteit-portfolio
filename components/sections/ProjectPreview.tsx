import Image from "next/image";
import type { Project } from "@/content/profile";

/**
 * A project's preview: its real screenshot when one exists, otherwise a stylized abstract UI
 * (panel blocks with the product name). Never a third-party screenshot.
 */
export function ProjectPreview({ project, sizes, priority = false }: { project: Project; sizes: string; priority?: boolean }) {
  if (project.image) {
    return (
      <Image
        src={project.image}
        alt={`${project.name} screenshot`}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover object-left-top"
      />
    );
  }
  return <StylizedPreview name={project.name} kind={project.kind} />;
}

/**
 * Abstract previews for projects without a public screen. Shapes only (no invented numbers): a test report for
 * test automation, a load chart for performance, chat bubbles for AI apps.
 */
export function StylizedPreview({ name, kind }: { name: string; kind: string }) {
  const k = kind.toLowerCase();
  const variant = k.includes("test") ? "report" : k.includes("perf") ? "load" : "chat";
  return (
    <div className="absolute inset-0 flex flex-col bg-ink p-[5%] [container-type:inline-size]" role="img" aria-label={`${name}: illustration`}>
      <div className="flex items-center gap-2 border-b border-line pb-[3%]">
        <span className="size-2 rounded-full bg-[#3a4352]" />
        <span className="size-2 rounded-full bg-[#3a4352]" />
        <span className="size-2 rounded-full bg-[#3a4352]" />
        <span className="ml-2 truncate font-display text-[clamp(9px,2.6cqw,13px)] text-mist">{name}</span>
      </div>
      {variant === "report" && (
        <ul className="mt-[5%] flex flex-col gap-[4.5%] font-display text-[clamp(8px,2.3cqw,12px)]">
          {["login.spec.ts", "checkout.spec.ts", "search.spec.ts", "profile.spec.ts", "api.spec.ts"].map((f, i) => (
            <li key={f} className="flex items-center gap-[3%]">
              <span className="text-pass">✓</span>
              <span className="text-chalk/80">{f}</span>
              <span className="ml-auto h-[3px] rounded-full bg-line" style={{ width: `${18 + ((i * 37) % 40)}%` }} />
            </li>
          ))}
        </ul>
      )}
      {variant === "load" && (
        <svg viewBox="0 0 200 90" className="mt-[6%] w-full flex-1" preserveAspectRatio="none" aria-hidden>
          <line x1="0" x2="200" y1="30" y2="30" stroke="#8A94A6" strokeDasharray="3 4" strokeWidth="0.8" />
          <path d="M0 86 L30 70 L60 70 L90 34 L140 34 L170 86 L200 86" fill="none" stroke="#3a4352" strokeWidth="1.6" />
          <path d="M0 74 C20 72 35 66 55 67 S85 58 100 56 S130 50 150 53 S175 66 200 72" fill="none" stroke="#ECEFF4" strokeWidth="1.2" />
        </svg>
      )}
      {variant === "chat" && (
        <div className="mt-[6%] flex flex-1 flex-col gap-[5%]">
          <span className="ml-auto h-[14%] w-[46%] rounded-[10px] bg-line" />
          <span className="h-[24%] w-[72%] rounded-[10px] border border-line" />
          <span className="ml-auto h-[14%] w-[38%] rounded-[10px] bg-line" />
          <span className="h-[18%] w-[60%] rounded-[10px] border border-line" />
        </div>
      )}
      <span className="mt-auto pt-[3%] font-display text-[clamp(8px,2.2cqw,11px)] text-mist">{kind}</span>
    </div>
  );
}
