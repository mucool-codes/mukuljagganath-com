import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/content";

/**
 * The featured project's architecture, told by scrolling: on wide screens the diagram stays
 * pinned while each stage lights up as its explanation passes the middle of the screen.
 * On phones it becomes a simple stacked list.
 */
export function ScrollStory({ p }: { p: Project }) {
  const [active, setActive] = useState(0);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    setActive(0);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset["step"]));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    steps.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [p.id]);

  const n = p.architecture.length;

  return (
    <section aria-labelledby={`story-${p.id}`} className="mt-14">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 id={`story-${p.id}`} className="font-serif text-[1.9rem] leading-tight md:text-h3">How {p.title} works, stage by stage</h3>
        <p className="label-mono text-muted-foreground">Scroll to follow a request</p>
      </div>

      <div className="mt-8 grid grid-cols-12 gap-x-6">
        {/* Pinned diagram (wide screens) */}
        <div className="col-span-12 hidden md:col-span-5 md:block">
          <div className="sticky top-24">
            <ol className="relative" aria-hidden>
              {p.architecture.map((label, i) => {
                const lit = i <= active, current = i === active;
                return (
                  <li key={label} className="relative pb-6 pl-10 last:pb-0">
                    {i < n - 1 && (
                      <span className="absolute left-[11px] top-7 h-[calc(100%-20px)] w-px bg-border">
                        <span className="absolute inset-x-0 top-0 block bg-signal transition-[height] duration-500 ease-out" style={{ height: i < active ? "100%" : "0%" }} />
                      </span>
                    )}
                    <span className={`absolute left-0 top-1 grid h-6 w-6 place-items-center rounded-full border font-mono text-[11px] transition-colors duration-300 ${current ? "border-signal bg-signal text-signal-foreground" : lit ? "border-signal text-signal-ink" : "border-border text-muted-foreground"}`}>
                      {i + 1}
                    </span>
                    <span className={`block rounded-sm border px-3 py-2 font-mono text-label transition-all duration-300 ${current ? "border-signal bg-signal/10 text-foreground" : lit ? "border-foreground/60 text-foreground" : "border-border text-muted-foreground"}`}>
                      {label}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-5 font-mono text-label text-muted-foreground">Stage {active + 1} of {n}</p>
          </div>
        </div>

        {/* Explanations */}
        <ol className="col-span-12 md:col-span-7">
          {p.architecture.map((label, i) => (
            <li
              key={label}
              data-step={i}
              ref={(el) => { steps.current[i] = el; }}
              className={`border-t border-border py-6 transition-opacity duration-300 md:flex md:min-h-[42vh] md:flex-col md:justify-center md:py-10 ${i === active ? "md:opacity-100" : "md:opacity-40"}`}
            >
              <p className="font-mono text-label text-signal-ink">{String(i + 1).padStart(2, "0")} · {label}</p>
              <p className="mt-3 max-w-[52ch] font-serif text-[1.45rem] leading-snug md:text-[1.75rem]">{p.archNotes[i]}</p>
            </li>
          ))}
          {p.architectureNote && (
            <li className="border-t border-border py-6 font-mono text-label text-muted-foreground">Also: {p.architectureNote}</li>
          )}
        </ol>
      </div>
    </section>
  );
}
