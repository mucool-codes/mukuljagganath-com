import { useState } from "react";

/**
 * Small horizontal charts for the research case studies. Every value comes from the
 * project write-ups; emphasis = the result in the accent, baseline in grey.
 */

type Row = { label: string; display: string; hi?: boolean; value?: number; range?: [number, number] };
type ChartProps = {
  title: string;
  note?: string;
  rows: Row[];
  min: number;
  max: number;
  ticks: number[];
  tickFmt: (n: number) => string;
  kind: "bar" | "dot" | "range";
};

const W = 560, LABEL = 168, PAD_R = 64, ROW = 34, TOP = 6, AXIS = 24;

function HChart({ title, note, rows, min, max, ticks, tickFmt, kind }: ChartProps) {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const H = TOP + rows.length * ROW + AXIS;
  const plotW = W - LABEL - PAD_R;
  const x = (v: number) => LABEL + ((v - min) / (max - min)) * plotW;

  const show = (v: number, i: number, text: string) => setTip({ x: (x(v) / W) * 100, y: ((TOP + i * ROW) / H) * 100, text });

  return (
    <figure className="relative">
      <figcaption className="mb-2">
        <span className="block text-[14px] font-medium">{title}</span>
        {note && <span className="block text-[12.5px] text-muted-foreground">{note}</span>}
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={`${title}. ${rows.map((r) => `${r.label}: ${r.display}`).join("; ")}`} onMouseLeave={() => setTip(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={TOP} y2={TOP + rows.length * ROW} stroke="var(--chart-grid)" strokeWidth={1} />
            <text x={x(t)} y={H - 6} textAnchor="middle" className="fill-muted-foreground font-mono" fontSize={11}>{tickFmt(t)}</text>
          </g>
        ))}
        {rows.map((r, i) => {
          const cy = TOP + i * ROW + ROW / 2;
          const color = r.hi ? "var(--chart-hi)" : "var(--chart-base)";
          const end = r.range ? r.range[1] : (r.value ?? min);
          const handlers = {
            onMouseEnter: () => show(end, i, `${r.label}: ${r.display}`),
            onFocus: () => show(end, i, `${r.label}: ${r.display}`),
            onBlur: () => setTip(null),
            tabIndex: 0,
            role: "img" as const,
            "aria-label": `${r.label}: ${r.display}`,
            className: "outline-none focus-visible:[&>*]:stroke-[var(--signal)]",
          };
          return (
            <g key={r.label}>
              <text x={LABEL - 10} y={cy + 4} textAnchor="end" className="fill-foreground" fontSize={12.5}>{r.label}</text>
              <g {...handlers}>
                {/* generous invisible hit target */}
                <rect x={LABEL} y={cy - ROW / 2} width={plotW} height={ROW} fill="transparent" />
                {kind === "bar" && r.value !== undefined && (
                  <path d={barPath(x(min), x(r.value), cy - 9, 18)} fill={color} />
                )}
                {kind === "range" && r.range && (r.range[1] > r.range[0]
                  ? <path d={roundedRect(x(r.range[0]), x(r.range[1]), cy - 9, 18)} fill={color} />
                  : <circle cx={x(r.range[0])} cy={cy} r={5} fill={color} stroke="var(--background)" strokeWidth={2} />)}
                {kind === "dot" && r.value !== undefined && (
                  <>
                    <line x1={x(min)} x2={x(r.value)} y1={cy} y2={cy} stroke="var(--chart-grid)" strokeWidth={2} />
                    <circle cx={x(r.value)} cy={cy} r={6} fill={color} stroke="var(--background)" strokeWidth={2} />
                  </>
                )}
              </g>
              <text x={x(end) + (kind === "dot" ? 12 : 8)} y={cy + 4} className="fill-foreground font-mono" fontSize={12}>{r.display}</text>
            </g>
          );
        })}
      </svg>
      {tip && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-sm border border-border bg-background px-2 py-1 font-mono text-[11.5px]"
          style={{ left: `${tip.x}%`, top: `calc(${tip.y}% + 2.25rem)` }}
        >
          {tip.text}
        </div>
      )}
      <details className="mt-1">
        <summary className="cursor-pointer font-mono text-label text-muted-foreground hover:text-foreground">Show data</summary>
        <table className="mt-2 w-full text-[13px]">
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-border">
                <th scope="row" className="py-1 pr-3 text-left font-normal">{r.label}</th>
                <td className="py-1 text-right font-mono tabular-nums">{r.display}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** Bar with 4px rounded data-end and a square baseline end. */
