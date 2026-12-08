import { useMemo, useRef, useState } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { filters, lenses, projects, type LensId, type Project } from "@/data/content";
import { ArchDiagram, Chip, ProjectLinks, SectionLabel } from "./Primitives";
import { useFocusTrap } from "./hooks";
import { ScrollStory } from "./ScrollStory";
import { Gallery, Thumb } from "./Gallery";

export const byId = (id: string) => projects.find((p) => p.id === id)!;

export function Work({ lens, onOpen }: { lens: LensId; onOpen: (id: string) => void }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const ordered = useMemo(() => lenses.find((l) => l.id === lens)!.order.map(byId), [lens]);
  const featured = ordered[0]!;
  const rest = ordered.slice(1).filter((p) => !p.categories.includes("Research")); // research lives in its own section
  const list = rest.filter((p) => filter === "All" || p.categories.includes(filter));

  return (
    <section id="work" aria-labelledby="work-title" className="container-site py-16 md:py-20">
      <h2 id="work-title" className="sr-only">Work</h2>
      <SectionLabel n="01" title="Work" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={featured.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-12 gap-x-6 gap-y-8 border-y border-foreground py-10"
        >
          <div className="col-span-12 md:col-span-7">
            <p className="label-mono text-muted-foreground">Featured · {featured.subtitle}</p>
            <h3 className="mt-3 font-serif text-[2.5rem] leading-[1.05] md:text-h2">{featured.title}</h3>
            <p className="mt-4 max-w-[60ch] text-lead">{featured.pitch}</p>
          </div>
          <div className="col-span-12 md:col-span-4 md:col-start-9">
            <p className="label-mono text-muted-foreground">Headline metric</p>
            <p className="mt-2 font-mono text-[1.25rem] leading-snug">{featured.metric}</p>
            <p className="mt-6 label-mono text-muted-foreground">Problem</p>
            <p className="mt-2 text-muted-foreground">{featured.problem}</p>
          </div>
          {featured.media?.length ? (
            <div className="col-span-12 hidden md:block">
              <Gallery items={featured.media} note={featured.mediaNote} variant="featured" />
            </div>
          ) : null}
          <div className="col-span-12 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">{featured.stack.map((s) => <Chip key={s}>{s}</Chip>)}</div>
            <div className="flex items-center gap-6">
              <ProjectLinks demoUrl={featured.demoUrl} repoUrl={featured.repoUrl} />
              <button onClick={() => onOpen(featured.id)} className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-foreground px-4 font-mono text-label hover:bg-muted">
                Read case study <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden />
              </button>
            </div>
          </div>
        </motion.article>
      </AnimatePresence>
      <ScrollStory key={featured.id} p={featured} />

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <p className="label-mono text-muted-foreground">More work</p>
        <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-sm border px-3 py-1 font-mono text-label transition-colors duration-150 ${filter === f ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-6 border-t border-border">
        {list.map((p) => <ProjectRow key={p.id} p={p} onOpen={onOpen} />)}
        {!list.length && <li className="py-6 font-mono text-label text-muted-foreground">Only the featured project matches this filter.</li>}
      </ul>
    </section>
  );
}

export function ProjectRow({ p, onOpen, note }: { p: Project; onOpen: (id: string) => void; note?: string }) {
  return (
    <li className="border-b border-border">
      <div className="group relative grid grid-cols-12 gap-x-6 gap-y-3 py-6 transition-colors hover:bg-muted/50 md:px-3 md:-mx-3">
        {p.media?.[0] && (
          <div className="hidden md:col-span-2 md:block">
            <Thumb item={p.media[0]} />
          </div>
        )}
        <div className={`col-span-12 ${p.media?.[0] ? "md:col-span-4 md:col-start-3" : "md:col-span-6"}`}>
          <button onClick={() => onOpen(p.id)} className="text-left after:absolute after:inset-0 after:content-['']">
            <span className="font-serif text-h3 decoration-signal decoration-1 underline-offset-4 group-hover:underline">{p.title}</span>
            <span className="sr-only"> — open case study</span>
          </button>
          <p className="mt-1 max-w-[60ch] text-muted-foreground">{note ?? p.pitch}</p>
        </div>
        <div className="col-span-12 flex flex-wrap content-start gap-1.5 md:col-span-3">
          {p.stack.slice(0, 5).map((s) => <Chip key={s}>{s}</Chip>)}
        </div>
        <div className="relative z-10 col-span-12 flex flex-col gap-2 md:col-span-3 md:items-end">
          <span className="font-mono text-label">{p.metric}</span>
          <ProjectLinks demoUrl={p.demoUrl} repoUrl={p.repoUrl} />
          <span aria-hidden className="hidden font-mono text-label text-muted-foreground group-hover:text-foreground md:inline">Case study →</span>
        </div>
      </div>
    </li>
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
            className="absolute inset-y-0 right-0 w-full overflow-y-auto overscroll-contain border-l border-border bg-background md:w-[680px]"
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
