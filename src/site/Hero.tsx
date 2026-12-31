import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { isLowPower, prefersReducedMotion, scrollToId } from "../lib/motion";
import { services, studio } from "../data/studio";
import { accentNow } from "../data/accents";
import { Kinetic } from "./Kinetic";
import { Magnetic } from "./Magnetic";

/** One short line per layer, shown when the stack opens. Order matches the slabs, top first. */
const layerLines: Record<string, string> = {
  "3d-websites": "Sites with one moment people remember",
  saas: "Products customers sign in to and pay for",
  hosting: "Fast, cheap to run, ready to grow",
  security: "Gaps found and fixed, in plain words",
  care: "Updates, backups and fixes every month",
};

type StackApi = { setHighlight: (i: number) => void };

/** The five services as a stack you can play with: drag to turn, click to pull apart. */
function Toy({ onReady }: { onReady: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [webgl, setWebgl] = useState(true);
  const [open, setOpenState] = useState(false);
  const [hot, setHot] = useState(-1);
  const api = useRef<StackApi | null>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lineRefs = useRef<(SVGPathElement | null)[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = prefersReducedMotion();
  useEffect(() => api.current?.setHighlight(hot), [hot]);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let alive = true;
    let cleanup = () => {};
    // Keep each label beside its layer, spaced so they never overlap, with a leader line from the layer's edge.
    const place = (pts: { x: number; y: number; visible: boolean }[]) => {
      const box = wrap.current;
      if (!box || !box.classList.contains("is-open")) return;
      const w = box.clientWidth;
      const lx = w - 40;
      const hs = pts.map((_, i) => labelRefs.current[i]?.offsetHeight || 40);
      const ys: number[] = [];
      let last = -Infinity;
      pts.forEach((p, i) => {
        const y = Math.max(p.y, last + hs[i] / 2 + (i ? hs[i - 1] / 2 : 0) + 6);
        ys.push(y);
        last = y;
      });
      // Centre the column on the layers, then keep it inside the box.
      const mean = (a: number[]) => a.reduce((t, v) => t + v, 0) / a.length;
      let off = mean(pts.map((p) => p.y)) - mean(ys);
      off = Math.max(off, hs[0] / 2 + 8 - ys[0]);
      off = Math.min(off, box.clientHeight - hs[hs.length - 1] / 2 - 8 - ys[ys.length - 1]);
      pts.forEach((p, i) => {
        const el = labelRefs.current[i];
        const ln = lineRefs.current[i];
        if (!el || !ln) return;
        const y = ys[i] + off;
        el.style.transform = `translate(${lx - el.offsetWidth}px, ${y - hs[i] / 2}px)`;
        const ex = lx - el.offsetWidth - 6;
        ln.setAttribute("d", `M${p.x.toFixed(1)} ${p.y.toFixed(1)} C${(p.x + 30).toFixed(1)} ${p.y.toFixed(1)} ${(ex - 30).toFixed(1)} ${y.toFixed(1)} ${ex.toFixed(1)} ${y.toFixed(1)}`);
      });
    };
    import("../three/Stack")
      .then(({ Stack }) => {
        if (!alive) return;
        let s: InstanceType<typeof Stack>;
        try {
          s = new Stack({ canvas, reducedMotion: prefersReducedMotion(), lowPower: isLowPower(), onReady, onAnchors: place });
        } catch {
          setWebgl(false);
          onReady();
          return;
        }
        api.current = s;
        let open = false;
        const wide = () => window.matchMedia("(min-width: 901px)").matches;
        const setOpen = (v: boolean) => {
          open = v;
          s.setExplode(v ? 1 : 0);
          // On wide screens, slide the stack left to make room for the labels.
          s.setShift(v && wide() ? -2.1 : 0);
          setOpenState(v);
          if (!v) setHot(-1);
        };
        let drag = false;
        let sx = 0;
        let turn = 0;
        let base = 0;
        let moved = 0;
        const down = (e: PointerEvent) => {
          drag = true;
          sx = e.clientX;
          base = turn;
          moved = 0;
        };
        let px = -1;
        let py = -1;
        // Light up the layer under the pointer, and its label.
        const hover = () => {
          if (!open || drag || px < 0) return;
          const r = canvas.getBoundingClientRect();
          const inside = px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
          const under = document.elementFromPoint(px, py);
          if (under && under.closest(".layer")) return; // the label handles its own hover
          const i = inside && under === canvas ? s.pick(px - r.left, py - r.top) : -1;
          setHot(i);
          canvas.style.cursor = i >= 0 ? "pointer" : "";
        };
        const onScroll = () => hover();
        const move = (e: PointerEvent) => {
          px = e.clientX;
          py = e.clientY;
          const r = canvas.getBoundingClientRect();
          const c = (v: number) => Math.max(-1, Math.min(1, v));
          s.setPointer(c(((e.clientX - r.left) / r.width) * 2 - 1), c(((e.clientY - r.top) / r.height) * 2 - 1));
          hover();
          if (!drag) return;
          moved = Math.max(moved, Math.abs(e.clientX - sx));
          turn = base + (e.clientX - sx) / 160;
          s.setTurn(turn);
        };
        const up = (e: PointerEvent) => {
          if (drag && moved < 5) {
            const r = canvas.getBoundingClientRect();
            const i = open ? s.pick(e.clientX - r.left, e.clientY - r.top) : -1;
            if (i >= 0) scrollToId(services[i].id);
            else setOpen(!open);
          }
          drag = false;
        };
        const key = (e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(!open);
          }
          if (e.key === "Escape" && open) setOpen(false);
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") s.setTurn((turn += e.key === "ArrowLeft" ? -0.3 : 0.3));
        };
        const recolour = () => s.setTopColor(accentNow().slab);
        const io = new IntersectionObserver(([en]) => (en.isIntersecting && !document.hidden ? s.start() : s.stop()));
        const vis = () => (document.hidden ? s.stop() : s.start());
        canvas.addEventListener("pointerdown", down);
        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("pointerup", up);
        canvas.addEventListener("keydown", key);
        window.addEventListener("accent-change", recolour);
        document.addEventListener("visibilitychange", vis);
        const onResize = () => s.resize();
        window.addEventListener("resize", onResize);
        // The canvas settles its size after fonts and layout load; follow it so the picture never stretches.
        const ro = new ResizeObserver(onResize);
        ro.observe(canvas);
        io.observe(canvas);
        cleanup = () => {
          io.disconnect();
          ro.disconnect();
          canvas.removeEventListener("pointerdown", down);
          window.removeEventListener("pointermove", move);
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("pointerup", up);
          canvas.removeEventListener("keydown", key);
          window.removeEventListener("accent-change", recolour);
          document.removeEventListener("visibilitychange", vis);
          window.removeEventListener("resize", onResize);
          api.current = null;
          s.dispose();
        };
      })
      .catch(() => {
        setWebgl(false);
        onReady();
      });
    return () => {
      alive = false;
      cleanup();
    };
  }, [onReady]);
  return (
    <div ref={wrap} className={`toy${open ? " is-open" : ""}`}>
      {webgl ? (
        <canvas
          ref={ref}
          className="toy__canvas"
          tabIndex={0}
          role="img"
          aria-label="Five layers, one for each service. Drag or use the arrow keys to turn, click or press Enter to pull them apart."
        />
      ) : (
        <div className="toy__fallback" aria-hidden="true" />
      )}
      {webgl && (
        <p className="toy__hint" aria-hidden="true">
          {open ? "Pick a layer to jump to it." : "Drag to turn. Click to pull it apart."}
        </p>
      )}
      <AnimatePresence>
        {open && (
          <motion.div className={`layers${hot >= 0 ? " has-hot" : ""}`} key="layers" initial="hide" animate="show" exit="hide" variants={{ show: { transition: { staggerChildren: reduce ? 0 : 0.09, delayChildren: reduce ? 0 : 0.25 } }, hide: { transition: { staggerChildren: reduce ? 0 : 0.04, staggerDirection: -1 } } }}>
            <svg className="layers__lines" aria-hidden="true">
              {services.map((sv, i) => (
                <motion.path
                  key={sv.id}
                  ref={(el) => (lineRefs.current[i] = el)}
                  className={hot === i ? "is-hot" : ""}
                  variants={{ hide: { pathLength: 0, opacity: 0 }, show: { pathLength: 1, opacity: 1, transition: { duration: reduce ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] } } }}
                />
              ))}
            </svg>
            <ol className="layers__list" aria-label="What each layer is">
              {services.map((sv, i) => (
                <motion.li key={sv.id} variants={{ hide: { opacity: 0, x: reduce ? 0 : 14 }, show: { opacity: 1, x: 0, transition: { duration: reduce ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] } } }}>
                  <button
                    ref={(el) => (labelRefs.current[i] = el)}
                    type="button"
                    className={`layer${hot === i ? " is-hot" : ""}`}
                    onPointerEnter={() => setHot(i)}
                    onPointerLeave={() => setHot(-1)}
                    onFocus={() => setHot(i)}
                    onBlur={() => setHot(-1)}
                    onClick={() => scrollToId(sv.id)}
                  >
                    <span className="layer__n">0{i + 1}</span>
                    <span className="layer__text">
                      <strong>{sv.name}</strong>
                      <span>{layerLines[sv.id] ?? sv.line}</span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Badge() {
  const text = "Start a project · Rohit.dev Studio · 2027 · ";
  return (
    <a
      className="badge"
      href="#contact"
      onClick={(e) => {
        e.preventDefault();
        scrollToId("contact");
      }}
    >
      <span className="sr-only">Start a project</span>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text>
          <textPath href="#ring">{text.toUpperCase()}</textPath>
        </text>
      </svg>
      <span className="badge__core" aria-hidden="true">↗</span>
    </a>
  );
}

export function Hero({ onReady }: { onReady: () => void }) {
  return (
    <section className="hero" id="top" aria-label="Introduction">
      <div className="hero__meta">
        <span>( Taking on projects for 2027 )</span>
        <span>Made in India, working worldwide</span>
      </div>
      <div className="hero__stage">
        <Kinetic lines={["We build what", "your business", "runs on"]} />
        <Toy onReady={onReady} />
      </div>
      <p className="hero__services">
        {services.map((s, i) => (
          <span key={s.id}>
            {i > 0 && <b aria-hidden="true">/</b>}
            <a
              href={`#${s.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToId(s.id);
              }}
            >
              {s.name}
            </a>
          </span>
        ))}
      </p>
      <div className="hero__foot">
        <p className="hero__lede">
          {studio.name} designs, builds and runs websites and software for businesses worldwide. Founded by {studio.founder} in Mumbai.
        </p>
        <div className="hero__actions">
          <Magnetic>
            <a
              className="btn btn--accent btn--lg"
              href="#services"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("services");
              }}
            >
              See our services <span aria-hidden="true">→</span>
            </a>
          </Magnetic>
          <a
            className="btn btn--line btn--lg"
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("contact");
            }}
          >
            Start a project
          </a>
        </div>
        <Badge />
      </div>
    </section>
  );
}