function barPath(x0: number, x1: number, y: number, h: number) {
  const r = Math.min(4, Math.max(0, x1 - x0));
  return `M${x0},${y} H${x1 - r} Q${x1},${y} ${x1},${y + r} V${y + h - r} Q${x1},${y + h} ${x1 - r},${y + h} H${x0} Z`;
}
function roundedRect(x0: number, x1: number, y: number, h: number) {
  const r = Math.min(4, (x1 - x0) / 2);
  return `M${x0 + r},${y} H${x1 - r} Q${x1},${y} ${x1},${y + r} V${y + h - r} Q${x1},${y + h} ${x1 - r},${y + h} H${x0 + r} Q${x0},${y + h} ${x0},${y + h - r} V${y + r} Q${x0},${y} ${x0 + r},${y} Z`;
}

const pct = (n: number) => `${n}%`;

export function TrustGraphCharts() {
  return (
    <div className="grid gap-8">
      <HChart
        kind="dot"
        title="Tasks finished before their deadline"
        note="Main test point, in simulation. Axis starts at 0.85. A perfect-knowledge oracle sits within 0.001–0.003 of the trust model."
        min={0.85} max={0.95} ticks={[0.85, 0.9, 0.95]} tickFmt={(n) => n.toFixed(2)}
        rows={[
          { label: "No trust (baseline)", value: 0.871, display: "0.871" },
          { label: "Behavioural trust", value: 0.921, display: "0.921", hi: true },
        ]}
      />
      <HChart
        kind="bar"
        title="Faulty servers that were never avoided"
        note="Lower is better."
        min={0} max={50} ticks={[0, 25, 50]} tickFmt={pct}
        rows={[
          { label: "No trust (baseline)", value: 47, display: "47%" },
          { label: "Behavioural trust", value: 3, display: "3%", hi: true },
        ]}
      />
      <HChart
        kind="range"
        title="Decisions left with no eligible server"
        note="Range across degradation levels. The weighted rule always has a candidate."
        min={0} max={20} ticks={[0, 10, 20]} tickFmt={pct}
        rows={[
          { label: "Hard trust cutoff", range: [4.8, 19.1], display: "4.8–19.1%" },
          { label: "Weighted rule", range: [0, 0], display: "0%", hi: true },
        ]}
      />
    </div>
  );
}

export function TriageCharts() {
  return (
    <div className="grid gap-8">
      <HChart
        kind="bar"
        title="What retrieval can actually search"
        note="An exemplar needs both the vulnerable function and its patched version, which shrinks the pool to 2.4% of the index."
        min={0} max={200000} ticks={[0, 100000, 200000]} tickFmt={(n) => (n ? `${n / 1000}K` : "0")}
        rows={[
          { label: "Functions indexed", value: 184427, display: "184,427" },
          { label: "Eligible exemplars", value: 4354, display: "4,354", hi: true },
        ]}
      />
      <HChart
        kind="bar"
        title="Functions with a CWE label"
        note="Why an early “98% fallback” result was an artifact: most test queries had no family to filter on."
        min={0} max={50} ticks={[0, 25, 50]} tickFmt={pct}
        rows={[
          { label: "Training set", value: 47.3, display: "47.3%" },
          { label: "Test queries", value: 5.1, display: "5.1%", hi: true },
        ]}
      />
    </div>
  );
}

export default function ResearchCharts({ which }: { which: "trustgraph" | "triage" }) {
  return which === "trustgraph" ? <TrustGraphCharts /> : <TriageCharts />;
}
