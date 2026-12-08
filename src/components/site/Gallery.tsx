import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { Media } from "@/data/content";

/** Full-screen viewer. Captures keys so Esc closes only the viewer, not the case-study panel behind it. */
function Lightbox({ items, index, onIndex, onClose, note }: {
  items: Media[]; index: number; onIndex: (i: number) => void; onClose: () => void; note?: string | undefined;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const item = items[index]!;
  const go = useCallback((d: number) => onIndex((index + d + items.length) % items.length), [index, items.length, onIndex]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); onClose(); }
      else if (e.key === "ArrowRight") { e.stopImmediatePropagation(); go(1); }
      else if (e.key === "ArrowLeft") { e.stopImmediatePropagation(); go(-1); }
      else if (e.key === "Tab" && ref.current) {
        e.stopImmediatePropagation();
        const f = Array.from(ref.current.querySelectorAll<HTMLElement>("button"));
        const first = f[0], last = f[f.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => { window.removeEventListener("keydown", onKey, true); prev?.focus(); };
  }, [go, onClose]);

  return createPortal(
    <div ref={ref} role="dialog" aria-modal="true" aria-label={`Screen ${index + 1} of ${items.length}`} className="fixed inset-0 z-[70] flex flex-col bg-[#081739]/[0.98] text-[#eaf0ff]">
      <div className="flex items-center justify-between px-4 py-3 font-mono text-label">
        <span>{index + 1} / {items.length}{note ? ` · ${note}` : ""}</span>
        <button data-autofocus onClick={onClose} aria-label="Close viewer" className="grid h-9 w-9 place-items-center rounded-sm border border-white/25 hover:bg-white/10">
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <img src={item.src} alt={item.alt} className="max-h-full max-w-full rounded-sm object-contain shadow-none" />
        <button onClick={() => go(-1)} aria-label="Previous screen" className="absolute left-3 grid h-10 w-10 place-items-center rounded-sm border border-white/25 bg-black/40 hover:bg-white/10">
          <ChevronLeft size={18} strokeWidth={1.5} />
        </button>
        <button onClick={() => go(1)} aria-label="Next screen" className="absolute right-3 grid h-10 w-10 place-items-center rounded-sm border border-white/25 bg-black/40 hover:bg-white/10">
          <ChevronRight size={18} strokeWidth={1.5} />
        </button>
      </div>
      <p className="mx-auto max-w-[72ch] px-4 py-4 text-center text-[14px]">{item.caption}</p>
    </div>,
    document.body,
  );
}

/** A screenshot mounted like a blueprint plate: thin outline, drafting corner marks. */
function Shot({ item, onOpen, size = "lg" }: { item: Media; onOpen: () => void; priority?: boolean; size?: "lg" | "sm" }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`plate group block w-full bg-signal/[0.04] text-left transition-colors duration-300 hover:bg-signal/[0.09] ${size === "lg" ? "p-3" : "p-2"}`}
      aria-label={`View larger: ${item.caption}`}
    >
      <span className="block overflow-hidden">
        <img
          src={item.thumb}
          alt={item.alt}
          width={960}
          height={667}
          loading="lazy"
          decoding="async"
          className="aspect-[16/11] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
      </span>
      <span aria-hidden className="absolute bottom-4 right-4 grid h-7 w-7 place-items-center rounded-sm bg-background/90 text-signal-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        <Maximize2 size={13} strokeWidth={1.5} />
      </span>
    </button>
  );
}

/** A small plate for project rows. */
export function Thumb({ item }: { item: Media }) {
  return (
    <span aria-hidden className="plate block bg-signal/[0.04] p-1.5 transition-colors duration-300 group-hover:bg-signal/[0.1]">
      <img src={item.thumb} alt="" width={960} height={667} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover object-top" />
    </span>
  );
}

/** "featured": one large screen + three small ones. "grid": every screen in two columns with captions. */
export function Gallery({ items, note, variant }: { items: Media[]; note?: string | undefined; variant: "featured" | "grid" }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <div>
      {variant === "featured" && items.length === 1 ? (
        <figure>
          <Shot item={items[0]!} onOpen={() => setOpen(0)} />
          <figcaption className="mt-2 text-[13px] text-muted-foreground">{items[0]!.caption}</figcaption>
        </figure>
      ) : variant === "featured" ? (
        <div className="grid grid-cols-12 gap-3">
          <figure className="col-span-12 md:col-span-8">
            <Shot item={items[0]!} onOpen={() => setOpen(0)} />
            <figcaption className="mt-2 text-[13px] text-muted-foreground">{items[0]!.caption}</figcaption>
          </figure>
          <div className="col-span-12 grid grid-cols-2 gap-3 md:col-span-4 md:grid-cols-1 md:content-start">
            {items.slice(1, 3).map((it, i) => (
              <Shot key={it.src} item={it} onOpen={() => setOpen(i + 1)} size="sm" />
            ))}
            <button
              type="button"
              onClick={() => setOpen(0)}
              className="col-span-2 h-10 rounded-sm border border-signal/50 text-label font-medium text-signal-ink hover:bg-signal/10 md:col-span-1"
            >
              View all {items.length} screens
            </button>
          </div>
        </div>
      ) : (
        <ul className={`grid gap-x-3 gap-y-5 ${items.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {items.map((it, i) => (
            <li key={it.src}>
              <Shot item={it} onOpen={() => setOpen(i)} size={items.length > 1 ? "sm" : "lg"} />
              <p className="mt-2 text-[13px] leading-snug text-muted-foreground">{it.caption}</p>
            </li>
          ))}
        </ul>
      )}
      {note && <p className="mt-3 font-mono text-label text-muted-foreground">{note}</p>}
      {open !== null && <Lightbox items={items} index={open} onIndex={setOpen} onClose={close} note={note} />}
    </div>
  );
}
