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
        className="object-cover object-top"
      />
    );
  }
  return <StylizedPreview name={project.name} kind={project.kind} />;
}

export function StylizedPreview({ name, kind }: { name: string; kind: string }) {
  return (
    <div className="absolute inset-0 bg-panel [container-type:inline-size]" role="img" aria-label={`${name}: stylized preview`}>
      <div className="flex h-full">
      <div className="flex w-[22%] flex-col gap-[6%] border-r border-line p-[3%]">
        <span className="block h-[6%] w-3/4 rounded-sm bg-line" />
        <span className="block h-[4%] w-full rounded-sm bg-line/70" />
        <span className="block h-[4%] w-5/6 rounded-sm bg-line/70" />
        <span className="block h-[4%] w-2/3 rounded-sm bg-line/70" />
      </div>
      <div className="flex flex-1 flex-col gap-[5%] p-[4%]">
        <span className="font-display text-[clamp(10px,1.6cqw,15px)] leading-tight font-semibold text-chalk">{name}</span>
        <span className="font-display text-[clamp(8px,1.1cqw,11px)] text-mist">{kind}</span>
        <div className="grid flex-1 grid-cols-3 gap-[4%]">
          <span className="rounded-md border border-line" />
          <span className="rounded-md border border-line" />
          <span className="rounded-md border border-line bg-run/10" />
          <span className="col-span-3 rounded-md border border-line" />
        </div>
      </div>
      </div>
    </div>
  );
}
