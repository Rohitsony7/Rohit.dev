import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { gsap, prefersReducedMotion } from "../lib/motion";
import { resumeData, totalExperience } from "../data/resume";
import { links, process, services, studio } from "../data/studio";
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

type Repo = { id: number; name: string; description: string | null; html_url: string; homepage: string | null; stargazers_count: number; language: string | null };

function useRepos() {
  const [state, setState] = useState<{ status: "loading" | "ok" | "error"; repos: Repo[] }>({ status: "loading", repos: [] });
  useEffect(() => {
    let alive = true;
    fetch("https://api.github.com/users/Rohitsony7/repos?sort=updated&per_page=12", { headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: Repo[]) => {
        if (!alive) return;
        // Same filter as the previous site: leave out practice and clone repos.
        const repos = data.filter((r) => !r.name.includes("leetcode") && !r.name.includes("clone")).sort((a, b) => b.stargazers_count - a.stargazers_count);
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
      {Array.from({ length: 36 }, (_, i) => (
        <i key={i} style={{ animationDelay: `${(i * 83) % 1200}ms` }} />
      ))}
    </div>
  );
}

export function Work() {
  const { status, repos } = useRepos();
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
          <p className="sec-head__text">Client case studies go up here once each client is happy for them to be shown. Meanwhile, here is what we build in the open.</p>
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

        <div className="repos">
          <div className="repos__head">
            <h3 className="label">( On GitHub )</h3>
            <a className="link" href={links.github} target="_blank" rel="noopener noreferrer">
              All projects ↗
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
                    <span className="repo__arrow" aria-hidden="true">↗</span>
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
      </div>
    </section>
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
          <div className="founder__avatar" aria-hidden="true">RS</div>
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
