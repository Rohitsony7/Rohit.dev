import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, isLowPower, prefersReducedMotion, scrollToId } from "../lib/motion";
import { Magnetic } from "./Magnetic";

export function Hero({ onReady }: { onReady: () => void }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [webgl, setWebgl] = useState(true);

  // 3D scene: loaded on its own so the text shows first.
  useEffect(() => {
    const el = canvas.current;
    const host = section.current;
    if (!el || !host) return;

    let well: import("../three/Stepwell").Stepwell | null = null;
    let disposed = false;
    const cleanups: (() => void)[] = [];

    import("../three/Stepwell")
      .then(({ Stepwell }) => {
        if (disposed) return;
        try {
          well = new Stepwell({
            canvas: el,
            reducedMotion: prefersReducedMotion(),
            lowPower: isLowPower(),
            onReady,
          });
        } catch {
          setWebgl(false);
          onReady();
          return;
        }
        const w = well;

        const st = ScrollTrigger.create({
          trigger: host,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => w.setProgress(self.progress),
        });
        cleanups.push(() => st.kill());

        const onResize = () => w.resize();
        window.addEventListener("resize", onResize);
        cleanups.push(() => window.removeEventListener("resize", onResize));

        if (window.matchMedia("(pointer: fine)").matches) {
          const onMove = (e: PointerEvent) =>
            w.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
          window.addEventListener("pointermove", onMove, { passive: true });
          cleanups.push(() => window.removeEventListener("pointermove", onMove));
        }

        // Render only while the hero is on screen and the tab is visible.
        let onScreen = true;
        const sync = () => (onScreen && !document.hidden ? w.start() : w.stop());
        const io = new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
          sync();
        });
        io.observe(host);
        document.addEventListener("visibilitychange", sync);
        cleanups.push(() => {
          io.disconnect();
          document.removeEventListener("visibilitychange", sync);
        });
        sync();
      })
      .catch(() => {
        setWebgl(false);
        onReady();
      });

    return () => {
      disposed = true;
      cleanups.forEach((c) => c());
      well?.dispose();
    };
  }, [onReady]);

  // The one orchestrated moment: terraced lines open out on load, then the copy
  // gives way to the descent as you scroll.
  useEffect(() => {
    const host = section.current;
    if (!host) return;
    const ctx = gsap.context(() => {
      const still = prefersReducedMotion();
      if (!still) {
        const tl = gsap.timeline({ delay: 0.3 });
        tl.from(".hero__line > span", { yPercent: 105, duration: 1.3, ease: "expo.out", stagger: 0.1 })
          .fromTo(".hero__title", { "--w": 75 }, { "--w": 100, duration: 1.8, ease: "expo.inOut" }, 0)
          .from(".hero__lede, .hero__actions", { opacity: 0, y: 14, duration: 1, ease: "power3.out", stagger: 0.08 }, 0.8);
      }

      gsap
        .timeline({
          scrollTrigger: { trigger: host, start: "top top", end: "bottom bottom", scrub: still ? true : 0.6 },
        })
        .to(".hero__copy", { opacity: 0, y: -60, ease: "none", duration: 0.28 }, 0.04)
        .fromTo(".hero__layers", { opacity: 0, y: 40 }, { opacity: 1, y: 0, ease: "none", duration: 0.2 }, 0.5)
        .to(".hero__layers", { opacity: 0, y: -30, ease: "none", duration: 0.15 }, 0.86);
    }, host);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={section} id="top" className="hero" aria-label="Introduction">
      <div className="hero__stage">
        {webgl ? (
          <canvas ref={canvas} className="hero__canvas" aria-hidden="true" />
        ) : (
          <div className="hero__fallback" aria-hidden="true" />
        )}
        <div className="hero__vignette" aria-hidden="true" />

        <div className="hero__copy">
          <h1 className="hero__title">
            <span className="hero__line"><span>Websites people</span></span>
            <span className="hero__line"><span>remember.</span></span>
            <span className="hero__line"><span>Software that</span></span>
            <span className="hero__line"><span>keeps running.</span></span>
          </h1>
          <div className="hero__foot">
            <p className="hero__lede">
              Rohit Soni Studio designs, builds and looks after websites and software for businesses worldwide. One
              engineer from India, the whole job.
            </p>
            <div className="hero__actions">
              <Magnetic>
                <a className="btn btn--solid" href="#contact" onClick={(e) => { e.preventDefault(); scrollToId("contact"); }}>
                  Start a project
                </a>
              </Magnetic>
              <a className="btn btn--ghost" href="#services" onClick={(e) => { e.preventDefault(); scrollToId("services"); }}>
                See services
              </a>
            </div>
          </div>
        </div>

        <p className="hero__layers">
          Every build is made in layers, from the first step down to the water.
        </p>
      </div>
    </section>
  );
}
