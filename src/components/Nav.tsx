import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { scrollToId } from "../lib/motion";
import { links, studio } from "../data/studio";

const items = [
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "about", label: "Studio" },
  { id: "founder", label: "Founder" },
];

export function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  return (
    <header className={`nav ${solid ? "nav--solid" : ""} ${open ? "nav--open" : ""}`}>
      <a href="#top" className="nav__mark" onClick={go("top")}>
        {studio.name.replace(/\s*Studio$/, "")} <span>Studio</span>
      </a>
      <nav className="nav__links" aria-label="Main">
        {items.map((l) => (
          <a key={l.id} href={`#${l.id}`} onClick={go(l.id)}>{l.label}</a>
        ))}
        <a href={links.resume} target="_blank" rel="noopener">Résumé</a>
        <a href="#contact" className="btn btn--ink btn--sm" onClick={go("contact")}>Start a project</a>
      </nav>
      <button className="nav__toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <i />
        <i />
      </button>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu"
            className="nav__sheet"
            aria-label="Main"
            initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? undefined : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            {[...items, { id: "contact", label: "Start a project" }].map((l, i) => (
              <motion.a key={l.id} href={`#${l.id}`} onClick={go(l.id)} initial={reduce ? false : { y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                {l.label}
              </motion.a>
            ))}
            <a className="nav__sheet-small" href={links.resume} target="_blank" rel="noopener">Résumé (PDF)</a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
