import { useMemo, useRef, useState } from "react";
import { AnimatePresence, m as motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { filters, lenses, projects, type LensId, type Project } from "@/data/content";
import { ArchDiagram, Chip, ProjectLinks, SectionLabel } from "./Primitives";
import { useFocusTrap } from "./hooks";
import { ScrollStory } from "./ScrollStory";
import { Gallery, Thumb } from "./Gallery";

export const byId = (id: string) => projects.find((p) => p.id === id)!;

/** The featured screenshot rises and flattens as it scrolls into view. */
function ScrollRise({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.3"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const rotateX = useTransform(p, [0, 1], [24, 0]);
  const scale = useTransform(p, [0, 1], [0.88, 1]);
  const y = useTransform(p, [0, 1], [80, 0]);
  return (
    <div ref={ref} style={{ perspective: 1600 }}>
      <motion.div style={reduce ? undefined : { rotateX, scale, y, transformOrigin: "50% 100%" }}>{children}</motion.div>
    </div>
  );
}

export function Work({ lens, onOpen }: { lens: LensId; onOpen: (id: string) => void }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const ordered = useMemo(() => lenses.find((l) => l.id === lens)!.order.map(byId), [lens]);
  const featured = ordered[0]!;
  const rest = ordered.slice(1).filter((p) => !p.categories.includes("Research")); // research lives in its own section
  const list = rest.filter((p) => filter === "All" || p.categories.includes(filter));

  return (
    <section id="work" aria-labelledby="work-title" className="container-site py-16 md:py-24">
      <SectionLabel n="01" title="Selected work" />
      <h2 id="work-title" className="max-w-[20ch] font-serif text-[2.2rem] leading-[1.05] md:text-[3.2rem]">Things I've built and shipped.</h2>

      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={featured.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-10"
        >
          <div className="grid gap-x-10 gap-y-6 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="text-[14px] font-medium text-signal-ink">Featured project</p>
              <h3 className="mt-2 font-serif text-[2.4rem] leading-[1.05] md:text-[3rem]">{featured.title}</h3>
              <p className="mt-3 max-w-[56ch] text-[1.1rem] leading-[1.6] text-muted-foreground">{featured.pitch}</p>
            </div>
            <div className="md:col-span-5">
              <div className="plate p-5">
                <p className="text-[13px] text-muted-foreground">Headline result</p>
                <p className="mt-1 text-[1.35rem] font-bold leading-snug tracking-tight">{featured.metric}</p>
                <p className="mt-4 text-[13px] text-muted-foreground">The problem</p>
                <p className="mt-1 text-[14px] leading-relaxed">{featured.problem}</p>
              </div>
            </div>
          </div>
          {featured.media?.length ? (
            <div className="mt-10 hidden md:block">
              <ScrollRise>
                <Gallery items={featured.media} note={featured.mediaNote} variant="featured" />
              </ScrollRise>
            </div>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">{featured.stack.map((s) => <Chip key={s}>{s}</Chip>)}</div>
            <div className="flex items-center gap-5">
              <ProjectLinks demoUrl={featured.demoUrl} repoUrl={featured.repoUrl} />
              <button onClick={() => onOpen(featured.id)} className="inline-flex h-11 items-center gap-1.5 rounded-[14px] bg-foreground px-5 text-[15px] font-semibold text-background hover:opacity-90">
                Read the case study <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden />
              </button>
            </div>
          </div>
        </motion.article>
      </AnimatePresence>
      <ScrollStory key={featured.id} p={featured} />

      <div className="mt-16 flex flex-wrap items-center justify-between gap-4">
        <h3 className="font-serif text-[1.8rem]">More projects</h3>
        <div role="group" aria-label="Filter projects" className="plate inline-flex flex-wrap gap-1 rounded-full p-1">
          {filters.map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className="relative rounded-full px-3.5 py-1.5 text-[14px] font-medium"
            >
              {filter === f && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <span className={`relative ${filter === f ? "text-background" : "text-muted-foreground"}`}>{f}</span>
            </button>
          ))}
        </div>
      </div>
      <CardGrid>
        {list.map((p, i) => <ProjectCard key={p.id} p={p} onOpen={onOpen} i={i} />)}
      </CardGrid>
      {!list.length && <p className="mt-6 text-[14px] text-muted-foreground">Only the featured project matches this filter.</p>}
    </section>
  );
}

/** For projects without a screenshot: the request path drawn as a small flow, so every card has a visual. */
function FlowPreview({ stages }: { stages: string[] }) {
  return (
    <div aria-hidden className="flex aspect-[16/10] flex-col justify-center gap-2 rounded-[12px] border border-border bg-[radial-gradient(400px_220px_at_70%_20%,var(--glow-b),transparent)] px-8">
      {stages.slice(0, 5).map((st, i) => (
        <div key={st} className="flex items-center gap-3" style={{ marginLeft: `${i * 6}%` }}>
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-signal text-[11px] font-bold text-signal-foreground">{i + 1}</span>
          <span className="plate truncate rounded-[10px] px-3 py-1.5 text-[13px] font-medium">{st}</span>
        </div>
      ))}
    </div>
  );
}

export function CardGrid({ children }: { children: React.ReactNode }) {
  return <ul className="mt-6 grid gap-5 md:grid-cols-2">{children}</ul>;
}

/** Project card. Cards rise in one after another the first time they reach the screen. */
export function ProjectCard({ p, onOpen, note, i = 0 }: { p: Project; onOpen: (id: string) => void; note?: string; i?: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.6, delay: i * 0.09, ease: [0.2, 0, 0, 1] }}
      className="group plate relative flex flex-col p-3 transition-transform duration-300 hover:-translate-y-1.5"
    >
      <div className="hidden md:block">
        {p.media?.[0] ? <Thumb item={p.media[0]} /> : <FlowPreview stages={p.architecture} />}
      </div>
      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <button onClick={() => onOpen(p.id)} className="text-left after:absolute after:inset-0 after:rounded-[18px] after:content-['']">
          <span className="font-serif text-[1.45rem] leading-tight">{p.title}</span>
          <span className="sr-only"> — open case study</span>
        </button>
        <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{note ?? p.pitch}</p>
        <p className="mt-4 text-[14px] font-semibold">{p.metric}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">{p.stack.slice(0, 4).map((s) => <Chip key={s}>{s}</Chip>)}</div>
        <div className="relative z-10 mt-auto flex items-center justify-between gap-3 pt-5">
          <ProjectLinks demoUrl={p.demoUrl} repoUrl={p.repoUrl} />
          <span aria-hidden className="ml-auto text-[14px] font-semibold text-signal-ink transition-transform duration-300 group-hover:translate-x-1">Case study →</span>
        </div>
      </div>
    </motion.li>
  );
}

export function Drawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, !!id, onClose);
  const p = id ? byId(id) : null;
  return (
    <AnimatePresence>
      {p && (
        <div className="fixed inset-0 z-50">
          <motion.div className="absolute inset-0 bg-overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            className="absolute inset-y-0 right-0 w-full overflow-y-auto overscroll-contain bg-background md:my-3 md:mr-3 md:w-[700px] md:rounded-[22px] md:shadow-float"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-6 py-4">
              <span className="label-mono text-muted-foreground">Case study · {p.categories.join(" · ")}</span>
              <button onClick={onClose} aria-label="Close case study" className="grid h-9 w-9 place-items-center rounded-sm border border-border hover:bg-muted">
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
            <div className="space-y-8 px-6 py-8">
              <header>
                <h2 id="drawer-title" className="font-serif text-[2.5rem] leading-[1.05] md:text-h2">{p.title}</h2>
                <p className="mt-2 font-mono text-label text-muted-foreground">{p.subtitle}{p.researchNote ? ` · ${p.researchNote}` : ""}</p>
                <p className="mt-4 text-lead">{p.pitch}</p>
                <p className="mt-4 inline-block border-l-2 border-signal pl-3 font-mono text-label">{p.metric}</p>
              </header>
              {p.media?.length ? <Block t={p.media.length > 1 ? "Screens" : "Screen"} wide hideOnMobile><Gallery items={p.media} note={p.mediaNote} variant="grid" /></Block> : null}
              <Block t="Problem"><p>{p.problem}</p></Block>
              <Block t="What I built"><List items={p.built} /></Block>
              <Block t="Architecture"><ArchDiagram nodes={p.architecture} note={p.architectureNote} /></Block>
              <Block t="Hard problems I solved"><List items={p.hardProblems} /></Block>
              <Block t="Results"><List items={p.results} /></Block>
              <Block t="Stack"><div className="flex flex-wrap gap-1.5">{p.stack.map((s) => <Chip key={s}>{s}</Chip>)}</div></Block>
              <ProjectLinks demoUrl={p.demoUrl} repoUrl={p.repoUrl} />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Block({ t, children, wide, hideOnMobile }: { t: string; children: React.ReactNode; wide?: boolean; hideOnMobile?: boolean }) {
  return (
    <section className={`border-t border-border pt-4 ${hideOnMobile ? "hidden md:block" : ""}`}>
      <h3 className="label-mono mb-3 text-muted-foreground">{t}</h3>
      <div className={wide ? "" : "max-w-[68ch]"}>{children}</div>
    </section>
  );
}
function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i} className="grid grid-cols-[1.25rem_1fr]"><span aria-hidden className="font-mono text-muted-foreground">–</span>{i}</li>
      ))}
    </ul>
  );
}
