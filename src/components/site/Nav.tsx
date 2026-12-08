import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { profile } from "@/data/content";
import { useFocusTrap, useTheme } from "./hooks";
import { Magnetic } from "./Polish";

const links = ["Work", "Experience", "Research", "Stack", "Build", "Contact"];

/** Which section is in the middle of the screen, so the nav pill can follow it. */
function useActiveSection() {
  const [active, setActive] = useState("top");
  useEffect(() => {
    const ids = ["top", ...links.map((l) => l.toLowerCase())];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return active;
}

export function Nav() {
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useFocusTrap(sheet, open, close);

  const active = useActiveSection();

  return (
    <header className="pointer-events-none sticky top-0 z-30 pt-3 md:pt-4">
      <nav aria-label="Primary" className="pointer-events-auto mx-auto flex w-fit max-w-[calc(100%-1.5rem)] items-center gap-1 rounded-full border border-[var(--card-edge)] bg-[var(--card)] p-1.5 shadow-[0_10px_30px_-12px_rgb(var(--shadow)/0.25)] backdrop-blur-md">
        <a href="#top" aria-label={`${profile.name}, back to top`} className="relative rounded-full px-4 py-2 text-[15px] font-semibold">
          {active === "top" && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
          <span className={`relative ${active === "top" ? "text-background" : ""}`}>Mukul</span>
        </a>
        <ul className="hidden items-center md:flex">
          {links.map((l) => {
            const id = l.toLowerCase();
            return (
              <li key={l}>
                <a href={`#${id}`} className="relative block rounded-full px-4 py-2 text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground">
                  {active === id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <span className={`relative ${active === id ? "text-background" : ""}`}>{l}</span>
                </a>
              </li>
            );
          })}
        </ul>
        <button
          onClick={(e) => toggle(e)}
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {dark ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
        </button>
        <Magnetic className="hidden sm:inline-flex">
          <a href="#contact" className="inline-flex h-9 items-center rounded-full bg-signal px-4 text-[14px] font-semibold text-signal-foreground hover:opacity-90">
            Hire me
          </a>
        </Magnetic>
        <button
          className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-muted md:hidden"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <Menu size={16} strokeWidth={1.75} />
        </button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={sheet}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto fixed inset-0 z-50 bg-background md:hidden"
          >
            <div className="container-site flex h-16 items-center justify-between border-b border-border">
              <span className="text-[15px] font-semibold">Mukul</span>
              <button aria-label="Close menu" onClick={close} className="grid h-9 w-9 place-items-center rounded-sm border border-border">
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
            <ul className="container-site">
              {links.map((l) => (
                <li key={l} className="border-b border-border">
                  <a href={`#${l.toLowerCase()}`} onClick={close} className="flex items-baseline gap-4 py-5 font-serif text-h3">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
            <div className="container-site pt-6">
              <a href="#contact" onClick={close} className="flex h-12 items-center justify-center rounded-full bg-signal font-medium text-signal-foreground">Hire me</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
