import { profile } from "@/content/profile";
import { LocalTime } from "@/components/hero/LocalTime";
import { PhotoFeature } from "./PhotoFeature";
import { ProofTile } from "./ProofTile";
import { Reveal } from "./Reveal";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="pt-32 md:pt-44">
      <div className="page @container">
        <Reveal>
          <p className="spec-label">about.spec.ts</p>
          <h2 id="about-title" className="section-title mt-2">
            About me
          </h2>
          <p className="prose-measure mt-4 text-lg text-mist">{profile.summary}</p>
        </Reveal>

        {/* lg: a tall portrait (2 of 6 columns, 3 rows) beside four tiles. md: 2×2 photo. Mobile: stacked. */}
        <Reveal className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-4 lg:grid-cols-6 lg:grid-rows-[repeat(3,minmax(200px,auto))]" stagger>
          <PhotoFeature className="aspect-[4/5] md:col-span-2 md:row-span-2 md:aspect-auto md:min-h-[420px] lg:row-span-3" />

          {/* How I work */}
          <div className="glass flex flex-col justify-between rounded-[16px] p-6 md:col-span-2 lg:col-span-4">
            <h3 className="text-sm text-mist">How I work</h3>
            <ol className="mt-4 flex flex-col gap-3">
              {profile.principles.map((p, i) => (
                <li key={p} className="flex gap-4 text-lg leading-snug text-chalk">
                  <span className="font-display text-sm leading-7 text-mist">0{i + 1}</span>
                  {p}
                </li>
              ))}
            </ol>
          </div>

          {/* The proof */}
          <ProofTile />

          {/* Location */}
          <div className="glass flex flex-col justify-between rounded-[16px] p-6 lg:col-span-2">
            <h3 className="text-sm text-mist">Location</h3>
            <div>
              <p className="font-display text-xl font-semibold">
                {profile.location.city}, {profile.location.country}
              </p>
              <p className="mt-1 font-display text-sm text-mist">{profile.location.coords}</p>
              <p className="mt-3 text-sm text-mist">
                Local time <LocalTime className="text-chalk" />
              </p>
              <p className="text-sm text-mist">{profile.availability}</p>
            </div>
          </div>

          {/* Certifications */}
          <div className="glass rounded-[16px] p-6 md:col-span-2">
            <h3 className="text-sm text-mist">Certifications</h3>
            <ul className="mt-4 divide-y divide-line">
              {profile.certifications.map((c) => (
                <li key={c.name} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span className="text-chalk">{c.name}</span>
                  <span className="flex-none font-display text-sm text-mist">{c.date}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Education */}
          <div className="glass flex flex-col justify-between rounded-[16px] p-6 md:col-span-2">
            <h3 className="text-sm text-mist">Education</h3>
            <div className="mt-4">
              <p className="font-display text-xl font-semibold">{profile.education.degree}</p>
              <p className="mt-1 text-mist">
                {profile.education.school}, {profile.education.place}
              </p>
              <p className="mt-3 font-display text-sm text-mist">{profile.education.years}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
