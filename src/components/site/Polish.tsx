import { useEffect, useRef, useState, type ReactNode } from "react";

function safeGet(k: string) { try { return localStorage.getItem(k); } catch { return null; } }
function safeSet(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Buttons lean a few pixels toward the cursor. Mouse/trackpad only; off for reduced motion. */
export function Magnetic({ children, strength = 0.25, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia("(pointer: fine)").matches || reducedMotion()) return;
    const inner = el.firstElementChild as HTMLElement | null;
    if (!inner) return;
    inner.style.transition = "transform 180ms cubic-bezier(.2,0,0,1)";
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const clamp = (v: number) => Math.max(-6, Math.min(6, v));
      inner.style.transform = `translate(${clamp(dx * strength)}px, ${clamp(dy * strength * 1.4)}px)`;
    };
    const leave = () => { inner.style.transform = ""; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [strength]);
  return <span ref={ref} className={`inline-flex ${className}`}>{children}</span>;
}

/** A hand-drawn ink underline. Draws itself on the first visit, then stays drawn. */
export function InkUnderline({ children }: { children: ReactNode }) {
  const [animate] = useState(() => !reducedMotion() && !safeGet("mj-underline-seen"));
  useEffect(() => { safeSet("mj-underline-seen", "1"); }, []);
  return (
    <span className="relative inline-block">
      {children}
      <svg aria-hidden viewBox="0 0 320 14" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-[0.12em] left-0 h-[0.2em] w-full overflow-visible">
        <path
          d="M3 9 C 48 3, 104 12, 160 7 S 268 4, 317 6"
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className={animate ? "ink-draw" : ""}
        />
      </svg>
    </span>
  );
}

/** First visit only: "MJ" is drawn in ink, then the page is revealed (~1 second). */
export function Intro() {
  const [show, setShow] = useState(() => {
    if (reducedMotion() || safeGet("mj-intro-seen")) return false;
    if (location.search) return false; // shared links (?lens=, ?project=) open straight to the content
    return true;
  });
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (!show) return;
    safeSet("mj-intro-seen", "1");
    const t1 = setTimeout(() => setLeaving(true), 900);
    const t2 = setTimeout(() => setShow(false), 1200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [show]);
  if (!show) return null;
  return (
    <div
      aria-hidden
      onClick={() => setShow(false)}
      className={`fixed inset-0 z-[100] grid place-items-center bg-background transition-opacity duration-300 ${leaving ? "opacity-0" : "opacity-100"}`}
    >
      <svg viewBox="0 0 220 120" className="w-[200px] text-foreground">
        <text x="110" y="86" textAnchor="middle" className="intro-mj font-mono" fontSize="88" fontWeight={500} fill="currentColor" stroke="currentColor" strokeWidth={1.4}>MJ</text>
        <path d="M40 104 H 180" pathLength={1} stroke="var(--signal)" strokeWidth={3} strokeLinecap="round" className="intro-rule" fill="none" />
      </svg>
    </div>
  );
}

/** Theme switch that spreads from the button like ink (View Transitions API), with a plain fallback. */
export function inkThemeSwitch(e: React.MouseEvent | undefined, apply: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || reducedMotion() || !e) { apply(); return; }
  const x = e.clientX, y = e.clientY;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = doc.startViewTransition(apply);
  vt.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 520, easing: "cubic-bezier(.2,0,0,1)", pseudoElement: "::view-transition-new(root)" },
    );
  }).catch(() => {});
}
