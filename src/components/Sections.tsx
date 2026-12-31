import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { gsap, prefersReducedMotion, scrollToId } from "../lib/motion";
import { resumeData, totalExperience } from "../data/resume";
import { links, process, studio } from "../data/studio";

const ease = [0.16, 1, 0.3, 1] as const;

/* ---------- Statement: words fill in as you read ---------- */

export function Statement() {
  const ref = useRef<HTMLElement>(null);
  const text = `${studio.name} designs, builds and runs websites and software for businesses worldwide: 3D sites people remember, SaaS products customers pay for, and the hosting, security and care that keep them running. We take on a few projects at a time and carry each one from the first sketch to launch, then stay on to look after it.`;
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".statement__w",
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.05,
          scrollTrigger: { trigger: ".statement__text", start: "top 80%", end: "bottom 45%", scrub: 0.4 },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={ref} id="about" className="statement wrap" aria-labelledby="about-title">
      <h2 id="about-title" className="kicker">
        The studio
      </h2>
      <p className="statement__text">
        {text.split(" ").map((w, i) => (
          <span className="statement__w" key={i}>
            {w}{" "}
          </span>
        ))}
      </p>
      <dl className="figures">
        <div>
          <dt>Services</dt>
          <dd>5</dd>
        </div>
        <div>
          <dt>Founded by</dt>
          <dd>{studio.founder}</dd>
        </div>
        <div>
          <dt>Based in</dt>
          <dd>{resumeData.location}</dd>
        </div>
        <div>
          <dt>Languages</dt>
          <dd>{resumeData.languages.join(", ")}</dd>
        </div>
      </dl>
    </section>
  );
}

/* ---------- Experience: every role, every line ---------- */

export function Experience() {
  const [open, setOpen] = useState<number | null>(resumeData.experience[0].id);
  const reduce = useReducedMotion();
  return (
    <section id="founder" className="section wrap" aria-labelledby="exp-title">
      <header className="head">
        <h2 id="exp-title" className="title">
          Founder
        </h2>
        <p className="head__aside">{studio.founder} leads every project. Building for the web since 2019.</p>
      </header>
      <div className="founder">
        <div className="founder__id">
          <p className="founder__name">{resumeData.name}</p>
          <p className="founder__role">{resumeData.title}, {totalExperience} of experience</p>
          <p className="founder__links">
            <a className="link" href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className="link" href={links.resume} target="_blank" rel="noopener">Résumé (PDF)</a>
          </p>
        </div>
        <p className="founder__bio">{resumeData.bio} {resumeData.aiInterest}</p>
      </div>
      <h3 className="founder__sub">Experience</h3>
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
                    transition={{ duration: 0.55, ease }}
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
                      <ul className="chips">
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
    </section>
  );
}

/* ---------- Work: Laddu, then live GitHub projects ---------- */

type Repo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  language: string | null;
  updated_at: string;
};

