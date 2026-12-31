import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { gsap, prefersReducedMotion, scrollToId } from "../lib/motion";
import { experience, process, services, stack, studio, work, yearsOfExperience, type WorkItem } from "../data";

/* ---------- Intro ---------- */

export function Intro() {
  const years = yearsOfExperience();
  return (
    <section className="intro wrap" aria-label="About the studio">
      <p className="intro__text">
        I'm Rohit Soni, a lead software engineer with {years} years of shipping products in India and the US. The
        studio is where I take on a few projects at a time and carry each one from first sketch to launch, then keep
        it healthy.
      </p>
    </section>
  );
}

/* ---------- Services: rows that open on tap ---------- */

export function Services() {
  const [open, setOpen] = useState<string | null>(services[0].title);
  const reduce = useReducedMotion();
  return (
    <section id="services" className="section wrap" aria-labelledby="services-title">
      <h2 id="services-title" className="section-title">
        What I build and look after
      </h2>
      <ul className="services">
        {services.map((s) => {
          const isOpen = open === s.title;
          const panelId = `svc-${s.no}`;
          return (
            <li key={s.no} className={`service ${isOpen ? "is-open" : ""}`}>
              <button
                className="service__head"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : s.title)}
              >
                <span className="service__title">{s.title}</span>
                <span className="service__lede">{s.lede}</span>
                <span className="service__sign" aria-hidden="true">
                  <i />
                  <i />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    className="service__panel"
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduce ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <ul className="service__list">
                      {s.includes.map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Work: panels that stack as you scroll ---------- */

function Waveform() {
  return (
    <div className="wave" aria-hidden="true">
      {Array.from({ length: 32 }, (_, i) => (
        <i key={i} style={{ animationDelay: `${(i * 97) % 1100}ms` }} />
      ))}
    </div>
  );
}

function Circles() {
  // Rings and points: a nod to the dashboards of India's telecom circles.
  return (
    <svg className="circles" viewBox="0 0 200 200" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx="100" cy="100" r={18 + i * 14} />
      ))}
      {Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2;
        const r = 32 + ((i * 37) % 60);
        return <circle key={`d${i}`} className="node" cx={100 + Math.cos(a) * r} cy={100 + Math.sin(a) * r} r="2.2" />;
      })}
    </svg>
  );
}

function Terraces() {
  return (
    <svg className="terraces" viewBox="0 0 240 150" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={i * 16} y={i * 18 + 12} width={240 - i * 32} height="12" rx="1" />
      ))}
    </svg>
  );
}

function WorkPanel({ item, index }: { item: WorkItem; index: number }) {
  return (
    <article className={`case case--${item.kind}`} style={{ "--i": index } as React.CSSProperties}>
      <div className="case__body">
        <p className="case__meta">
          {item.role}
          <br />
          <span className="muted">{item.year}</span>
        </p>
        <h3 className="case__title">{item.title}</h3>
        <p className="case__summary">{item.summary}</p>
        {item.facts && (
          <dl className="facts">
            {item.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.value}</dt>
                <dd>{f.label}</dd>
              </div>
            ))}
          </dl>
        )}
        <ul className="tags">
          {item.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      <div className="case__plate">
        {item.kind === "own" && <Waveform />}
        {item.kind === "career" && <Circles />}
        {item.kind === "sealed" && <Terraces />}
      </div>
    </article>
  );
}

export function Work() {
  return (
    <section id="work" className="section wrap" aria-labelledby="work-title">
      <h2 id="work-title" className="section-title">
        Selected work
      </h2>
      <div className="cases">
        {work.map((w, i) => (
          <WorkPanel key={w.no} item={w} index={i} />
        ))}
      </div>
    </section>
  );
}

/* ---------- Process: a sideways walk on desktop ---------- */

function LevelGlyph({ level }: { level: number }) {
  return (
    <svg className="glyph" viewBox="0 0 100 60" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={i * 10} y={i * 11} width={100 - i * 20} height="9" className={i === level ? "lit" : ""} />
      ))}
    </svg>
  );
}

export function Process() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const host = ref.current;
    const rail = track.current;
    if (!host || !rail) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => Math.max(0, rail.scrollWidth - window.innerWidth);
      const tween = gsap.to(rail, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: host,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: 0.8,
          pin: true,
          invalidateOnRefresh: true,
        },
      });
      return () => tween.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} id="process" className="process" aria-labelledby="process-title">
      <div className="process__head wrap">
        <h2 id="process-title" className="section-title">
          How a project runs
        </h2>
        <p className="process__note">Five steps, from the first call to the years after launch.</p>
      </div>
      <ol ref={track} className="process__rail">
        {process.map((p, i) => (
          <li key={p.no} className="step">
            <LevelGlyph level={i} />
            <span className="step__no">{i + 1}</span>
            <h3 className="step__title">{p.title}</h3>
            <p className="step__body">{p.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- About ---------- */

export function About() {
  return (
    <section id="about" className="section wrap" aria-labelledby="about-title">
      <h2 id="about-title" className="section-title">
        Who you'll work with
      </h2>
      <div className="about">
        <div className="about__copy">
          <p>
            I started writing production code in 2019, led frontend for Jio's 5G R&D team and today build web products
            for a US company. That work taught me what keeps software alive after launch: fast pages, clean code,
            careful security and someone who answers when things break.
          </p>
          <p className="muted">
            Outside my day job I build with AI, voice agents and real-time 3D, and bring the best of it into client work.
          </p>
          <div className="about__links">
            <a className="btn btn--ghost" href={studio.resume} target="_blank" rel="noopener">
              Read my résumé
            </a>
            <a className="link" href={studio.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a className="link" href={studio.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
        </div>
        <div className="about__ledger">
          <h3 className="small-head">Experience</h3>
          <ul className="ledger">
            {experience.map((e) => (
              <li key={e.company}>
                <span className="ledger__co">{e.company}</span>
                <span className="ledger__role muted">{e.role}</span>
                <span className="ledger__when muted">{e.period}</span>
              </li>
            ))}
          </ul>
          <h3 className="small-head">Tools I reach for</h3>
          <ul className="tags tags--wide">
            {stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".footer__mark > span", {
        yPercent: 40,
        opacity: 0,
        duration: 1.4,
        ease: "expo.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ".footer__mark", start: "top 90%", once: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const year = new Date().getFullYear();
  return (
    <footer ref={ref} className="footer">
      <div className="wrap footer__top">
        <div className="footer__write">
          <p className="muted">New project or a question about an old one?</p>
          <a className="link link--big" href={`mailto:${studio.email}`}>
            {studio.email}
          </a>
        </div>
        <div className="footer__cols">
          <nav aria-label="Elsewhere" className="footer__nav">
            <a href={studio.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={studio.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={studio.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="#top" onClick={(e) => { e.preventDefault(); scrollToId("top"); }}>Back to top</a>
          </nav>
          <p className="footer__notes muted">
            Build notes, short reels from each project, are coming to Instagram at {studio.instagramHandle}.
          </p>
        </div>
      </div>
      <p className="footer__mark" aria-label={studio.name}>
        <span aria-hidden="true">Rohit</span>
        <span aria-hidden="true">Soni</span>
        <span aria-hidden="true">Studio</span>
      </p>
      <div className="wrap footer__base muted">
        <span>© {year} {studio.name}. Made in India.</span>
        <span>
          Designed and built by{" "}
          <a href={studio.linkedin} target="_blank" rel="noopener noreferrer">
            Rohit Soni
          </a>
        </span>
      </div>
    </footer>
  );
}
