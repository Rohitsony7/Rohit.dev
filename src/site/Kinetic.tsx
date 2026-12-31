import { useEffect, useRef } from "react";

/**
 * A big display line where every letter is its own width. Letters near the pointer
 * squeeze narrow and stretch tall, then ease back. Arrives with a short settle.
 */
export function Kinetic({ lines, as: Tag = "h1", className = "", dot = true }: { lines: string[]; as?: "h1" | "h2"; className?: string; dot?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chars = Array.from(el.querySelectorAll<HTMLSpanElement>(".k"));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const REST = 100;
    if (still) return;
    const cur = chars.map(() => 62 + Math.random() * 20);
    let px = -9999;
    let py = -9999;
    let raf = 0;
    let visible = true;
    let start = performance.now();
    let rects = chars.map((c) => c.getBoundingClientRect());
    const measure = () => (rects = chars.map((c) => c.getBoundingClientRect()));
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      measure();
    };
    const onScroll = () => measure();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        start = Math.min(start, performance.now());
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(el);
    const tick = (t: number) => {
      raf = 0;
      if (!visible) return;
      const intro = Math.min(1, (t - start) / 1400);
      let busy = intro < 1;
      chars.forEach((c, i) => {
        const r = rects[i];
        const d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py);
        const squeeze = Math.max(0, 1 - d / 300);
        const delay = Math.min(1, Math.max(0, intro * 1.6 - i * 0.025));
        const goal = REST - squeeze * 38 - (1 - delay) * 38;
        const next = cur[i] + (goal - cur[i]) * 0.14;
        if (Math.abs(next - cur[i]) > 0.05) busy = true;
        cur[i] = next;
        const k = (REST - next) / 38;
        c.style.fontStretch = `${next.toFixed(1)}%`;
        c.style.transform = k > 0.004 ? `scaleY(${(1 + k * 0.32).toFixed(3)})` : "";
      });
      // Keep running only while something moves or the pointer is over the line.
      if (busy || px > -9000) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const leave = () => {
      px = py = -9999;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);
  let n = 0;
  return (
    <Tag ref={ref} className={`kin ${className}`} aria-label={lines.join(" ") + (dot ? "." : "")}>
      {lines.map((line, li) => (
        <span className={`kin__line kin__line--${li}`} key={line} aria-hidden="true">
          {line.split(" ").map((word, wi) => (
            <span className="kin__word" key={wi}>
              {word.split("").map((c) => (
                <span className="k" key={n++}>
                  {c}
                </span>
              ))}
            </span>
          ))}
          {dot && li === lines.length - 1 && <span className="kin__dot" />}
        </span>
      ))}
    </Tag>
  );
}

/** Small mono label in brackets, like ( 01 ) Services. */
export function Label({ n, children }: { n?: string; children: string }) {
  return (
    <p className="label">
      {n && <span className="label__n">({n})</span>} {children}
    </p>
  );
}
