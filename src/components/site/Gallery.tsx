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
    <div ref={ref} role="dialog" aria-modal="true" aria-label={`Screen ${index + 1} of ${items.length}`} className="fixed inset-0 z-[70] flex flex-col bg-[#0e0e0c]/[0.98] text-[#edebe4]">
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

/** A screenshot inside a quiet browser frame: three dots, the screen's name, then the image. */
function Shot({ item, onOpen, priority, size = "lg" }: { item: Media; onOpen: () => void; priority?: boolean; size?: "lg" | "sm" }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative block w-full overflow-hidden rounded-[6px] border border-border bg-background text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-foreground/40 focus-visible:-translate-y-0.5"
      aria-label={`View larger: ${item.caption}`}
    >
      <span aria-hidden className={`flex items-center gap-1.5 border-b border-border bg-muted ${size === "lg" ? "h-7 px-3" : "h-5 px-2"}`}>
        <i className="h-1.5 w-1.5 rounded-full bg-foreground/25" />
        <i className="h-1.5 w-1.5 rounded-full bg-foreground/25" />
        <i className="h-1.5 w-1.5 rounded-full bg-foreground/25" />
        {size === "lg" && <span className="ml-2 truncate font-mono text-[11px] text-muted-foreground">{item.label}</span>}
      </span>
      <img
        src={item.thumb}
        alt={item.alt}
        width={960}
        height={667}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="aspect-[16/11] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      />
      <span aria-hidden className="absolute bottom-2 right-2 grid h-7 w-7 place-items-center rounded-sm border border-border bg-background/90 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        <Maximize2 size={13} strokeWidth={1.5} />
      </span>
    </button>
  );
}

/** A small framed preview for project rows. */
export function Thumb({ item }: { item: Media }) {
  return (
    <span aria-hidden className="block overflow-hidden rounded-[5px] border border-border bg-background transition-[border-color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:border-foreground/40">
      <span className="flex h-4 items-center gap-1 border-b border-border bg-muted px-1.5">
        <i className="h-1 w-1 rounded-full bg-foreground/25" /><i className="h-1 w-1 rounded-full bg-foreground/25" /><i className="h-1 w-1 rounded-full bg-foreground/25" />
      </span>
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
              className="col-span-2 h-9 rounded-sm border border-border font-mono text-label text-muted-foreground hover:text-foreground md:col-span-1"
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
