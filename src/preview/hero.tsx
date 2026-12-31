import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/instrument-sans/wdth.css";
import "./hero.css";
import { Stack } from "../three/Stack";
import { services, studio } from "../data/studio";
import { slabs } from "../data/looks";

// Preview other accents with ?accent=violet | emerald | magenta | lime
const ACCENTS: Record<string, { ui: string; on: string; slab: string }> = {
  cobalt: { ui: "#2f55ff", on: "#ffffff", slab: "#1233ff" },
  violet: { ui: "#6b3cff", on: "#ffffff", slab: "#5326ff" },
  emerald: { ui: "#0b8a5c", on: "#ffffff", slab: "#077a50" },
  magenta: { ui: "#ff2d8a", on: "#ffffff", slab: "#ff1478" },
  lime: { ui: "#c6f432", on: "#121214", slab: "#b6ea14" },
};
const accent = ACCENTS[new URLSearchParams(location.search).get("accent") ?? ""] ?? ACCENTS.cobalt;
document.documentElement.style.setProperty("--accent", accent.ui);
document.documentElement.style.setProperty("--on-accent", accent.on);
slabs.paper[0].color = accent.slab;

const LINES = ["We build what", "your business", "runs on"];

function Clock() {
  const [t, setT] = useState(() => now());
  useEffect(() => {
    const id = window.setInterval(() => setT(now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return <span className="pill__clock">Mumbai {t}</span>;
}
function now() {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date());
}

/** Big headline: every letter has its own width, and squeezes as the pointer passes. */
function Kinetic() {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chars = Array.from(el.querySelectorAll<HTMLSpanElement>(".k"));
    const cur = chars.map(() => 62 + Math.random() * 20);
    const REST = 100;
    const goal = chars.map(() => REST);
    let px = -9999, py = -9999, raf = 0, start = performance.now();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (e: PointerEvent) => { px = e.clientX; py = e.clientY; };
    window.addEventListener("pointermove", onMove);
    const tick = (t: number) => {
      const intro = Math.min(1, (t - start) / 1400);
      chars.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py);
        const squeeze = Math.max(0, 1 - d / 300);
        const delay = Math.min(1, Math.max(0, intro * 1.6 - i * 0.025));
        goal[i] = REST - squeeze * 38 - (1 - delay) * 38;
        cur[i] += (goal[i] - cur[i]) * (still ? 1 : 0.14);
        const k = (REST - cur[i]) / 38;
        c.style.fontStretch = `${cur[i].toFixed(1)}%`;
        c.style.transform = `scaleY(${(1 + k * 0.32).toFixed(3)})`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); };
  }, []);
  let n = 0;
  return (
    <h1 ref={ref} className="kin" aria-label={LINES.join(" ") + "."}>
      {LINES.map((line, li) => (
        <span className={`kin__line kin__line--${li}`} key={line} aria-hidden="true">
          {line.split(" ").map((word, wi) => (
            <span className="kin__word" key={wi}>
              {word.split("").map((c) => (
                <span className="k" key={n++}>{c}</span>
              ))}
            </span>
          ))}
          {li === LINES.length - 1 && <span className="kin__dot" />}
        </span>
      ))}
    </h1>
  );
}

function Toy() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const s = new Stack({ canvas, reducedMotion: false, lowPower: false });
    s.start();
    let open = false, drag = false, sx = 0, turn = 0, base = 0, moved = 0;
    const down = (e: PointerEvent) => { drag = true; sx = e.clientX; base = turn; moved = 0; canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      moved = Math.abs(e.clientX - sx);
      turn = base + (e.clientX - sx) / 160;
      s.setTurn(turn);
    };
    const up = () => {
      if (drag && moved < 4) { open = !open; s.setExplode(open ? 1 : 0); }
      drag = false;
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    const onResize = () => s.resize();
    window.addEventListener("resize", onResize);
    if (new URLSearchParams(location.search).has("open")) s.setExplode(1);
    return () => { window.removeEventListener("resize", onResize); s.dispose(); };
  }, []);
  return (
    <div className="toy">
      <canvas ref={ref} className="toy__canvas" aria-label="Five layers, one for each service. Drag to turn, click to pull apart." />
      <p className="toy__hint">Drag to turn. Click to pull it apart.</p>
    </div>
  );
}

function Badge() {
  const text = "Start a project · Rohit.dev Studio · 2027 · ";
  return (
    <a className="badge" href="#contact" aria-label="Start a project">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs><path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
        <text><textPath href="#ring">{text.toUpperCase()}</textPath></text>
      </svg>
      <span className="badge__core">↗</span>
    </a>
  );
}

function Hero() {
  return (
    <>
      <header className="pill">
        <a className="pill__brand" href="#top">
          <span className="pill__mark">R.</span>
          {studio.name}
        </a>
        <nav className="pill__nav">
          <a href="#services">Services</a>
          <a href="#work">Work</a>
          <a href="#studio">Studio</a>
          <a href="#founder">Founder</a>
        </nav>
        <div className="pill__end">
          <span className="pill__status"><i />Open for projects</span>
          <Clock />
          <a className="btn btn--accent" href="#contact">Start a project <span aria-hidden="true">→</span></a>
        </div>
      </header>
      <main className="hero" id="top">
        <div className="hero__meta">
          <span>( Taking on projects for 2027 )</span>
          <span>Made in India, working worldwide</span>
        </div>
        <div className="hero__stage">
          <Kinetic />
          <Toy />
        </div>
        <p className="hero__services">
          {services.map((s, i) => (
            <span key={s.id}>
              {i > 0 && <b>/</b>}
              {s.name}
            </span>
          ))}
        </p>
        <div className="hero__foot">
          <p className="hero__lede">
            {studio.name} designs, builds and runs websites and software for businesses worldwide. Founded by {studio.founder} in Mumbai.
          </p>
          <div className="hero__actions">
            <a className="btn btn--accent btn--lg" href="#services">See our services <span aria-hidden="true">→</span></a>
            <a className="btn btn--line btn--lg" href="#contact">Start a project</a>
          </div>
          <Badge />
        </div>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Hero />
  </StrictMode>,
);
