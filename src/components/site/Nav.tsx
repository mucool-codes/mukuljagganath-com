import { useRef, useState, useCallback } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { profile } from "@/data/content";
import { useFocusTrap, useTheme } from "./hooks";
import { Magnetic } from "./Polish";

const links = ["Work", "Experience", "Research", "Stack", "Build", "Contact"];

export function Nav() {
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useFocusTrap(sheet, open, close);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <nav aria-label="Primary" className="container-site flex h-16 items-center justify-between">
        <a href="#top" className="flex items-baseline gap-3" aria-label={`${profile.name}, back to top`}>
          <span className="font-mono text-[15px] font-medium tracking-tight">{profile.monogram}</span>
          <span className="hidden font-serif text-[19px] leading-none lg:inline">Mukul Jagganath</span>
        </a>
        <ul className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <li key={l}>
              <a href={`#${l.toLowerCase()}`} className="label-mono text-muted-foreground transition-colors hover:text-foreground">{l}</a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => toggle(e)}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            className="grid h-9 w-9 place-items-center rounded-sm border border-border hover:bg-muted"
          >
            {dark ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
          </button>
          <Magnetic className="hidden sm:inline-flex">
            <a href="#contact" className="inline-flex h-9 items-center rounded-sm bg-signal px-4 text-[14px] font-medium text-signal-foreground hover:opacity-90">
              Hire me
            </a>
          </Magnetic>
          <button
            className="grid h-9 w-9 place-items-center rounded-sm border border-border md:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu size={16} strokeWidth={1.5} />
          </button>
        </div>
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
            className="fixed inset-0 z-50 bg-background md:hidden"
          >
            <div className="container-site flex h-16 items-center justify-between border-b border-border">
              <span className="font-mono text-[15px] font-medium">{profile.monogram}</span>
              <button aria-label="Close menu" onClick={close} className="grid h-9 w-9 place-items-center rounded-sm border border-border">
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
            <ul className="container-site">
              {links.map((l, i) => (
                <li key={l} className="border-b border-border">
                  <a href={`#${l.toLowerCase()}`} onClick={close} className="flex items-baseline gap-4 py-5 font-serif text-h3">
                    <span className="label-mono text-muted-foreground">0{i + 1}</span>{l}
                  </a>
                </li>
              ))}
            </ul>
            <div className="container-site pt-6">
              <a href="#contact" onClick={close} className="flex h-11 items-center justify-center rounded-sm bg-signal font-medium text-signal-foreground">Hire me</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
