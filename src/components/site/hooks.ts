import { useEffect, useState } from "react";
import { profile } from "@/data/content";
import { inkThemeSwitch } from "./Polish";

/** Email assembled at runtime so the address never sits in the HTML source. */
export function useEmail() {
  const [email, setEmail] = useState("");
  useEffect(() => setEmail(`${profile.emailUser}@${profile.emailDomain}`), []);
  return email;
}

function safeGet(k: string) {
  try { return localStorage.getItem(k); } catch { return null; }
}
function safeSet(k: string, v: string) {
  try { localStorage.setItem(k, v); } catch { /* private mode */ }
}

export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      if (safeGet("theme")) return;
      document.documentElement.classList.toggle("dark", e.matches);
      setDark(e.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const toggle = (e?: React.MouseEvent) => {
    const next = !dark;
    inkThemeSwitch(e, () => {
      document.documentElement.classList.toggle("dark", next);
      safeSet("theme", next ? "dark" : "light");
    });
    setDark(next);
  };
  return { dark, toggle };
}

/** Traps Tab focus inside a container, closes on Escape, restores focus on close. */
export function useFocusTrap(ref: React.RefObject<HTMLElement | null>, active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const prev = document.activeElement as HTMLElement | null;
    const sel = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';
    const t = setTimeout(() => {
      const el = ref.current;
      (el?.querySelector<HTMLElement>(sel) ?? el)?.focus();
    }, 30);
    const onKey = (e: KeyboardEvent) => {
      const el = ref.current;
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key !== "Tab" || !el) return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(sel));
      if (!items.length) return;
      const first = items[0]!, last = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    const sw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${sw}px`;
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      prev?.focus();
    };
  }, [active, onClose, ref]);
}
