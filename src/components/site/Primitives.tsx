import type { ReactNode } from "react";

export function SectionLabel({ n, title }: { n: string; title: string }) {
  return (
    <div className="mb-10 flex items-center gap-4">
      <span className="label-mono">
        <span className="text-signal-ink">{n}</span> / {title}
      </span>
      <span className="h-px flex-1 bg-border" aria-hidden />
    </div>
  );
}

export function Chip({ children, dim }: { children: ReactNode; dim?: boolean }) {
  return (
    <span className={`inline-flex items-center rounded-sm border border-border px-2 py-0.5 font-mono text-label transition-opacity duration-200 ${dim ? "opacity-45" : ""}`}>
      {children}
    </span>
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
