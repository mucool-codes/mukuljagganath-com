import { useRef } from "react";
import { AnimatePresence, m as motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDownToLine } from "lucide-react";
import { lenses, now, profile, stats, type LensId } from "@/data/content";
import { useEmail } from "./hooks";
import { Magnetic } from "./Polish";

const ease = [0.2, 0, 0, 1] as const;

/**
 * Three real screens floating in 3D. They arrive once on load, lean toward the cursor,
 * and flatten out and drift apart at different speeds as the page scrolls.
 */
function ScreenStage({ scrollTarget }: { scrollTarget: React.RefObject<HTMLElement | null> }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: scrollTarget, offset: ["start start", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  const tiltY = useTransform(p, [0, 1], [-18, -2]);
  const tiltX = useTransform(p, [0, 1], [6, 0]);
  const backY = useTransform(p, [0, 1], [0, -90]);
  const midY = useTransform(p, [0, 1], [0, -170]);
  const frontY = useTransform(p, [0, 1], [0, -300]);
  const tagY = useTransform(p, [0, 1], [0, -380]);

  // Pointer lean: a few degrees, springy, mouse and trackpad only.
  const mx = useMotionValue(0), my = useMotionValue(0);
  const leanY = useSpring(useTransform(mx, [-1, 1], [-5, 5]), { stiffness: 140, damping: 20 });
  const leanX = useSpring(useTransform(my, [-1, 1], [4, -4]), { stiffness: 140, damping: 20 });
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => { mx.set(0); my.set(0); };

  const screens = [
    { src: "/work/referrai/partner_dashboard-thumb.webp", alt: "ReferrAI partner dashboard", cls: "left-[24%] top-[20%] w-[96%]", y: backY, delay: 0.15 },
    { src: "/work/referrai/admin_overview-thumb.webp", alt: "ReferrAI admin overview", cls: "left-[12%] top-[8%] w-[96%]", y: midY, delay: 0.3 },
    { src: "/work/trustgraph/network-thumb.webp", alt: "TrustGraph network simulation", cls: "left-0 top-[46%] w-[56%]", y: frontY, delay: 0.45 },
  ];

  return (
    <div onPointerMove={onMove} onPointerLeave={onLeave} className="relative hidden h-[620px] lg:block" style={{ perspective: 1800 }} aria-hidden>
      <motion.div className="absolute inset-0" style={reduce ? undefined : { rotateX: leanX, rotateY: leanY, transformStyle: "preserve-3d" }}>
        <motion.div className="absolute inset-0" style={reduce ? { rotateY: -14, rotateX: 5 } : { rotateY: tiltY, rotateX: tiltX, transformStyle: "preserve-3d" }}>
          {screens.map((s) => (
            <motion.div
              key={s.src}
              className={`absolute ${s.cls}`}
              style={reduce ? undefined : { y: s.y }}
              initial={reduce ? false : { opacity: 0, y: 80, rotateY: -30 }}
              animate={{ opacity: 1, rotateY: 0 }}
              transition={{ duration: 0.9, delay: s.delay, ease }}
            >
              <div className="overflow-hidden rounded-[16px] border border-white/90 bg-white shadow-float">
                <img src={s.src} alt={s.alt} width={960} height={667} className="block w-full" />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
      <motion.div style={reduce ? undefined : { y: tagY }} className="pointer-events-none absolute inset-0">
        <motion.p initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.8, duration: 0.5, ease }}
          className="plate absolute right-2 top-0 px-4 py-3 text-[14px] text-muted-foreground">
          <b className="block text-[22px] tracking-tight text-foreground">68 tests</b>ReferrAI backend
        </motion.p>
        <motion.p initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.95, duration: 0.5, ease }}
          className="plate absolute bottom-24 right-10 px-4 py-3 text-[14px] text-muted-foreground">
          <b className="block text-[22px] tracking-tight text-foreground">0.871 → 0.921</b>TrustGraph deadline success
        </motion.p>
      </motion.div>
    </div>
  );
}

