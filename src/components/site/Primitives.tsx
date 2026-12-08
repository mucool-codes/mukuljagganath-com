import { ArrowDown, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

/** Section marker drawn like a blueprint callout: the name, then a dimension line with an end tick. */
export function SectionLabel({ title }: { n?: string; title: string }) {
  return (
    <div className="mb-10 flex items-center gap-4" aria-hidden>
      <span className="text-[0.9375rem] font-semibold text-signal-ink">{title}</span>
      <span className="relative h-px flex-1 bg-border"><span className="absolute -top-1.5 right-0 h-3 w-px bg-signal" /></span>
    </div>
  );
}

export function Chip({ children, dim }: { children: ReactNode; dim?: boolean }) {
  return (
    <span className={`inline-flex items-center rounded-sm border border-border bg-muted/40 px-2.5 py-0.5 text-label transition-opacity duration-200 ${dim ? "opacity-45" : ""}`}>
      {children}
    </span>
  );
}

export function ArchDiagram({ nodes, note }: { nodes: string[]; note?: string | undefined }) {
  return (
    <figure aria-label="Architecture diagram">
      <ol className="flex flex-col items-stretch md:flex-row md:flex-wrap md:items-center md:gap-y-3">
        {nodes.map((n, i) => (
          <li key={n} className="flex flex-col items-center md:flex-row">
            <span className="w-full rounded-sm border border-signal/60 bg-signal/5 px-3 py-2 text-center text-label font-medium md:w-auto">{n}</span>
            {i < nodes.length - 1 && (
              <>
                <ArrowDown aria-hidden size={14} strokeWidth={1.5} className="my-1 text-signal md:hidden" />
                <ArrowRight aria-hidden size={14} strokeWidth={1.5} className="mx-1.5 hidden text-signal md:block" />
              </>
            )}
          </li>
        ))}
      </ol>
      {note && (
        <figcaption className="mt-3 border-l border-signal pl-3 font-mono text-label text-muted-foreground">{note}</figcaption>
      )}
    </figure>
  );
}

export function ProjectLinks({ demoUrl, repoUrl }: { demoUrl: string; repoUrl: string }) {
  if (!demoUrl && !repoUrl) return null;
  return (
    <span className="flex gap-4 font-mono text-label">
      {demoUrl && <a href={demoUrl} target="_blank" rel="noreferrer" className="link-ink" onClick={(e) => e.stopPropagation()}>Live demo ↗</a>}
      {repoUrl && <a href={repoUrl} target="_blank" rel="noreferrer" className="link-ink" onClick={(e) => e.stopPropagation()}>Code ↗</a>}
    </span>
  );
}
