import { links, studio } from "../data/studio";
import { scrollToId } from "../lib/motion";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="wrap footer__row">
        <nav className="footer__nav" aria-label="Elsewhere">
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={links.twitter} target="_blank" rel="noopener noreferrer">Twitter</a>
          <a href={links.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href={`mailto:${links.email}`}>{links.email}</a>
        </nav>
        <a
          href="#top"
          className="footer__top"
          onClick={(e) => {
            e.preventDefault();
            scrollToId("top");
          }}
        >
          Back to top ↑
        </a>
      </div>
      <p className="footer__mark" aria-label={studio.name}>
        <span aria-hidden="true">
          Rohit<b>.</b>dev
        </span>
      </p>
      <div className="wrap footer__base">
        <span>© {year} {studio.name}. Made in India.</span>
        <span>
          Designed and built by{" "}
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
            {studio.founder}
          </a>
        </span>
      </div>
    </footer>
  );
}
