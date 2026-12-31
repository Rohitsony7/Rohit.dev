import { useEffect, useRef, useState } from "react";
import { isLowPower, prefersReducedMotion, scrollToId } from "../lib/motion";
import { services, studio } from "../data/studio";
import { accentNow } from "../data/accents";
import { Kinetic } from "./Kinetic";
import { Magnetic } from "./Magnetic";

/** The five services as a stack you can play with: drag to turn, click to pull apart. */
function Toy({ onReady }: { onReady: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [webgl, setWebgl] = useState(true);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let alive = true;
    let cleanup = () => {};
    import("../three/Stack")
      .then(({ Stack }) => {
        if (!alive) return;
        let s: InstanceType<typeof Stack>;
        try {
          s = new Stack({ canvas, reducedMotion: prefersReducedMotion(), lowPower: isLowPower(), onReady });
        } catch {
          setWebgl(false);
          onReady();
          return;
        }
        let open = false;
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
        const move = (e: PointerEvent) => {
          const r = canvas.getBoundingClientRect();
          const c = (v: number) => Math.max(-1, Math.min(1, v));
          s.setPointer(c(((e.clientX - r.left) / r.width) * 2 - 1), c(((e.clientY - r.top) / r.height) * 2 - 1));
          if (!drag) return;
          moved = Math.max(moved, Math.abs(e.clientX - sx));
          turn = base + (e.clientX - sx) / 160;
          s.setTurn(turn);
        };
        const up = () => {
          if (drag && moved < 5) {
            open = !open;
            s.setExplode(open ? 1 : 0);
          }
          drag = false;
        };
        const key = (e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open = !open;
            s.setExplode(open ? 1 : 0);
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") s.setTurn((turn += e.key === "ArrowLeft" ? -0.3 : 0.3));
        };
        const recolour = () => s.setTopColor(accentNow().slab);
        const io = new IntersectionObserver(([en]) => (en.isIntersecting && !document.hidden ? s.start() : s.stop()));
        const vis = () => (document.hidden ? s.stop() : s.start());
        canvas.addEventListener("pointerdown", down);
        window.addEventListener("pointermove", move, { passive: true });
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
          window.removeEventListener("pointerup", up);
          canvas.removeEventListener("keydown", key);
          window.removeEventListener("accent-change", recolour);
          document.removeEventListener("visibilitychange", vis);
          window.removeEventListener("resize", onResize);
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
    <div className="toy">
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
          Drag to turn. Click to pull it apart.
        </p>
      )}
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
