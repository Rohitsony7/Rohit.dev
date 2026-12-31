import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { scrollToId } from "../lib/motion";
import { links, studio } from "../data/studio";
import { accentName, accents, nextAccent } from "../data/accents";

const items = [
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "process", label: "Process" },
  { id: "founder", label: "Founder" },
];

function Clock() {
  const fmt = () => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = window.setInterval(() => setT(fmt()), 15000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="pill__clock">
      Mumbai <time>{t}</time>
    </span>
  );
}

/** The colour dot: shows today's accent, and a tap moves to the next one. */
function Swatch() {
  const [name, setName] = useState(accentName);
  return (
    <button
      type="button"
      className="swatch"
      onClick={() => setName(nextAccent())}
      aria-label={`Colour: ${accents[name].label}. Switch colour`}
      title="Switch colour"
    >
      <i />
    </button>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`pill ${open ? "pill--open" : ""}`}>
      <a className="pill__brand" href="#top" onClick={go("top")}>
        <span className="pill__mark" aria-hidden="true">R.</span>
        {studio.name}
      </a>
      <nav className="pill__nav" aria-label="Main">
        {items.map((l) => (
          <a key={l.id} href={`#${l.id}`} onClick={go(l.id)}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="pill__end">
        <span className="pill__status">
          <i aria-hidden="true" />
          Open for projects
        </span>
        <Clock />
        <Swatch />
        <a className="btn btn--accent btn--sm pill__cta" href="#contact" onClick={go("contact")}>
          Start a project <span aria-hidden="true">→</span>
        </a>
        <button className="pill__toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <i />
          <i />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu"
            className="sheet"
            aria-label="Main"
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {[...items, { id: "contact", label: "Start a project" }].map((l) => (
              <a key={l.id} href={`#${l.id}`} onClick={go(l.id)}>
                {l.label}
              </a>
            ))}
            <a className="sheet__small" href={links.resume} target="_blank" rel="noopener">
              Founder's résumé (PDF)
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
