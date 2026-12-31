import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { projectTypes, links, waLink } from "../data/studio";
import { WaIcon } from "./Sections";
import { resumeData } from "../data/resume";
import { Magnetic } from "./Magnetic";
import { Kinetic, Label } from "./Kinetic";

/**
 * No backend: the form writes an email in the visitor's own mail app.
 * Nothing is stored or sent from this site, so there are no keys to leak.
 */
export const LIMITS = { name: 80, email: 120, budget: 60, message: 1500 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v: string, max: number) =>
  v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);

export function Contact() {
  const [types, setTypes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  // A service's "Start a project" button preselects that service here.
  useEffect(() => {
    const on = (e: Event) => {
      const chip = (e as CustomEvent<string>).detail;
      if (projectTypes.includes(chip)) setTypes((c) => (c.includes(chip) ? c : [...c, chip]));
    };
    window.addEventListener("pick-service", on);
    return () => window.removeEventListener("pick-service", on);
  }, []);
  const toggle = (t: string) => setTypes((c) => (c.includes(t) ? c.filter((x) => x !== t) : [...c, t]));
  const phoneHref = `tel:${resumeData.phone.replace(/[^\d+]/g, "")}`;

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    if (String(d.get("company_site") ?? "")) return; // honeypot
    const name = clean(String(d.get("name") ?? ""), LIMITS.name);
    const email = clean(String(d.get("email") ?? ""), LIMITS.email);
    const budget = clean(String(d.get("budget") ?? ""), LIMITS.budget);
    const message = clean(String(d.get("message") ?? ""), LIMITS.message);
    if (!name) return setError("Add your name so we know who's writing.");
    if (!EMAIL_RE.test(email)) return setError("Add an email address we can reply to.");
    if (message.length < 10) return setError("Add a line or two about the project.");
    setError(null);
    const subject = `New project: ${types.length ? types.join(", ") : "General enquiry"} (${name})`;
    const body = [`Name: ${name}`, `Email: ${email}`, `Looking for: ${types.join(", ") || "Not sure yet"}`, `Rough budget: ${budget || "Not shared"}`, "", message].join("\n");
    window.location.href = `mailto:${links.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap contact__grid">
        <div className="contact__lead">
          <Label n="05">Start a project</Label>
          <Kinetic as="h2" className="kin--contact" lines={["Let's build", "yours"]} />
          <span id="contact-title" className="sr-only">Start a project</span>
          <p className="contact__text">
            Tell us what you're building and when you'd like it live. We'll reply with questions or a time to talk.
          </p>
          <dl className="contact__list">
            <div>
              <dt>Email</dt>
              <dd><a className="link" href={`mailto:${links.email}`}>{links.email}</a></dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd><a className="link" href={phoneHref}>{resumeData.phone.replace(/\./g, " ")}</a></dd>
            </div>
            <div>
              <dt>WhatsApp</dt>
              <dd><a className="link link--wa" href={waLink("Hi Rohit.dev Studio, I'd like to talk about a project.")} target="_blank" rel="noopener noreferrer"><WaIcon /> Chat with us</a></dd>
            </div>
            <div>
              <dt>Based in</dt>
              <dd>{resumeData.location}, working with clients in every time zone</dd>
            </div>
            <div>
              <dt>Elsewhere</dt>
              <dd className="contact__links">
                <a className="link" href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                <a className="link" href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
                <a className="link" href={links.twitter} target="_blank" rel="noopener noreferrer">Twitter</a>
                <a className="link" href={links.resume} target="_blank" rel="noopener">Résumé (PDF)</a>
              </dd>
            </div>
          </dl>
        </div>

        <form className="form" onSubmit={onSubmit} noValidate>
          <fieldset className="pick">
            <legend>What do you need?</legend>
            {projectTypes.map((t) => {
              const on = types.includes(t);
              return (
                <motion.button key={t} type="button" layout className={`pick__chip ${on ? "is-on" : ""}`} aria-pressed={on} onClick={() => toggle(t)} whileTap={{ scale: 0.95 }} transition={{ type: "spring", stiffness: 500, damping: 32 }}>
                  {t}
                </motion.button>
              );
            })}
          </fieldset>
          <div className="form__row">
            <label className="field">
              <span>Your name</span>
              <input name="name" autoComplete="name" maxLength={LIMITS.name} required />
            </label>
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" inputMode="email" autoComplete="email" maxLength={LIMITS.email} required />
            </label>
          </div>
          <label className="field">
            <span>Rough budget, if you have one</span>
            <input name="budget" maxLength={LIMITS.budget} placeholder="For example ₹2 lakh or $3,000" />
          </label>
          <label className="field">
            <span>About the project</span>
            <textarea name="message" rows={4} maxLength={LIMITS.message} required placeholder="What it is, who it's for, and when you'd like it live." />
          </label>
          <label className="hp" aria-hidden="true">
            Leave this empty
            <input name="company_site" tabIndex={-1} autoComplete="off" />
          </label>
          <AnimatePresence mode="wait">
            {error && (
              <motion.p key="e" className="form__msg form__msg--err" role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {error}
              </motion.p>
            )}
            {sent && !error && (
              <motion.p key="s" className="form__msg" role="status" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                Your mail app should open with this filled in. If it doesn't, write to {links.email}.
              </motion.p>
            )}
          </AnimatePresence>
          <div className="form__go">
            <Magnetic>
              <button className="btn btn--accent btn--lg" type="submit">Write the email <span aria-hidden="true">→</span></button>
            </Magnetic>
            <span>Opens your own mail app. Nothing is stored on this site.</span>
          </div>
        </form>
      </div>
    </section>
  );
}
