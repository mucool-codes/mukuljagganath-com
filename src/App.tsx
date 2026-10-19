import { useCallback, useEffect, useState } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { projects, type LensId } from "@/data/content";
import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { Work, Drawer } from "@/components/site/Work";
import { Experience, Footer, Research, Stack } from "@/components/site/Sections";
import { Contact } from "@/components/site/Contact";

const isLens = (v: string | null): v is LensId => v === "sde" || v === "backend" || v === "aiml";
const initialLens = (): LensId => {
  const q = new URLSearchParams(location.search).get("lens");
  return isLens(q) ? q : "sde";
};

const initialProject = (): string | null => {
  const q = new URLSearchParams(location.search).get("project");
  return q && projects.some((p) => p.id === q) ? q : null;
};

/** Keeps ?project= in the address bar so a case study can be shared as a link. */
function setProjectParam(id: string | null) {
  const u = new URL(location.href);
  if (id) u.searchParams.set("project", id);
  else u.searchParams.delete("project");
  history.replaceState(history.state, "", u);
}

export function App() {
  const [lens, setLensState] = useState<LensId>(initialLens);
  const [open, setOpenState] = useState<string | null>(initialProject);
  const setOpen = useCallback((id: string) => { setOpenState(id); setProjectParam(id); }, []);
  const close = useCallback(() => { setOpenState(null); setProjectParam(null); }, []);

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
      <Nav />
      <main id="main">
        <Hero lens={lens} setLens={setLens} />
        <Work lens={lens} onOpen={setOpen} />
        <Experience />
        <Research onOpen={setOpen} />
        <Stack lens={lens} />
        <Contact />
      </main>
      <Footer />
      <Drawer id={open} onClose={close} />
    </MotionConfig></LazyMotion>
  );
}
