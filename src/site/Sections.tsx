import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { resumeData, totalExperience } from "../data/resume";
import { builds, links, process, services, studio, waLink, type Build } from "../data/studio";
import { Label } from "./Kinetic";

const ease = [0.16, 1, 0.3, 1] as const;

/* ---------- Statement: words fill in as you read ---------- */

export function Statement() {
  const ref = useRef<HTMLElement>(null);
  const text = `We take on a few projects at a time and carry each one from the first sketch to launch. Then we stay on to keep it fast, safe and up to date.`;
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".statement__w",
        { opacity: 0.14 },
        { opacity: 1, ease: "none", stagger: 0.05, scrollTrigger: { trigger: ".statement__text", start: "top 80%", end: "bottom 50%", scrub: 0.4 } },
      );
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={ref} id="studio" className="statement wrap" aria-labelledby="studio-title">
      <h2 id="studio-title" className="label">( How we work )</h2>
      <p className="statement__text">
        {text.split(" ").map((w, i) => (
          <span className="statement__w" key={i}>
            {w}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}

/* ---------- Figures: counted up once, from real data ---------- */

function Count({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = `${to}`;
      return;
    }
    const o = { v: 0 };
    const tw = gsap.to(o, {
      v: to,
      duration: 1.4,
      ease: "power3.out",
      paused: true,
      onUpdate: () => (el.textContent = `${Math.round(o.v)}`),
    });
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (tw.play(), io.disconnect()), { threshold: 0.6 });
    io.observe(el);
    return () => {
      io.disconnect();
      tw.kill();
    };
  }, [to]);
  return (
    <span className="fig__n">
      <span ref={ref}>0</span>
      {suffix && <sup>{suffix}</sup>}
    </span>
  );
}

export function Figures() {
  const years = parseInt(totalExperience, 10) || 7;
  return (
    <section className="figs wrap" aria-label="The studio in numbers">
      <div className="fig">
        <Count to={services.length} />
        <span className="fig__l">Services under one roof</span>
      </div>
      <div className="fig">
        <Count to={years} suffix="+" />
        <span className="fig__l">Years building for the web</span>
      </div>
      <div className="fig">
        <Count to={resumeData.experience.length} />
        <span className="fig__l">Product teams the founder has shipped with</span>
      </div>
      <div className="fig">
        <span className="fig__n">IN</span>
        <span className="fig__l">Made in India, working with every time zone</span>
      </div>
    </section>
  );
}

/* ---------- Work: Laddu, then live GitHub projects ---------- */

function Voice() {
  return (
    <div className="voice" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <i key={i} style={{ animationDelay: `${(i * 83) % 1200}ms` }} />
      ))}
    </div>
  );
}

export function Work() {
  const sp = resumeData.sideProject;
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="wrap sec-head">
        <Label n="02">Work</Label>
        <div className="sec-head__main">
          <h2 id="work-title" className="title skew">
            <span>Built, shipped</span>
            <span>and running.</span>
          </h2>
          <p className="sec-head__text">Client case studies go up here once each client is happy for them to be shown. Here is what we are building right now.</p>
        </div>
      </div>
      <div className="wrap">
        <article className="feature">
          <div className="feature__copy">
            <p className="feature__meta">
              {sp.tagline}, {sp.status.toLowerCase()}
            </p>
            <h3 className="feature__name">{sp.name}</h3>
            <p className="feature__text">A personal voice agent built in-house. It's where we try new AI ideas hands-on, by making something you can actually talk to.</p>
            <ul className="tags tags--dark">
              {sp.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <Voice />
        </article>
        <InTheWorks />
      </div>
    </section>
  );
}

