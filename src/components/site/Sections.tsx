import { experience, lenses, profile, research, skills, skillsNote, type LensId } from "@/data/content";
import { Chip, SectionLabel } from "./Primitives";
import { ProjectRow, byId } from "./Work";
import { useEmail } from "./hooks";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-title" className="container-site py-16 md:py-20">
      <SectionLabel n="02" title="Experience" />
      <div className="grid grid-cols-12 gap-x-6 gap-y-6">
        <div className="col-span-12 md:col-span-4">
          <h2 id="exp-title" className="font-serif text-h3">{experience.role}</h2>
          <p className="mt-1">{experience.company}</p>
          <p className="mt-1 font-mono text-label text-muted-foreground">{experience.dates}</p>
        </div>
        <ul className="col-span-12 space-y-4 md:col-span-8">
          {experience.bullets.map((b) => (
            <li key={b} className="grid max-w-[68ch] grid-cols-[1.5rem_1fr] border-b border-border pb-4">
              <span aria-hidden className="font-mono text-muted-foreground">–</span>{b}
            </li>
          ))}
        </ul>
        <div className="col-span-12 grid grid-cols-12 gap-x-6 border-t border-border pt-6">
          <p className="col-span-12 label-mono text-muted-foreground md:col-span-4">Education</p>
          <p className="col-span-12 mt-1 md:col-span-8 md:mt-0">{experience.education}</p>
        </div>
      </div>
    </section>
  );
}

export function Research({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <section id="research" aria-labelledby="res-title" className="container-site py-16 md:py-20">
      <SectionLabel n="03" title="Research" />
      <h2 id="res-title" className="mb-8 max-w-[24ch] font-serif text-[2rem] leading-[1.1] md:text-h2">{research.intro}</h2>
      <ul className="border-t border-border">
        {research.ids.map((id) => {
          const p = byId(id);
          return <ProjectRow key={id} p={p} onOpen={onOpen} note={`${p.researchNote} — ${p.subtitle}`} />;
        })}
      </ul>
    </section>
  );
}

export function Stack({ lens }: { lens: LensId }) {
  const hi = lenses.find((l) => l.id === lens)!.skillGroups;
  return (
    <section id="stack" aria-labelledby="stack-title" className="container-site py-16 md:py-20">
      <SectionLabel n="04" title="Stack" />
      <h2 id="stack-title" className="sr-only">Stack</h2>
      <dl className="border-t border-border">
        {skills.map((g) => {
          const dim = !hi.includes(g.group);
          return (
            <div key={g.group} className={`grid grid-cols-12 gap-x-6 gap-y-3 border-b border-border py-5 transition-opacity duration-200 ${dim ? "opacity-45" : ""}`}>
              <dt className="col-span-12 label-mono md:col-span-3">{g.group}{!dim && <span className="sr-only"> (highlighted)</span>}</dt>
              <dd className="col-span-12 flex flex-wrap gap-1.5 md:col-span-9">
                {g.items.map((s) => <Chip key={s}>{s}</Chip>)}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-6 max-w-[68ch] text-muted-foreground">{skillsNote}</p>
    </section>
  );
}

export function Footer() {
  const email = useEmail();
  return (
    <footer className="border-t border-border">
      <div className="container-site flex flex-wrap items-center justify-between gap-4 py-8 font-mono text-label text-muted-foreground">
        <span>© 2026 {profile.name}</span>
        <span className="flex gap-6">
          <a className="link-ink" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className="link-ink" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="link-ink" href={email ? `mailto:${email}` : "#contact"}>Email</a>
        </span>
      </div>
    </footer>
  );
}
