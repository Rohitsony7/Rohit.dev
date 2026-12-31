import { services, type Service } from "../data/studio";
import { scrollToId } from "../lib/motion";
import { Label } from "./Kinetic";

/** Line drawings, one per service. */
function Mark({ kind }: { kind: Service["mark"] }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, vectorEffect: "non-scaling-stroke" as const };
  return (
    <svg className="mark" viewBox="0 0 200 200" aria-hidden="true">
      {kind === "cube" && (
        <g {...common}>
          <path d="M100 30 L160 64 L160 136 L100 170 L40 136 L40 64 Z" />
          <path d="M40 64 L100 98 L160 64 M100 98 L100 170" />
        </g>
      )}
      {kind === "grid" && (
        <g {...common}>
          <rect x="34" y="40" width="132" height="120" rx="12" />
          <path d="M34 68 H166 M80 68 V160" />
          <path d="M100 138 V118 M120 138 V100 M140 138 V110" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {kind === "globe" && (
        <g {...common}>
          <circle cx="100" cy="100" r="66" />
          <ellipse cx="100" cy="100" rx="30" ry="66" />
          <path d="M34 100 H166" />
        </g>
      )}
      {kind === "shield" && (
        <g {...common}>
          <path d="M100 30 L156 52 V100 C156 136 132 158 100 172 C68 158 44 136 44 100 V52 Z" />
          <rect x="84" y="94" width="32" height="28" rx="4" />
          <path d="M90 94 V84 A10 10 0 0 1 110 84 V94" />
        </g>
      )}
      {kind === "pulse" && (
        <g {...common}>
          <circle cx="100" cy="100" r="66" />
          <path d="M40 104 H74 L86 76 L100 132 L114 88 L124 104 H160" />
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
  return (
    <section id="services" className="section" aria-labelledby="services-title">
      <div className="wrap sec-head">
        <Label n="01">Services</Label>
        <div className="sec-head__main">
          <h2 id="services-title" className="title skew">
            <span>Five services.</span>
            <span>One studio.</span>
          </h2>
          <p className="sec-head__text">
            From the first sketch to the years after launch, one studio carries the whole job, so nothing gets lost between agencies.
          </p>
        </div>
      </div>
      <div className="wrap">
        <ul className="cards">
          {services.map((s, i) => (
            <li className="card" id={s.id} key={s.id}>
              <div className="card__top">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span>{s.chip}</span>
              </div>
              <Mark kind={s.mark} />
              <h3 className="card__name">{s.name}</h3>
              <p className="card__line">{s.line}</p>
              <ul className="tags" aria-label="What's included">
                {s.includes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p className="card__for">
                <span>For</span> {s.forWho}
              </p>
              <button type="button" className="card__go" onClick={() => pickService(s.chip)}>
                Start a project<span className="sr-only"> for {s.name}</span> <span aria-hidden="true">→</span>
              </button>
            </li>
          ))}
          <li className="card card--cta">
            <p className="card__cta-text">Not sure which one you need?</p>
            <p className="card__line">Tell us what you're building. We'll suggest the right mix and a clear quote.</p>
            <button type="button" className="btn btn--accent btn--lg" onClick={() => pickService("Not sure yet")}>
              Talk it through <span aria-hidden="true">→</span>
            </button>
          </li>
        </ul>
      </div>
    </section>
  );
}