function useRepos() {
  const [state, setState] = useState<{ status: "loading" | "ok" | "error"; repos: Repo[] }>({ status: "loading", repos: [] });
  useEffect(() => {
    let alive = true;
    fetch("https://api.github.com/users/Rohitsony7/repos?sort=updated&per_page=12", { headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: Repo[]) => {
        if (!alive) return;
        // Same filter as the previous site: leave out practice and clone repos.
        const repos = data
          .filter((r) => !r.name.includes("leetcode") && !r.name.includes("clone"))
          .sort((a, b) => b.stargazers_count - a.stargazers_count);
        setState({ status: "ok", repos });
      })
      .catch(() => alive && setState({ status: "error", repos: [] }));
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

const safeUrl = (u: string | null) => (u && /^https:\/\//.test(u) ? u : null);

function Voice() {
  return (
    <div className="voice" aria-hidden="true">
      {Array.from({ length: 40 }, (_, i) => (
        <i key={i} style={{ animationDelay: `${(i * 83) % 1200}ms` }} />
      ))}
    </div>
  );
}

export function Work() {
  const { status, repos } = useRepos();
  const sp = resumeData.sideProject;
  return (
    <section id="work" className="section wrap" aria-labelledby="work-title">
      <header className="head">
        <h2 id="work-title" className="title">
          Work
        </h2>
        <p className="head__aside">Client case studies appear here once each client is happy for them to be shown.</p>
      </header>

      <article className="feature">
        <div className="feature__copy">
          <p className="feature__meta">
            {sp.tagline}, {sp.status.toLowerCase()}
          </p>
          <h3 className="feature__name">{sp.name}</h3>
          <p className="feature__text">{sp.description}</p>
          <ul className="chips chips--dark">
            {sp.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <Voice />
      </article>

      <div className="repos">
        <div className="repos__head">
          <h3>On GitHub</h3>
          <a className="link" href={links.github} target="_blank" rel="noopener noreferrer">
            All projects
          </a>
        </div>
        {status === "loading" && <p className="repos__note">Loading projects from GitHub…</p>}
        {status === "error" && (
          <p className="repos__note">
            GitHub didn't answer just now.{" "}
            <a className="link" href={links.github} target="_blank" rel="noopener noreferrer">
              Open the projects on GitHub
            </a>
            .
          </p>
        )}
        {status === "ok" && (
          <ul className="repos__list">
            {repos.map((r) => (
              <li key={r.id}>
                <a href={r.html_url} target="_blank" rel="noopener noreferrer" className="repo">
                  <span className="repo__name">{r.name.replace(/[-_]/g, " ")}</span>
                  <span className="repo__desc">{r.description || "No description yet."}</span>
                  <span className="repo__lang">{r.language || "Mixed"}</span>
                  <span className="repo__stars">{r.stargazers_count ? `${r.stargazers_count} ★` : ""}</span>
                </a>
                {safeUrl(r.homepage) && (
                  <a className="repo__live" href={safeUrl(r.homepage)!} target="_blank" rel="noopener noreferrer">
                    Live site
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* ---------- Toolkit, education, certificates ---------- */

const categoryNames: Record<string, string> = {
  AI_tools: "AI tools",
  frontend_stack: "Frontend",
  backend_stack: "Backend",
  data_visualisation: "Data visualisation",
  message_queue: "Message queues",
  version_control: "Version control",
  operating_systems: "Operating systems",
};

export function Toolkit() {
  const cats = Object.entries(resumeData.skills_categories);
  return (
    <section id="toolkit" className="section wrap" aria-labelledby="tool-title">
      <header className="head">
        <h2 id="tool-title" className="title">
          Toolkit
        </h2>
        <p className="head__aside">Day to day: {resumeData.skills.join(", ")}.</p>
      </header>
      <div className="toolkit">
        {cats.map(([key, items]) => (
          <div key={key} className="toolkit__cat">
            <h3>{categoryNames[key] ?? key}</h3>
            <ul>
              {(items as string[]).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="schooling">
        <div className="schooling__block">
          <h3>Education</h3>
          <p className="schooling__main">{resumeData.education.degree}</p>
          <p className="schooling__sub">
            {resumeData.education.institution}, {resumeData.education.location}. {resumeData.education.year}.
          </p>
        </div>
        <div className="schooling__block">
          <h3>Certificates</h3>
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
        <div className="schooling__block">
          <h3>Languages</h3>
          <p className="schooling__main">{resumeData.languages.join(" and ")}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Process ---------- */

export function Process() {
  return (
    <section id="process" className="section wrap" aria-labelledby="process-title">
      <header className="head">
        <h2 id="process-title" className="title">
          How a project runs
        </h2>
        <p className="head__aside">Five steps, from the first call to the years after launch.</p>
      </header>
      <ol className="steps">
        {process.map((s, i) => (
          <li key={s.title}>
            <span className="steps__n">{i + 1}</span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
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
      gsap.from(".footer__mark .char", {
        yPercent: 100,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.03,
        scrollTrigger: { trigger: ".footer__mark", start: "top 92%", once: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);
  const year = new Date().getFullYear();
  return (
    <footer ref={ref} className="footer">
      <div className="wrap footer__row">
        <nav aria-label="Elsewhere" className="footer__nav">
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={links.twitter} target="_blank" rel="noopener noreferrer">Twitter</a>
          <a href={links.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href={links.resume} target="_blank" rel="noopener">Résumé</a>
        </nav>
        <a href="#top" className="footer__top" onClick={(e) => { e.preventDefault(); scrollToId("top"); }}>
          Back to top
        </a>
      </div>
      <p className="footer__mark" aria-label={studio.name}>
        {studio.name.replace(/\s*Studio$/, "").split("").map((c, i) => (
          <span className="char" key={i} aria-hidden="true">
            {c === " " ? "\u00a0" : c}
          </span>
        ))}
      </p>
      <div className="wrap footer__base">
        <span>© {year} {studio.name}. Made in India.</span>
        <span>
          Designed and built by{" "}
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
            Rohit Soni
          </a>
        </span>
      </div>
    </footer>
  );
}
