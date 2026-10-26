import { AnimatePresence, m as motion } from "framer-motion";
import { ArrowDownToLine } from "lucide-react";
import { lenses, now, profile, stats, type LensId } from "@/data/content";
import { useEmail } from "./hooks";
import { InkUnderline, Magnetic } from "./Polish";
import { SystemDiagram } from "./SystemDiagram";

export function Hero({ lens, setLens }: { lens: LensId; setLens: (l: LensId) => void }) {
  const current = lenses.find((l) => l.id === lens)!;
  const email = useEmail();

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = lenses.findIndex((l) => l.id === lens);
    const n = lenses[(i + (e.key === "ArrowRight" ? 1 : lenses.length - 1)) % lenses.length]!;
    setLens(n.id);
    document.getElementById(`lens-${n.id}`)?.focus();
  };

  return (
    <section id="top" aria-labelledby="hero-title" className="container-site grid grid-cols-12 gap-x-6 pt-14 pb-16 md:pt-24 md:pb-20">
      <div className="col-span-12 lg:col-span-10">
        <p className="label-mono flex flex-wrap items-center gap-x-2 text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-available" aria-hidden />
          <span className="text-foreground">Available</span>
          {profile.availability.map((a) => <span key={a}>· {a}</span>)}
        </p>
        <h1 id="hero-title" className="mt-6 max-w-[19ch] font-serif text-[2.75rem] leading-[1.04] tracking-[-0.01em] md:text-[4rem] lg:text-h1">
          I build dependable software, <em className="text-signal-ink"><InkUnderline>end to end.</InkUnderline></em>
        </h1>
      </div>

      <div className="col-span-12 mt-10 md:col-span-9 lg:col-span-7">
        <p className="label-mono mb-3 text-muted-foreground" id="lens-label">Viewing as</p>
        <div role="radiogroup" aria-labelledby="lens-label" onKeyDown={onKey} className="inline-flex flex-wrap rounded-sm border border-foreground/80">
          {lenses.map((l) => (
            <button
              key={l.id}
              id={`lens-${l.id}`}
              role="radio"
              aria-checked={lens === l.id}
              tabIndex={lens === l.id ? 0 : -1}
              onClick={() => setLens(l.id)}
              className={`px-3 py-2 font-mono text-label transition-colors duration-150 sm:px-4 ${lens === l.id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <div className="relative mt-6 min-h-[8.5rem] sm:min-h-[5.75rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={lens}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="max-w-[62ch] text-lead text-muted-foreground"
              aria-live="polite"
            >
              {current.subline}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Magnetic>
            <a href={current.resume} download className="inline-flex h-11 items-center gap-2 rounded-sm bg-foreground px-5 font-medium text-background hover:opacity-90">
              <ArrowDownToLine size={16} strokeWidth={1.5} aria-hidden /> Resume
              <span className="font-mono text-label opacity-70">/ {current.label} · PDF</span>
            </a>
          </Magnetic>
          <Magnetic>
            <a href="#contact" className="inline-flex h-11 items-center rounded-sm border border-foreground px-5 font-medium hover:bg-muted">
              Send an enquiry
            </a>
          </Magnetic>
        </div>
      </div>

      <div className="col-span-12 mt-12 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:mt-10">
        <SystemDiagram lens={lens} lensLabel={current.label} />
      </div>

      <aside aria-label="Now" className="col-span-12 mt-10 lg:col-span-7 lg:mt-12">
        <p className="label-mono mb-3 text-muted-foreground">Now</p>
        <dl className="border-t border-foreground">
          {now.map((n) => (
            <div key={n.k} className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-border py-2.5">
              <dt className="font-mono text-label uppercase tracking-[0.08em] text-muted-foreground">{n.k}</dt>
              <dd className="text-[14px] leading-snug">{n.v}</dd>
            </div>
          ))}
        </dl>
      </aside>

      <dl className="col-span-12 mt-16 grid grid-cols-2 border-y border-border md:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`py-5 pr-4 ${i % 2 ? "border-l border-border pl-4" : ""} ${i === 2 ? "md:border-l md:pl-4" : ""} ${i > 1 ? "border-t border-border md:border-t-0" : ""}`}>
            <dt className="sr-only">{s.label}</dt>
            <dd className="font-mono text-[1.5rem] leading-none">{s.value}</dd>
            <dd className="mt-2 font-mono text-label text-muted-foreground">{s.label}</dd>
          </div>
        ))}
      </dl>

      <p className="col-span-12 mt-6 flex flex-wrap gap-6 font-mono text-label">
        <a className="link-ink" href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        <a className="link-ink" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <a className="link-ink" href={email ? `mailto:${email}` : "#contact"}>Email</a>
      </p>
    </section>
  );
}
