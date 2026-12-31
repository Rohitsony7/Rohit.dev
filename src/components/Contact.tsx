import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Magnetic } from "./Magnetic";
import { projectTypes, studio } from "../data";

/**
 * No backend: the form builds an email in the visitor's own mail app.
 * Nothing is stored or sent from this site, so there are no keys to leak
 * and nothing for bots to abuse.
 */

const LIMITS = { name: 80, email: 120, budget: 60, message: 1500 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const clean = (v: string, max: number) =>
  v
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);

export function Contact() {
  const [types, setTypes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const toggle = (t: string) =>
    setTypes((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    // Honeypot: real people never see or fill this field.
    if (String(data.get("company_site") ?? "")) return;

    const name = clean(String(data.get("name") ?? ""), LIMITS.name);
    const email = clean(String(data.get("email") ?? ""), LIMITS.email);
    const budget = clean(String(data.get("budget") ?? ""), LIMITS.budget);
    const message = clean(String(data.get("message") ?? ""), LIMITS.message);

    if (!name) return setError("Please add your name.");
    if (!EMAIL_RE.test(email)) return setError("Please add an email I can reply to.");
    if (message.length < 10) return setError("A line or two about the project helps me reply well.");
    setError(null);

    const subject = `New project: ${types.length ? types.join(", ") : "General enquiry"} (${name})`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Looking for: ${types.length ? types.join(", ") : "Not sure yet"}`,
      `Rough budget: ${budget || "Not shared"}`,
      "",
      message,
    ].join("\n");

    const href = `mailto:${studio.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setSent(true);
  };

  const callHref = `mailto:${studio.email}?subject=${encodeURIComponent("Call request: Rohit Soni Studio")}&body=${encodeURIComponent(
    "Hi Rohit,\n\nI'd like a short call about a project.\nGood times for me (with time zone):\n\n",
  )}`;

  return (
    <section id="contact" className="contact-block" aria-labelledby="contact-title">
      <div className="section contact wrap">
      <h2 id="contact-title" className="section-title">
        Start a project
      </h2>
      <p className="contact__intro">
        Tell me what you're building and when you'd like it live. I'll reply with questions or a time to talk.
      </p>

      <div className="contact__grid">
        <form ref={formRef} className="form" onSubmit={onSubmit} noValidate>
          <fieldset className="chips">
            <legend className="field__label">What do you need?</legend>
            {projectTypes.map((t) => {
              const on = types.includes(t);
              return (
                <motion.button
                  type="button"
                  key={t}
                  className={`chip ${on ? "is-on" : ""}`}
                  aria-pressed={on}
                  onClick={() => toggle(t)}
                  whileTap={{ scale: 0.95 }}
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  {on && (
                    <motion.span className="chip__tick" aria-hidden="true" initial={{ scale: 0 }} animate={{ scale: 1 }} />
                  )}
                  {t}
                </motion.button>
              );
            })}
          </fieldset>

          <div className="field-row">
            <label className="field">
              <span className="field__label">Your name</span>
              <input name="name" autoComplete="name" maxLength={LIMITS.name} required />
            </label>
            <label className="field">
              <span className="field__label">Email</span>
              <input name="email" type="email" autoComplete="email" inputMode="email" maxLength={LIMITS.email} required />
            </label>
          </div>
          <label className="field">
            <span className="field__label">Rough budget, if you have one</span>
            <input name="budget" maxLength={LIMITS.budget} placeholder="For example ₹2 lakh or $3,000" />
          </label>
          <label className="field">
            <span className="field__label">About the project</span>
            <textarea name="message" rows={5} maxLength={LIMITS.message} required placeholder="What it is, who it's for, and when you'd like it live." />
          </label>
          <label className="hp" aria-hidden="true">
            Leave this empty
            <input name="company_site" tabIndex={-1} autoComplete="off" />
          </label>

          <AnimatePresence mode="wait">
            {error && (
              <motion.p key="err" className="form__error" role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {error}
              </motion.p>
            )}
            {sent && !error && (
              <motion.p key="ok" className="form__ok" role="status" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                Your mail app should open with everything filled in. If it doesn't, write to {studio.email}.
              </motion.p>
            )}
          </AnimatePresence>
          <div className="form__actions">
            <Magnetic>
              <button className="btn btn--dark" type="submit">
                Write the email
              </button>
            </Magnetic>
            <span className="form__hint muted">Opens your own mail app with this filled in. Nothing is stored on this site.</span>
          </div>
        </form>

        <aside className="contact__side">
          <div className="contact__card">
            <p className="contact__card-title">Prefer to talk first?</p>
            <a className="btn btn--outline-dark" href={callHref}>
              Ask for a call
            </a>
          </div>
          <dl className="contact__list">
            <div>
              <dt className="muted">Email</dt>
              <dd><a className="link" href={`mailto:${studio.email}`}>{studio.email}</a></dd>
            </div>
            <div>
              <dt className="muted">Phone</dt>
              <dd><a className="link" href={studio.phoneHref}>{studio.phone}</a></dd>
            </div>
            <div>
              <dt className="muted">LinkedIn</dt>
              <dd><a className="link" href={studio.linkedin} target="_blank" rel="noopener noreferrer">in/rohitsony7</a></dd>
            </div>
            <div>
              <dt className="muted">Based in</dt>
              <dd>India, working with clients in every time zone</dd>
            </div>
          </dl>
        </aside>
      </div>
      </div>
    </section>
  );
}
