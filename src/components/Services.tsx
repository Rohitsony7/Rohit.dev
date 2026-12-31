import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion, scrollToId } from "../lib/motion";
import { services, type Service } from "../data/studio";
import { Magnetic } from "./Magnetic";

/** Line drawings, one per service. They draw themselves once when the panel arrives. */
function Mark({ kind }: { kind: Service["mark"] }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.2, vectorEffect: "non-scaling-stroke" as const };
  return (
    <svg className="mark" viewBox="0 0 200 200" aria-hidden="true">
      {kind === "cube" && (
        <g {...common}>
          <path d="M100 30 L160 64 L160 136 L100 170 L40 136 L40 64 Z" />
          <path d="M40 64 L100 98 L160 64 M100 98 L100 170" />
          <path d="M70 47 L130 81 L130 153 M130 81 L70 115 L70 153 M70 115 L40 98" opacity="0.35" />
        </g>
      )}
      {kind === "grid" && (
        <g {...common}>
          <rect x="34" y="40" width="132" height="120" rx="10" />
          <path d="M34 66 H166 M78 66 V160" />
          <path d="M94 136 V118 M112 136 V100 M130 136 V110 M148 136 V88" strokeWidth="5" strokeLinecap="round" />
          <path d="M46 84 H66 M46 100 H66 M46 116 H62" opacity="0.5" />
        </g>
      )}
      {kind === "globe" && (
        <g {...common}>
          <circle cx="100" cy="100" r="66" />
          <ellipse cx="100" cy="100" rx="30" ry="66" />
          <path d="M34 100 H166 M44 66 H156 M44 134 H156" opacity="0.6" />
          <path d="M60 150 Q100 60 150 70" strokeDasharray="3 5" />
          <circle cx="150" cy="70" r="4" fill="currentColor" />
        </g>
      )}
      {kind === "shield" && (
        <g {...common}>
          <path d="M100 30 L156 52 V100 C156 136 132 158 100 172 C68 158 44 136 44 100 V52 Z" />
          <path d="M100 52 L136 66 V100 C136 124 120 140 100 150" opacity="0.4" />
          <rect x="84" y="94" width="32" height="28" rx="4" />
          <path d="M90 94 V84 A10 10 0 0 1 110 84 V94" />
        </g>
      )}
      {kind === "pulse" && (
        <g {...common}>
          <circle cx="100" cy="100" r="66" opacity="0.35" />
          <path d="M28 104 H70 L82 74 L98 136 L114 86 L124 104 H172" />
          <path d="M150 52 A66 66 0 0 1 166 100" />
          <path d="M160 46 L150 52 L156 62" />
        </g>
      )}
    </svg>
  );
}

export function pickService(chip: string) {
  window.dispatchEvent(new CustomEvent("pick-service", { detail: chip }));
  scrollToId("contact");
}

export function Services() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      el.querySelectorAll<SVGSVGElement>(".mark").forEach((svg) => {
        const paths = svg.querySelectorAll<SVGGeometryElement>("path, circle, ellipse, rect");
        paths.forEach((p) => {
          const len = p.getTotalLength?.() ?? 400;
          p.style.strokeDasharray = p.getAttribute("stroke-dasharray") ? "" : `${len}`;
          if (!p.getAttribute("stroke-dasharray")) p.style.strokeDashoffset = `${len}`;
        });
        gsap.to(paths, {
          strokeDashoffset: 0,
          duration: 1.6,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: svg, start: "top 80%", once: true },
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="services" className="section wrap" aria-labelledby="services-title">
      <header className="head">
        <h2 id="services-title" className="title">
          Services
        </h2>
        <p className="head__aside">
          One person from design to launch to the years after it, so nothing gets lost between agencies.
        </p>
      </header>
      <div className="svc">
        {services.map((s, i) => (
          <article key={s.id} id={s.id} className="svc__card" style={{ "--i": i } as React.CSSProperties}>
            <div className="svc__main">
              <h3 className="svc__name">{s.name}</h3>
              <p className="svc__line">{s.line}</p>
              <p className="svc__for">
                <span>For</span> {s.forWho}
              </p>
            </div>
            <div className="svc__side">
              <Mark kind={s.mark} />
              <div className="svc__inc">
                <h4>What's included</h4>
                <ul>
                  {s.includes.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
              <Magnetic>
                <a
                  className="btn btn--ink"
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    pickService(s.chip);
                  }}
                >
                  Start a project
                  <span className="sr-only"> for {s.name.toLowerCase()}</span>
                </a>
              </Magnetic>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
