import { useCallback, useEffect, useState } from "react";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { About, Footer, Intro, Process, Services, Work } from "./components/Sections";
import { Contact } from "./components/Contact";
import { ScrollTrigger, startSmoothScroll } from "./lib/motion";

export default function App() {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    startSmoothScroll();
    // Never keep the curtain up for long, even if 3D is slow to start.
    const fallback = window.setTimeout(() => setReady(true), 2500);
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    return () => window.clearTimeout(fallback);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("is-ready", ready);
  }, [ready]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="curtain" aria-hidden="true">
        <span className="curtain__mark">Rohit Soni Studio</span>
      </div>
      <Nav />
      <main id="main">
        <Hero onReady={onReady} />
        <Intro />
        <Services />
        <Work />
        <Process />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
