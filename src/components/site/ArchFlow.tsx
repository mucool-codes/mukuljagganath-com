import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Pause, Play } from "lucide-react";
import type { ArchNode } from "@/data/content";

/** Is the element on screen? Used so the diagram only animates while visible. */
function useInView(ref: React.RefObject<Element | null>) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}

/**
 * Architecture diagram where a "request" steps through each stage in turn.
 * Hover or focus a stage to read what it does; the walk-through pauses while you do.
 */
export function ArchFlow({ nodes, note }: { nodes: ArchNode[]; note?: string | undefined }) {
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const captionId = useId();
  const playing = !reduce && !userPaused && !hovering && inView;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setActive((a) => (a + 1) % nodes.length), 1700);
    return () => clearInterval(t);
  }, [playing, nodes.length]);

  const current = nodes[active] ?? nodes[0]!;

  return (
    <figure ref={ref} aria-label="Architecture diagram" onMouseLeave={() => setHovering(false)}>
      <ol className="flex flex-col items-stretch md:flex-row md:flex-wrap md:items-center md:gap-y-3">
        {nodes.map((n, i) => {
          const isActive = i === active;
          const passed = i < active;
          return (
            <li key={n.label} className="flex flex-col items-center md:flex-row">
              <button
                type="button"
                onMouseEnter={() => { setHovering(true); setActive(i); }}
                onFocus={() => { setHovering(true); setActive(i); }}
                onBlur={() => setHovering(false)}
                onClick={() => setActive(i)}
                aria-describedby={isActive ? captionId : undefined}
                className={`relative w-full rounded-sm border px-3 py-2 text-center font-mono text-label transition-colors duration-200 md:w-auto ${
                  isActive
                    ? "border-signal bg-signal/10 text-foreground"
                    : passed
                      ? "border-foreground/70 bg-background"
                      : "border-foreground/35 bg-background text-muted-foreground"
                }`}
              >
                {isActive && <span aria-hidden className="absolute -top-[3px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-signal" />}
                {n.label}
                <span className="sr-only">: {n.note}</span>
              </button>
              {i < nodes.length - 1 && (
                <>
                  <ArrowDown aria-hidden size={14} strokeWidth={1.5} className={`my-1 md:hidden ${i < active ? "text-signal" : "text-muted-foreground/60"}`} />
                  <ArrowRight aria-hidden size={14} strokeWidth={1.5} className={`mx-1.5 hidden md:block ${i < active ? "text-signal" : "text-muted-foreground/60"}`} />
                </>
              )}
            </li>
          );
        })}
      </ol>

      <figcaption className="mt-4 grid grid-cols-[1fr_auto] items-start gap-4 border-t border-border pt-3">
        <p id={captionId} className="min-h-[3.2em] max-w-[68ch] text-[14px] leading-snug">
          <span className="font-mono text-label text-muted-foreground">
            Step {active + 1}/{nodes.length} · {current.label}
          </span>
          <br />
          {current.note}
        </p>
        {!reduce && (
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? "Play walkthrough" : "Pause walkthrough"}
            className="grid h-8 w-8 place-items-center rounded-sm border border-border text-muted-foreground hover:text-foreground"
          >
            {userPaused ? <Play size={14} strokeWidth={1.5} /> : <Pause size={14} strokeWidth={1.5} />}
          </button>
        )}
      </figcaption>
      {note && <p className="mt-2 border-l border-signal pl-3 font-mono text-label text-muted-foreground">{note}</p>}
    </figure>
  );
}