/* ---------- In the works: three builds, each with a drawn preview ---------- */
function InTheWorks() {
  return (
    <div className="works">
      <div className="works__head">
        <h3 className="works__title">( In the works )</h3>
        <p className="works__note">Previews are sketches. Ask us for a closer look.</p>
      </div>
      <ul className="works__grid">
        {builds.map((b, i) => (
          <li key={b.id} className="build">
            <div className={`build__shot build__shot--${b.id}`} aria-hidden="true">
              <Shot id={b.id} />
              <span className="build__badge">
                <i /> Building now
              </span>
            </div>
            <p className="build__for">
              <span>0{i + 1}</span> {b.for}
            </p>
            <h4 className="build__name">{b.name}</h4>
            <p className="build__line">{b.line}</p>
            <a className="build__wa" href={waLink(b.ask)} target="_blank" rel="noopener noreferrer">
              <WaIcon /> Ask about this on WhatsApp <span aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WaIcon() {
  return (
    <svg className="wa-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

/* Fresh, made-up previews. Nothing here comes from a client's real design. */
function Shot({ id }: { id: Build["id"] }) {
  if (id === "tickets")
    return (
      <svg viewBox="0 0 320 220" className="shot">
        <rect x="18" y="20" width="284" height="200" rx="14" className="s-card" />
        <rect x="18" y="20" width="284" height="26" rx="14" className="s-bar" />
        <circle cx="34" cy="33" r="3.5" className="s-dim" /><circle cx="46" cy="33" r="3.5" className="s-dim" /><circle cx="58" cy="33" r="3.5" className="s-dim" />
        {[0, 1, 2, 3, 4].map((r) => (
          <g key={r} transform={`translate(34 ${62 + r * 26})`}>
            <rect width="16" height="16" rx="5" className={r === 1 ? "s-acc" : "s-dim"} />
            <rect x="24" y="3" width={70 - r * 6} height="5" rx="2.5" className="s-ink" />
            <rect x="24" y="11" width="46" height="4" rx="2" className="s-dim" />
          </g>
        ))}
        <g transform="translate(150 58) rotate(-6)" className="s-float">
          <rect width="150" height="96" rx="12" className="s-ticket" />
          <rect width="44" height="96" rx="12" className="s-acc" />
          <rect x="32" width="12" height="96" className="s-acc" />
          <line x1="44" y1="8" x2="44" y2="88" className="s-perf" />
          {Array.from({ length: 25 }).map((_, k) => ((k * 7 + 3) % 5 < 3 ? <rect key={k} x={60 + (k % 5) * 9} y={18 + Math.floor(k / 5) * 9} width="7" height="7" rx="1.5" className="s-ink" /> : null))}
          <rect x="112" y="20" width="28" height="5" rx="2.5" className="s-ink" />
          <rect x="112" y="30" width="20" height="4" rx="2" className="s-dim" />
          <rect x="112" y="64" width="28" height="14" rx="7" className="s-ink" />
          <rect x="12" y="38" width="20" height="20" rx="10" className="s-on" />
        </g>
      </svg>
    );
  if (id === "hotel")
    return (
      <svg viewBox="0 0 320 220" className="shot">
        <path d="M26 220V96a64 64 0 0 1 128 0v124Z" className="s-ink" />
        <circle cx="112" cy="104" r="16" className="s-acc" />
        <path d="M26 200v-46h14v-10h10v10h14v-18h12v-12l10-10 10 10v12h12v18h14v-10h10v10h12v46Z" className="s-fort" />
        <g transform="translate(170 40)">
          <rect width="132" height="150" rx="14" className="s-card" />
          <rect x="14" y="14" width="60" height="6" rx="3" className="s-ink" />
          {Array.from({ length: 28 }).map((_, k) => {
            const c = k % 7, r = Math.floor(k / 7), inRange = k >= 9 && k <= 12;
            return <rect key={k} x={14 + c * 15.5} y={34 + r * 18} width="12" height="12" rx="6" className={inRange ? "s-acc" : "s-dim"} />;
          })}
          <rect x="14" y="114" width="104" height="22" rx="11" className="s-ink" />
          <rect x="50" y="122" width="32" height="6" rx="3" className="s-on-ink" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 320 220" className="shot">
      <rect x="18" y="20" width="284" height="200" rx="14" className="s-card" />
      <rect x="34" y="38" width="90" height="7" rx="3.5" className="s-ink" />
      <g transform="translate(34 62)">
        {[38, 52, 30, 64, 46, 70, 58].map((h, k) => (
          <rect key={k} x={k * 20} y={80 - h} width="12" height={h} rx="4" className={k === 5 ? "s-acc" : "s-dim"} />
        ))}
        <rect y="88" width="132" height="2" rx="1" className="s-dim" />
      </g>
      <g transform="translate(236 102)">
        <circle r="34" className="s-ring" />
        <circle r="34" className="s-ring-acc" pathLength="100" strokeDasharray="72 100" transform="rotate(-90)" />
        <rect x="-14" y="-4" width="28" height="8" rx="4" className="s-ink" />
      </g>
      {[0, 1].map((r) => (
        <g key={r} transform={`translate(34 ${168 + r * 22})`}>
          <circle cx="7" cy="7" r="7" className={r ? "s-dim" : "s-acc"} />
          <rect x="22" y="2" width="80" height="5" rx="2.5" className="s-ink" />
          <rect x="22" y="10" width="50" height="4" rx="2" className="s-dim" />
          <rect x="210" y="2" width="44" height="10" rx="5" className={r ? "s-dim" : "s-acc"} />
        </g>
      ))}
    </svg>
  );
}

/* ---------- Founder portrait: cropped, cleaned and stripped of metadata before commit ---------- */
function FounderPhoto() {
  const base = import.meta.env.BASE_URL + "founder/rohit-soni";
  const set = (ext: string) => `${base}-480.${ext} 480w, ${base}-800.${ext} 800w`;
  return (
    <figure className="founder__photo">
      <picture>
        <source type="image/avif" srcSet={set("avif")} sizes="(max-width: 900px) 92vw, 30vw" />
        <source type="image/webp" srcSet={set("webp")} sizes="(max-width: 900px) 92vw, 30vw" />
        <img
          src={`${base}-800.jpg`}
          srcSet={set("jpg")}
          sizes="(max-width: 900px) 92vw, 30vw"
          width={800}
          height={1000}
          loading="lazy"
          decoding="async"
          alt="Rohit Soni, founder of Rohit.dev Studio, in a black and white portrait wearing glasses and a dark jacket, resting his chin on his hand."
        />
      </picture>
      <figcaption className="founder__tag">Founder</figcaption>
    </figure>
  );
}

/* ---------- Process ---------- */

export function Process() {
  return (
    <section id="process" className="section" aria-labelledby="process-title">
      <div className="wrap sec-head">
        <Label n="03">Process</Label>
        <div className="sec-head__main">
          <h2 id="process-title" className="title skew">
            <span>Sketch to launch.</span>
            <span>Then we stay.</span>
          </h2>
          <p className="sec-head__text">Five steps, each written down, so you always know what's happening and what comes next.</p>
        </div>
      </div>
      <ol className="wrap steps">
        {process.map((p, i) => (
          <li key={p.title} className={i === process.length - 1 ? "is-care" : ""}>
            <span className="steps__n">{String(i + 1).padStart(2, "0")}</span>
            <h3>{p.title}</h3>
            <p>{p.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- Founder: Rohit's profile, roles and toolkit ---------- */

const categoryNames: Record<string, string> = {
  AI_tools: "AI tools",
  frontend_stack: "Frontend",
  backend_stack: "Backend",
  data_visualisation: "Data visualisation",
  message_queue: "Message queues",
  version_control: "Version control",
  operating_systems: "Operating systems",
};

export function Founder() {
  const [open, setOpen] = useState<number | null>(resumeData.experience[0].id);
  const reduce = useReducedMotion();
  const cats = Object.entries(resumeData.skills_categories);
  return (
    <section id="founder" className="section" aria-labelledby="founder-title">
      <div className="wrap sec-head">
        <Label n="04">Founder</Label>
        <div className="sec-head__main">
          <h2 id="founder-title" className="title skew">
            <span>The person</span>
            <span>behind the studio.</span>
          </h2>
          <p className="sec-head__text">{studio.founder} leads every project, from the first call to the last line of code.</p>
        </div>
      </div>

      <div className="wrap founder">
        <div className="founder__card">
          <FounderPhoto />
          <div className="founder__body">
          <p className="founder__name">{resumeData.name}</p>
          <p className="founder__role">
            {resumeData.title}, {resumeData.location}
          </p>
          <p className="founder__role">{totalExperience} of experience</p>
          <div className="founder__links">
            <a className="btn btn--line btn--sm" href={links.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
            <a className="btn btn--line btn--sm" href={links.resume} target="_blank" rel="noopener">
              Résumé (PDF)
            </a>
          </div>
          </div>
        </div>
        <div className="founder__main">
          <p className="founder__bio">
            {resumeData.bio} {resumeData.aiInterest}
          </p>

          <h3 className="label">( Experience )</h3>
          <ul className="roles">
            {resumeData.experience.map((r) => {
              const isOpen = open === r.id;
              return (
                <li key={r.id} className={`role ${isOpen ? "is-open" : ""}`}>
                  <button className="role__head" aria-expanded={isOpen} aria-controls={`role-${r.id}`} onClick={() => setOpen(isOpen ? null : r.id)}>
                    <span className="role__co">{r.company}</span>
                    <span className="role__title">{r.title}</span>
                    <span className="role__when">{r.period.replace(/\s+for\s+.*$/, "").trim()}</span>
                    <span className="role__sign" aria-hidden="true" />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`role-${r.id}`}
                        className="role__body"
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease }}
                      >
                        <div className="role__inner">
                          <p className="role__meta">
                            {r.location}
                            {r.current ? ", current role" : ""}
                          </p>
                          <ul className="role__points">
                            {r.description.map((d) => (
                              <li key={d}>{d}</li>
                            ))}
                          </ul>
                          <ul className="tags">
                            {r.technologies.map((t) => (
                              <li key={t}>{t}</li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>

          <h3 className="label">( Toolkit )</h3>
          <div className="toolkit">
            {cats.map(([key, items]) => (
              <div key={key} className="toolkit__cat">
                <h4>{categoryNames[key] ?? key}</h4>
                <ul className="tags">
                  {(items as string[]).map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="schooling">
            <div>
              <h3 className="label">( Education )</h3>
              <p className="schooling__main">{resumeData.education.degree}</p>
              <p className="schooling__sub">
                {resumeData.education.institution}, {resumeData.education.location}. {resumeData.education.year}.
              </p>
            </div>
            <div>
              <h3 className="label">( Certificates )</h3>
              <ul className="certs">
                {resumeData.certificates.map((c) => (
                  <li key={c.url}>
                    <a className="link" href={c.url} target="_blank" rel="noopener noreferrer">
                      {c.name}
                    </a>
                    <span>{c.issuer}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="label">( Languages )</h3>
              <p className="schooling__main">{resumeData.languages.join(" and ")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
