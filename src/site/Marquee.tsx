import { services } from "../data/studio";

/** A slow band of the services, alternating solid and outlined. Pauses on hover and for reduced motion. */
export function Marquee() {
  const words = services.map((s) => s.name);
  const run = (copy: number) => (
    <div className="marquee__run" aria-hidden={copy > 0 ? "true" : undefined} key={copy}>
      {words.map((w, i) => (
        <span key={w} className={`marquee__word ${i % 2 ? "is-outline" : ""}`}>
          {w}
          <i className="marquee__gem" aria-hidden="true" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee" role="presentation">
      <div className="marquee__track">{[0, 1].map(run)}</div>
    </div>
  );
}
