import { useEffect, useRef, useState } from "react";
import type { LensId } from "@/data/content";

/**
 * Live, hand-drawn-feeling system diagram for the hero.
 * It rewires itself for each lens; small "requests" travel along the wires;
 * nodes near the cursor light up and fire a burst of requests.
 * Canvas 2D only; pauses when off-screen or hidden; static when reduced motion is on.
 */

type N = { id: string; label: string; c: 0 | 1 | 2; r: 0 | 1 | 2 };
type G = { nodes: N[]; edges: [string, string][]; caption: string };

const GRAPHS: Record<LensId, G> = {
  sde: {
    caption: "A request through a full-stack app",
    nodes: [
      { id: "browser", label: "Browser", c: 0, r: 0 },
      { id: "ui", label: "React UI", c: 1, r: 0 },
      { id: "api", label: "REST API", c: 2, r: 0 },
      { id: "ci", label: "Docker · CI", c: 0, r: 1 },
      { id: "db", label: "PostgreSQL", c: 1, r: 1 },
      { id: "auth", label: "JWT · RBAC", c: 2, r: 1 },
      { id: "tests", label: "Tests", c: 1, r: 2 },
    ],
    edges: [["browser", "ui"], ["ui", "api"], ["api", "auth"], ["api", "db"], ["ci", "ui"], ["tests", "ci"]],
  },
  backend: {
    caption: "A request through a layered backend",
    nodes: [
      { id: "client", label: "Client", c: 0, r: 0 },
      { id: "nginx", label: "nginx", c: 1, r: 0 },
      { id: "api", label: "FastAPI", c: 2, r: 0 },
      { id: "db", label: "PostgreSQL", c: 0, r: 1 },
      { id: "repo", label: "Repositories", c: 1, r: 1 },
      { id: "svc", label: "Services", c: 2, r: 1 },
      { id: "ml", label: "ML scorers", c: 1, r: 2 },
      { id: "bg", label: "Background tasks", c: 2, r: 2 },
    ],
    edges: [["client", "nginx"], ["nginx", "api"], ["api", "svc"], ["svc", "repo"], ["repo", "db"], ["svc", "bg"], ["bg", "ml"]],
  },
  aiml: {
    caption: "A prompt through an ML pipeline",
    nodes: [
      { id: "prompt", label: "Prompt", c: 0, r: 0 },
      { id: "embed", label: "Embeddings", c: 1, r: 0 },
      { id: "router", label: "XGBoost router", c: 2, r: 0 },
      { id: "faiss", label: "FAISS index", c: 1, r: 1 },
      { id: "llm", label: "LLM tier", c: 2, r: 1 },
      { id: "eval", label: "Eval · SHAP", c: 0, r: 2 },
      { id: "trace", label: "Trace · cost", c: 2, r: 2 },
    ],
    edges: [["prompt", "embed"], ["embed", "router"], ["embed", "faiss"], ["router", "llm"], ["faiss", "llm"], ["llm", "trace"], ["trace", "eval"]],
  },
};

