import { useMemo, useState } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { Check, Globe, LogIn, MessageCircle, Pencil, ShoppingCart } from "lucide-react";
import { builder } from "@/data/content";
import { SectionLabel } from "./Primitives";
import { Magnetic } from "./Polish";

/** "Plan your website": pick a type, pages and features; a wireframe assembles live; send it as a brief. */

const whole = (n: number, up: boolean) => (up ? Math.ceil(n - 0.01) : Math.floor(n + 0.01));

export function Builder() {
  const [typeId, setTypeId] = useState(builder.types[0]!.id);
  const type = builder.types.find((t) => t.id === typeId)!;
  const [pages, setPages] = useState<string[]>(type.pages);
  const [features, setFeatures] = useState<string[]>(["form"]);
  const [preview, setPreview] = useState<string>(type.pages[0]!);

  const chooseType = (id: string) => {
    const t = builder.types.find((x) => x.id === id)!;
    setTypeId(id);
    setPages(t.pages);
    setPreview(t.pages[0]!);
  };
  const togglePage = (pg: string) => {
    setPages((cur) => {
      const next = cur.includes(pg) ? cur.filter((x) => x !== pg) : [...cur, pg];
      if (!next.includes(preview)) setPreview(next[0] ?? type.pages[0]!);
      return next.length ? next : cur;
    });
  };
  const toggleFeature = (id: string) => setFeatures((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const navPages = useMemo(() => (features.includes("admin") && !pages.includes("Admin") ? [...pages, "Admin"] : pages), [pages, features]);
  const extra = pages.filter((p) => !type.pages.includes(p)).length;
  const chosen = builder.features.filter((f) => features.includes(f.id));
  const lo = whole(type.weeks[0] + extra * builder.extraPageWeeks[0] + chosen.reduce((s, f) => s + f.weeks[0], 0), false);
  const hi = whole(type.weeks[1] + extra * builder.extraPageWeeks[1] + chosen.reduce((s, f) => s + f.weeks[1], 0), true);
  const estimate = `${Math.max(1, lo)}–${Math.max(hi, lo + 1)} weeks`;

  const sendPlan = () => {
    const message = [
      "Plan from the website builder on mukuljagganath.com",
      `Type: ${type.label}`,
      `Pages: ${navPages.join(", ")}`,
      `Features: ${chosen.length ? chosen.map((f) => f.label).join(", ") : "none yet"}`,
      `Estimated timeline: ${estimate}`,
      "",
      "About my project: ",
    ].join("\n");
    window.dispatchEvent(new CustomEvent("plan:prefill", { detail: { project_type: type.projectType, timeline: estimate, message } }));
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => document.getElementById("contact-name")?.focus({ preventScroll: true }), 600);
  };

  const chip = (on: boolean) =>
    `inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 font-mono text-label transition-colors duration-150 ${on ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:border-foreground/50 hover:text-foreground"}`;

  return (
    <section id="build" aria-labelledby="build-title" className="container-site py-16 md:py-20">
      <SectionLabel n="05" title="Build" />
      <div className="grid grid-cols-12 gap-x-6 gap-y-10">
        <div className="col-span-12 lg:col-span-5">
          <h2 id="build-title" className="font-serif text-[2.5rem] leading-[1.05] md:text-h2">Need a website? Plan it in a minute.</h2>
          <p className="mt-3 max-w-[48ch] text-muted-foreground">Pick what you need and watch it take shape. Send the plan and I'll reply with next steps.</p>

          <fieldset className="mt-8">
            <legend className="label-mono text-muted-foreground">1 · What are you building?</legend>
            <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Site type">
              {builder.types.map((t) => (
                <button key={t.id} type="button" role="radio" aria-checked={t.id === typeId} onClick={() => chooseType(t.id)}
                  className={`rounded-sm border p-3 text-left transition-colors duration-150 ${t.id === typeId ? "border-signal bg-signal/10" : "border-border hover:border-foreground/50"}`}>
                  <span className="block font-medium">{t.label}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{t.blurb}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-7">
            <legend className="label-mono text-muted-foreground">2 · Pages</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {[...type.pages, ...builder.extraPages.filter((p) => !type.pages.includes(p))].map((pg) => {
                const on = pages.includes(pg);
                return (
                  <button key={pg} type="button" aria-pressed={on} onClick={() => togglePage(pg)} className={chip(on)}>
                    {on && <Check size={12} strokeWidth={2} aria-hidden />}{pg}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-7">
            <legend className="label-mono text-muted-foreground">3 · Features</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {builder.features.map((f) => {
                const on = features.includes(f.id);
                return (
                  <button key={f.id} type="button" aria-pressed={on} onClick={() => toggleFeature(f.id)} className={chip(on)}>
                    {on && <Check size={12} strokeWidth={2} aria-hidden />}{f.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-8 border-t border-foreground pt-5" aria-live="polite">
            <p className="label-mono text-muted-foreground">Estimated timeline</p>
            <p className="mt-1 font-serif text-[2.25rem] leading-none">{estimate}</p>
            <p className="mt-2 text-[13px] text-muted-foreground">{builder.note}</p>
            <div className="mt-5">
              <Magnetic>
                <button type="button" onClick={sendPlan} className="inline-flex h-11 items-center rounded-sm bg-signal px-6 font-medium text-signal-foreground hover:opacity-90">
                  Send this plan
                </button>
              </Magnetic>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-7">
          <Wireframe pages={navPages} preview={navPages.includes(preview) ? preview : navPages[0]!} onPreview={setPreview} features={features} typeId={typeId} />
        </div>
      </div>
    </section>
  );
}

/* ---------- The live wireframe ---------- */

const bar = "rounded-[2px] bg-foreground/15";
const line = "h-2 rounded-[2px] bg-foreground/10";

function Block({ children, className = "", i = 0 }: { children?: React.ReactNode; className?: string; i?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: i * 0.05 }} className={className}>
      {children}
    </motion.div>
  );
}

function Cards({ n = 6, price = false }: { n?: number; price?: boolean }) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {Array.from({ length: n }, (_, i) => (
        <Block key={i} i={i} className="rounded-sm border border-border p-2">
          <div className="aspect-[4/3] rounded-[2px] bg-foreground/[0.07]" />
          <div className={`${line} mt-2 w-4/5`} />
          {price ? <div className="mt-1.5 h-2 w-1/3 rounded-[2px] bg-signal/50" /> : <div className={`${line} mt-1.5 w-1/2`} />}
        </Block>
      ))}
    </div>
  );
}

function PageBody({ page, features, typeId }: { page: string; features: string[]; typeId: string }) {
  const has = (f: string) => features.includes(f);
  switch (page) {
    case "Home":
    case "Landing":
      return (
        <div className="space-y-4">
          <Block className="grid grid-cols-5 items-center gap-4 rounded-sm bg-foreground/[0.04] p-4">
            <div className="col-span-3 space-y-2">
              <div className={`${bar} h-5 w-11/12`} /><div className={`${bar} h-5 w-2/3`} />
              <div className={`${line} mt-3 w-full`} /><div className={`${line} w-4/5`} />
              <div className="mt-3 h-6 w-24 rounded-sm bg-signal/70" />
            </div>
            <div className="col-span-2 aspect-square rounded-sm bg-foreground/[0.08]" />
          </Block>
          {has("booking") && <Calendar />}
          <Cards n={3} price={typeId === "shop"} />
        </div>
      );
    case "Shop": case "Work": case "Services": case "Team": case "Blog":
      return <div className="space-y-3"><Block className={`${bar} h-4 w-1/3`} /><Cards n={6} price={page === "Shop"} /></div>;
    case "Product":
      return (
        <Block className="grid grid-cols-2 gap-4">
          <div className="aspect-square rounded-sm bg-foreground/[0.08]" />
          <div className="space-y-2">
            <div className={`${bar} h-5 w-3/4`} /><div className="h-3 w-1/4 rounded-[2px] bg-signal/50" />
            <div className={`${line} mt-3`} /><div className={`${line} w-5/6`} /><div className={`${line} w-2/3`} />
            <div className="mt-4 h-7 w-28 rounded-sm bg-signal/70" />
          </div>
        </Block>
      );
    case "Cart":
      return (
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2 space-y-2">
            {[0, 1, 2].map((i) => (
              <Block key={i} i={i} className="flex items-center gap-3 rounded-sm border border-border p-2">
                <div className="h-8 w-8 rounded-[2px] bg-foreground/[0.08]" /><div className={`${line} flex-1`} /><div className="h-2 w-8 rounded-[2px] bg-signal/50" />
              </Block>
            ))}
          </div>
          <Block className="space-y-2 rounded-sm border border-border p-3">
            <div className={`${line}`} /><div className={`${line} w-2/3`} />
            <div className="mt-3 h-7 rounded-sm bg-signal/70" />
            {has("payments") && <p className="font-mono text-[10px] text-muted-foreground">Card · UPI</p>}
          </Block>
        </div>
      );
    case "About":
      return <Block className="grid grid-cols-3 gap-4"><div className="aspect-[3/4] rounded-sm bg-foreground/[0.08]" /><div className="col-span-2 space-y-2"><div className={`${bar} h-5 w-1/2`} />{[1, 0.9, 1, 0.7, 0.95, 0.6].map((w, i) => <div key={i} className={line} style={{ width: `${w * 100}%` }} />)}</div></Block>;
    case "Pricing":
      return <div className="grid grid-cols-3 gap-2.5">{[0, 1, 2].map((i) => <Block key={i} i={i} className={`space-y-2 rounded-sm border p-3 ${i === 1 ? "border-signal" : "border-border"}`}><div className={`${bar} h-3 w-1/2`} /><div className={`${bar} h-6 w-2/3`} />{[0, 1, 2, 3].map((k) => <div key={k} className={`${line} w-5/6`} />)}<div className={`mt-2 h-6 rounded-sm ${i === 1 ? "bg-signal/70" : "bg-foreground/15"}`} /></Block>)}</div>;
    case "FAQ":
      return <div className="space-y-2">{[0, 1, 2, 3, 4].map((i) => <Block key={i} i={i} className="flex items-center justify-between rounded-sm border border-border px-3 py-2.5"><div className={`${line} w-2/3`} /><span className="font-mono text-[11px] text-muted-foreground">+</span></Block>)}</div>;
    case "Contact":
      return (
        <div className="space-y-3">
          {has("form") ? (
            <Block className="space-y-2 rounded-sm border border-border p-3">
              <div className="grid grid-cols-2 gap-2"><div className="h-7 rounded-sm border border-border" /><div className="h-7 rounded-sm border border-border" /></div>
              <div className="h-16 rounded-sm border border-border" /><div className="h-7 w-24 rounded-sm bg-signal/70" />
            </Block>
          ) : (
            <Block className="space-y-2"><div className={`${line} w-1/2`} /><div className={`${line} w-1/3`} /></Block>
          )}
          {has("booking") && <Calendar />}
        </div>
      );
    case "Sign in":
      return <Block className="mx-auto max-w-[220px] space-y-2 rounded-sm border border-border p-4"><div className={`${bar} mx-auto h-4 w-1/2`} /><div className="h-7 rounded-sm border border-border" /><div className="h-7 rounded-sm border border-border" /><div className="h-7 rounded-sm bg-signal/70" /></Block>;
    case "Dashboard": case "Admin":
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-2">{[0, 1, 2, 3].map((i) => <Block key={i} i={i} className="space-y-1.5 rounded-sm border border-border p-2"><div className={`${line} w-2/3`} /><div className={`${bar} h-4 w-1/2`} /></Block>)}</div>
          <Block className="rounded-sm border border-border p-3">
            <svg viewBox="0 0 300 70" className="h-16 w-full" aria-hidden><polyline points="0,58 40,50 80,54 120,36 160,40 200,22 240,28 300,10" fill="none" stroke="var(--signal)" strokeWidth="2" /></svg>
          </Block>
          {[0, 1, 2].map((i) => <Block key={i} i={i + 2} className="flex gap-3 border-b border-border py-1.5"><div className={`${line} w-1/4`} /><div className={`${line} w-1/3`} /><div className={`${line} ml-auto w-1/6`} /></Block>)}
        </div>
      );
    default: // Settings and anything else: a simple form
      return <div className="space-y-2.5">{[0, 1, 2, 3].map((i) => <Block key={i} i={i} className="grid grid-cols-3 items-center gap-3"><div className={`${line}`} /><div className="col-span-2 h-7 rounded-sm border border-border" /></Block>)}</div>;
  }
}

function Calendar() {
  return (
    <Block className="rounded-sm border border-border p-3">
      <div className="mb-2 flex justify-between"><div className={`${line} w-1/4`} /><span className="font-mono text-[10px] text-muted-foreground">Book a slot</span></div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 14 }, (_, i) => <div key={i} className={`h-5 rounded-[2px] ${i === 9 ? "bg-signal/70" : "bg-foreground/[0.07]"}`} />)}
      </div>
    </Block>
  );
}

function Wireframe({ pages, preview, onPreview, features, typeId }: { pages: string[]; preview: string; onPreview: (p: string) => void; features: string[]; typeId: string }) {
  const has = (f: string) => features.includes(f);
  const slug = preview === pages[0] ? "" : preview.toLowerCase().replace(/\s+/g, "-");
  return (
    <figure className="lg:sticky lg:top-24">
      <div className="overflow-hidden rounded-sm border border-foreground/70 bg-background">
        <div className="flex items-center gap-3 border-b border-border px-3 py-2">
          <span className="flex-1 truncate rounded-sm bg-foreground/[0.05] px-2 py-1 font-mono text-[11px] text-muted-foreground">yourbrand.com/{slug}</span>
          {has("cms") && <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground"><Pencil size={11} strokeWidth={1.5} aria-hidden />Editable</span>}
        </div>
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1 border-b border-border px-3 py-2">
          <span className="mr-2 h-4 w-14 rounded-[2px] bg-foreground/70" aria-hidden />
          {pages.map((pg) => (
            <button key={pg} type="button" onClick={() => onPreview(pg)} aria-pressed={pg === preview}
              className={`rounded-sm px-2 py-1 font-mono text-[11px] transition-colors ${pg === preview ? "bg-signal/15 text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {pg}
            </button>
          ))}
          <span className="ml-auto flex items-center gap-2 text-muted-foreground" aria-hidden>
            {has("i18n") && <span className="inline-flex items-center gap-0.5 font-mono text-[10px]"><Globe size={12} strokeWidth={1.5} />EN</span>}
            {(has("payments") || typeId === "shop") && <ShoppingCart size={13} strokeWidth={1.5} />}
            {has("accounts") && <LogIn size={13} strokeWidth={1.5} />}
          </span>
        </div>
        <div className="relative min-h-[360px] p-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={preview + features.join() + typeId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <PageBody page={preview} features={features} typeId={typeId} />
            </motion.div>
          </AnimatePresence>
          {has("ai") && (
            <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-signal text-signal-foreground" aria-hidden>
              <MessageCircle size={16} strokeWidth={1.75} />
            </motion.span>
          )}
        </div>
      </div>
      <figcaption className="mt-2 font-mono text-label text-muted-foreground">Live wireframe · click a page in the menu to preview it</figcaption>
    </figure>
  );
}
