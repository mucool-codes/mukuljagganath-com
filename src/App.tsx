import { useCallback, useEffect, useState } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import type { LensId } from "@/data/content";
import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { Work, Drawer } from "@/components/site/Work";
import { Experience, Footer, Research, Stack } from "@/components/site/Sections";
import { Contact } from "@/components/site/Contact";
import { Builder } from "@/components/site/Builder";
import { Intro } from "@/components/site/Polish";

const isLens = (v: string | null): v is LensId => v === "sde" || v === "backend" || v === "aiml";
const initialLens = (): LensId => {
  const q = new URLSearchParams(location.search).get("lens");
  return isLens(q) ? q : "sde";
};

export function App() {
  const [lens, setLensState] = useState<LensId>(initialLens);
  const [open, setOpen] = useState<string | null>(null);
  const close = useCallback(() => setOpen(null), []);

  const setLens = (l: LensId) => {
    setLensState(l);
    const u = new URL(location.href);
    if (l === "sde") u.searchParams.delete("lens");
    else u.searchParams.set("lens", l);
    history.replaceState(history.state, "", u);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable) return;
      const el = document.getElementById("contact-name");
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ block: "center" });
      el.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-background focus:p-2">
        Skip to content
      </a>
      <Intro />
      <Nav />
      <main id="main">
        <Hero lens={lens} setLens={setLens} />
        <Work lens={lens} onOpen={setOpen} />
        <Experience />
        <Research onOpen={setOpen} />
        <Stack lens={lens} />
        <Builder />
        <Contact />
      </main>
      <Footer />
      <Drawer id={open} onClose={close} />
    </MotionConfig></LazyMotion>
  );
}