export function Hero({ lens, setLens }: { lens: LensId; setLens: (l: LensId) => void }) {
  const current = lenses.find((l) => l.id === lens)!;
  const email = useEmail();
  const ref = useRef<HTMLElement>(null);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = lenses.findIndex((l) => l.id === lens);
    const n = lenses[(i + (e.key === "ArrowRight" ? 1 : lenses.length - 1)) % lenses.length]!;
    setLens(n.id);
    document.getElementById(`lens-${n.id}`)?.focus();
  };

  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" className="relative overflow-x-clip">
      <div className="container-site grid gap-x-10 pt-14 pb-10 md:pt-20 lg:grid-cols-[minmax(0,500px)_1fr] lg:pt-24">
        <div className="relative z-10">
          <p className="plate inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[14px] font-medium text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-available" aria-hidden />
            Available for 2027 roles, internships and freelance work
          </p>
          <h1 id="hero-title" className="mt-7 font-serif text-[2.9rem] leading-[1.02] md:text-[4.1rem]">
            I build software people can actually use.
          </h1>
          <p className="mt-6 text-[1.2rem] leading-[1.55] text-muted-foreground">
            I'm {profile.name.replace(/ N$/, "")}, a final-year computer science student at VIT Vellore.
          </p>

          <div className="mt-7">
            <p className="sr-only" id="lens-label">Viewing as</p>
            <div role="radiogroup" aria-labelledby="lens-label" onKeyDown={onKey} className="plate inline-flex flex-wrap gap-1 rounded-full p-1">
              {lenses.map((l) => (
                <button
                  key={l.id}
                  id={`lens-${l.id}`}
                  role="radio"
                  aria-checked={lens === l.id}
                  tabIndex={lens === l.id ? 0 : -1}
                  onClick={() => setLens(l.id)}
                  className="relative rounded-full px-4 py-1.5 text-[14px] font-medium"
                >
                  {lens === l.id && <motion.span layoutId="lens-pill" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <span className={`relative ${lens === l.id ? "text-background" : "text-muted-foreground"}`}>{l.label}</span>
                </button>
              ))}
            </div>
            <div className="relative mt-4 min-h-[7.5rem] sm:min-h-[5.5rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={lens}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-[1rem] leading-[1.6] text-muted-foreground"
                  aria-live="polite"
                >
                  {current.subline}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Magnetic>
              <a href="#build" className="inline-flex h-12 items-center rounded-[14px] bg-signal px-6 text-[16px] font-semibold text-signal-foreground shadow-[0_12px_26px_-8px_rgb(37_65_178/0.55)] hover:opacity-95">
                Plan a website with me
              </a>
            </Magnetic>
            <Magnetic>
              <a href={current.resume} download className="plate inline-flex h-12 items-center gap-2 rounded-[14px] px-5 text-[16px] font-semibold">
                <ArrowDownToLine size={16} strokeWidth={1.75} aria-hidden /> Download resume
                <span className="text-[13px] font-medium text-muted-foreground">({current.label})</span>
              </a>
            </Magnetic>
          </div>
        </div>

        <ScreenStage scrollTarget={ref} />
      </div>

      <div className="container-site grid gap-4 pb-16 md:grid-cols-12 md:pb-20">
        <aside aria-label="Now" className="plate p-6 md:col-span-7">
          <p className="mb-3 text-[14px] font-semibold">Right now</p>
          <dl>
            {now.map((n) => (
              <div key={n.k} className="grid grid-cols-[6.5rem_1fr] gap-3 border-t border-border py-2.5 first:border-t-0">
                <dt className="text-[14px] text-muted-foreground">{n.k}</dt>
                <dd className="text-[14px] leading-snug">{n.v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 flex flex-wrap gap-5 text-[14px] font-medium">
            <a className="link-ink" href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
            <a className="link-ink" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a className="link-ink" href={email ? `mailto:${email}` : "#contact"}>Email</a>
          </p>
        </aside>
        <dl className="grid grid-cols-2 gap-4 md:col-span-5">
          {stats.map((s) => (
            <div key={s.label} className="plate flex flex-col justify-between p-5">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-[1.9rem] font-bold leading-none tracking-tight">{s.value}</dd>
              <dd className="mt-3 text-[13px] leading-snug text-muted-foreground">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