type Colors = { ink: string; quiet: string; line: string; accent: string; paper: string };
function readColors(): Colors {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  return { ink: v("--foreground"), quiet: v("--muted-foreground"), line: v("--border"), accent: v("--signal"), paper: v("--background") };
}

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export function SystemDiagram({ lens, lensLabel }: { lens: LensId; lensLabel: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [touch, setTouch] = useState(false);
  const graph = GRAPHS[lens];
  // Mutable animation state lives in a ref so React renders don't restart it.
  const st = useRef({
    lens, born: 0, hover: null as string | null, burst: [] as { from: string; t0: number; edge: number }[],
    w: 0, h: 0, dpr: 1, colors: null as Colors | null, visible: true, reduce: false, last: 0,
  });

  useEffect(() => {
    st.current.lens = lens;
    st.current.born = performance.now();
    st.current.burst = [];
  }, [lens]);

  useEffect(() => {
    const el = canvas.current, box = wrap.current;
    if (!el || !box) return;
    const s = st.current;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    setTouch(matchMedia("(pointer: coarse)").matches);
    const rm = matchMedia("(prefers-reduced-motion: reduce)");
    s.reduce = rm.matches;
    s.colors = readColors();
    s.born = performance.now() - (s.reduce ? 5000 : 0);

    const resize = () => {
      const r = box.getBoundingClientRect();
      s.dpr = Math.min(2, window.devicePixelRatio || 1);
      s.w = r.width; s.h = r.height;
      el.width = Math.round(r.width * s.dpr); el.height = Math.round(r.height * s.dpr);
      el.style.width = `${r.width}px`; el.style.height = `${r.height}px`;
      draw(performance.now());
    };

    const layout = (n: N) => {
      const padX = s.w < 420 ? 52 : 68, padY = 26;
      const x = padX + (n.c / 2) * (s.w - 2 * padX);
      const y = padY + (n.r / 2) * (s.h - 2 * padY);
      return { x, y };
    };

    const draw = (now: number) => {
      const c = s.colors ?? readColors();
      const g = GRAPHS[s.lens];
      const age = s.reduce ? 99999 : now - s.born;
      const small = s.w < 420;
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      ctx.clearRect(0, 0, s.w, s.h);
      ctx.font = `500 ${small ? 11 : 12}px "Sora Variable", ui-sans-serif, system-ui, sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";

      const pos = new Map(g.nodes.map((n) => [n.id, layout(n)]));
      const size = new Map(g.nodes.map((n) => [n.id, { w: Math.min(ctx.measureText(n.label).width + (small ? 16 : 22), small ? 112 : 150), h: small ? 26 : 30 }]));

      // Wires, drawn in one after another on (re)wire.
      g.edges.forEach(([a, b], i) => {
        const p = pos.get(a)!, q = pos.get(b)!;
        const prog = ease((age - 150 - i * 90) / 420);
        if (prog <= 0) return;
        const lit = s.hover === a || s.hover === b;
        ctx.strokeStyle = lit ? c.accent : c.quiet;
        ctx.globalAlpha = lit ? 0.9 : 0.45;
        ctx.lineWidth = lit ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + (q.x - p.x) * prog, p.y + (q.y - p.y) * prog);
        ctx.stroke();
        ctx.globalAlpha = 1;
      });

      // Requests travelling along the wires (2 per wire, offset), plus hover bursts.
      if (!s.reduce) {
        g.edges.forEach(([a, b], i) => {
          const drawnAt = 150 + i * 90 + 420;
          if (age < drawnAt) return;
          const p = pos.get(a)!, q = pos.get(b)!;
          for (let k = 0; k < 2; k++) {
            const t = (((now - s.born - drawnAt) / 2400 + k * 0.5 + i * 0.17) % 1 + 1) % 1;
            ctx.fillStyle = c.accent; ctx.globalAlpha = 0.85 * Math.sin(Math.PI * t);
            ctx.beginPath(); ctx.arc(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, 2.2, 0, Math.PI * 2); ctx.fill();
          }
        });
        s.burst = s.burst.filter((b) => now - b.t0 < 700);
        s.burst.forEach((b) => {
          const e = g.edges[b.edge]; if (!e) return;
          const p = pos.get(e[0])!, q = pos.get(e[1])!, t = ease((now - b.t0) / 700);
          ctx.fillStyle = c.accent; ctx.globalAlpha = 1 - t * 0.6;
          ctx.beginPath(); ctx.arc(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, 3, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      // Nodes fade and settle in one by one.
      g.nodes.forEach((n, i) => {
        const p = pos.get(n.id)!, sz = size.get(n.id)!;
        const a = ease((age - i * 60) / 300);
        if (a <= 0) return;
        const lit = s.hover === n.id;
        const x = p.x - sz.w / 2, y = p.y - sz.h / 2 + (1 - a) * 6;
        ctx.globalAlpha = a;
        ctx.fillStyle = c.paper;
        roundRect(ctx, x, y, sz.w, sz.h, 3); ctx.fill();
        if (lit) { ctx.fillStyle = c.accent; ctx.globalAlpha = a * 0.12; roundRect(ctx, x, y, sz.w, sz.h, 3); ctx.fill(); ctx.globalAlpha = a; }
        ctx.strokeStyle = lit ? c.accent : c.ink; ctx.lineWidth = lit ? 1.5 : 1;
        ctx.globalAlpha = a * (lit ? 1 : 0.8);
        roundRect(ctx, x + 0.5, y + 0.5, sz.w - 1, sz.h - 1, 3); ctx.stroke();
        ctx.globalAlpha = a;
        ctx.fillStyle = c.ink;
        ctx.fillText(n.label, p.x, y + sz.h / 2 + 0.5, sz.w - 8);
        ctx.globalAlpha = 1;
      });
    };

    let raf = 0;
    const loop = (now: number) => {
      raf = 0;
      if (!s.visible || document.hidden) return;
      draw(now);
      if (!s.reduce) raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && s.visible && !document.hidden) raf = requestAnimationFrame(loop); };

    const ro = new ResizeObserver(resize); ro.observe(box);
    const io = new IntersectionObserver(([e]) => { s.visible = !!e?.isIntersecting; if (s.visible) kick(); }, { threshold: 0.05 });
    io.observe(box);
    const mo = new MutationObserver(() => { s.colors = readColors(); kick(); if (s.reduce) draw(performance.now()); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const onVis = () => kick();
    document.addEventListener("visibilitychange", onVis);
    const onRm = () => { s.reduce = rm.matches; kick(); };
    rm.addEventListener("change", onRm);

    // Cursor / tap: light the nearest node and fire requests from it.
    const pick = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
      const g = GRAPHS[s.lens];
      let best: string | null = null, bd = 56;
      g.nodes.forEach((n) => { const p = layout(n); const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = n.id; } });
      if (best !== s.hover) {
        s.hover = best;
        if (best) g.edges.forEach(([a], i) => { if (a === best) s.burst.push({ from: a, t0: performance.now(), edge: i }); });
        if (s.reduce) draw(performance.now()); else kick();
      }
    };
    const onMove = (e: PointerEvent) => pick(e.clientX, e.clientY);
    const onLeave = () => { s.hover = null; if (s.reduce) draw(performance.now()); };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onMove);
    el.addEventListener("pointerleave", onLeave);
    document.fonts?.ready.then(() => draw(performance.now()));

    resize(); kick();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect();
      document.removeEventListener("visibilitychange", onVis); rm.removeEventListener("change", onRm);
      el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerdown", onMove); el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Redraw once on lens change when reduced motion stops the loop.
  useEffect(() => {
    const s = st.current;
    if (s.reduce && canvas.current) canvas.current.dispatchEvent(new PointerEvent("pointerleave"));
  }, [lens]);

  return (
    <figure className="relative">
      <div ref={wrap} className="relative h-[230px] w-full select-none rounded-sm border border-border bg-background/60 sm:h-[260px]">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 touch-pan-y" />
      </div>
      <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-2 font-mono text-label text-muted-foreground">
        <span>Live system · {lensLabel}</span>
        <span aria-hidden>{touch ? "Tap a box" : "Hover a box"}</span>
        <span className="sr-only">
          {graph.caption}: {graph.edges.map(([a, b]) => `${graph.nodes.find((n) => n.id === a)!.label} to ${graph.nodes.find((n) => n.id === b)!.label}`).join("; ")}.
        </span>
      </figcaption>
    </figure>
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
