import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, isLowPower, prefersReducedMotion, scrollToId } from "../lib/motion";
import { services as layers, studio } from "../data/studio";
import { resumeData } from "../data/resume";
import { Magnetic } from "./Magnetic";

export function Hero({ onReady }: { onReady: () => void }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [webgl, setWebgl] = useState(true);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = canvas.current;
    const host = section.current;
    if (!el || !host) return;
    let stack: import("../three/Stack").Stack | null = null;
    let disposed = false;
    const cleanups: (() => void)[] = [];

    import("../three/Stack")
      .then(({ Stack }) => {
        if (disposed) return;
        const wide = () => window.innerWidth >= 1024;
        try {
          stack = new Stack({
            canvas: el,
            reducedMotion: prefersReducedMotion(),
            lowPower: isLowPower(),
            onReady,
            onAnchors: (pts) => {
              const showTags = wide();
              pts.forEach((p, i) => {
                const tag = tagRefs.current[i];
                if (!tag) return;
                tag.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
                tag.dataset.on = showTags && p.visible ? "1" : "0";
              });
            },
          });
        } catch {
          setWebgl(false);
          onReady();
          return;
        }
        const s = stack;
        const range = (p: number, a: number, b: number) => gsap.utils.clamp(0, 1, (p - a) / (b - a));

        const st = ScrollTrigger.create({
          trigger: host,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            const p = self.progress;
            const open = range(p, 0.18, 0.55);
            s.setExplode(open);
            s.setTurn(open * 0.55);
            s.setShift(wide() ? gsap.utils.interpolate(1.55, -2.2, open) : 0);
            const idx = p < 0.36 ? -1 : Math.min(layers.length - 1, Math.floor((p - 0.36) / 0.11));
            setActive(idx);
            host.style.setProperty("--open", open.toFixed(3));
          },
        });
        cleanups.push(() => st.kill());
        s.setShift(wide() ? gsap.utils.interpolate(1.55, -2.2, range(st.progress, 0.18, 0.55)) : 0);

        const onResize = () => {
          s.resize();
          ScrollTrigger.refresh();
        };
        window.addEventListener("resize", onResize);
        cleanups.push(() => window.removeEventListener("resize", onResize));

        if (window.matchMedia("(pointer: fine)").matches) {
          const onMove = (e: PointerEvent) =>
            s.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
          window.addEventListener("pointermove", onMove, { passive: true });
          cleanups.push(() => window.removeEventListener("pointermove", onMove));
        }

        let onScreen = true;
        const sync = () => (onScreen && !document.hidden ? s.start() : s.stop());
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
      stack?.dispose();
    };
  }, [onReady]);

  // Load-in for the name, then the copy hands over to the layer list on scroll.
  useEffect(() => {
    const host = section.current;
    if (!host) return;
    const ctx = gsap.context(() => {
      const still = prefersReducedMotion();
      if (!still) {
        gsap
          .timeline({ delay: 0.25 })
          .from(".intro__name .char", { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.035 })
          .from(".intro__line, .intro__actions, .intro__meta", { opacity: 0, y: 12, duration: 0.9, ease: "power3.out", stagger: 0.07 }, 0.55);
      }
      gsap
        .timeline({ scrollTrigger: { trigger: host, start: "top top", end: "bottom bottom", scrub: still ? true : 0.5 } })
        .to(".intro", { opacity: 0, y: -40, ease: "none", duration: 0.16 }, 0.14)
        .fromTo(".layers", { opacity: 0, y: 30 }, { opacity: 1, y: 0, ease: "none", duration: 0.12 }, 0.3)
        .to(".layers", { opacity: 0, ease: "none", duration: 0.06 }, 0.94);
    }, host);
    return () => ctx.revert();
  }, []);

  const name = studio.name.split(" ");

  return (
    <section ref={section} id="top" className="stage" aria-label="Introduction">
      <div className="stage__sticky">
        {webgl ? <canvas ref={canvas} className="stage__canvas" aria-hidden="true" /> : <div className="stage__fallback" aria-hidden="true" />}

        <div className="stage__tags" aria-hidden="true">
          {layers.map((l, i) => (
            <span key={l.name} ref={(n) => (tagRefs.current[i] = n)} className={`tag ${active === i ? "is-on" : ""}`}>
              <i />
              {l.name}
            </span>
          ))}
        </div>

        <div className="intro">
          <h1 className="intro__name" aria-label={studio.name}>
            {name.map((word) => (
              <span className="word" key={word} aria-hidden="true">
                {word.split("").map((c, i) => (
                  <span className="char" key={i}>
                    {c}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <div className="intro__foot">
            <p className="intro__line">
              A studio from India that designs, builds and runs websites and software for businesses worldwide.
            </p>
            <div className="intro__actions">
              <Magnetic>
                <a className="btn btn--ink" href="#contact" onClick={(e) => { e.preventDefault(); scrollToId("contact"); }}>
                  Start a project
                </a>
              </Magnetic>
              <a className="btn btn--line" href="#services" onClick={(e) => { e.preventDefault(); scrollToId("services"); }}>
                See services
              </a>
            </div>
          </div>
          <p className="intro__meta">
            Founded by {studio.founder} in {resumeData.location}
          </p>
        </div>

        <div className="layers">
          <h2 className="layers__title">Five services, one studio.</h2>
          <ol className="layers__list">
            {layers.map((l, i) => (
              <li key={l.name} className={active === i ? "is-on" : ""}>
                <h3>{l.name}</h3>
                <div className="layers__more">
                  <div>
                    <p>{l.line}</p>
                    <ul>
                      {l.includes.slice(0, 3).map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
