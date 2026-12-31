import { useCallback, useEffect, useState } from "react";
import { Nav } from "./Nav";
import { Hero } from "./Hero";
import { Marquee } from "./Marquee";
import { Services } from "./Services";
import { Figures, Founder, Process, Statement, Work } from "./Sections";
import { Contact } from "./Contact";
import { Footer } from "./Footer";
import { ScrollTrigger, gsap, prefersReducedMotion, startSmoothScroll } from "../lib/motion";

/** Section titles lean with scroll speed, then settle when scrolling stops. */
function useScrollLean() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = document.documentElement;
    const set = gsap.quickTo(root, "--lean", { duration: 0.5, ease: "power3.out" });
    const st = ScrollTrigger.create({
      onUpdate: (self) => set(gsap.utils.clamp(-10, 10, self.getVelocity() / -260)),
    });
    let idle = 0;
    const settle = () => {
      window.clearTimeout(idle);
      idle = window.setTimeout(() => set(0), 120);
    };
    window.addEventListener("scroll", settle, { passive: true });
    return () => {
      st.kill();
      window.removeEventListener("scroll", settle);
    };
  }, []);
}

export default function App() {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  useScrollLean();
  useEffect(() => {
    startSmoothScroll();
    const t = window.setTimeout(() => setReady(true), 2200);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("is-ready", ready);
  }, [ready]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero onReady={onReady} />
        <Marquee />
        <Services />
        <Statement />
        <Work />
        <Figures />
        <Process />
        <Founder />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
