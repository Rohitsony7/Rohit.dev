import { useCallback, useEffect, useState } from "react";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Experience, Footer, Process, Statement, Toolkit, Work } from "./components/Sections";
import { Contact } from "./components/Contact";
import { Services } from "./components/Services";
import { ScrollTrigger, startSmoothScroll } from "./lib/motion";

export default function App() {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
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
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero onReady={onReady} />
        <Services />
        <Statement />
        <Work />
        <Process />
        <Experience />
        <Toolkit />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
