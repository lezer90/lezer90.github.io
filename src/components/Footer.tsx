import { site } from "../data/site";

export function Footer({ withDock = false }: { withDock?: boolean }) {
  return (
    <footer className={`site-foot${withDock ? " has-dock" : ""}`}>
      <span className="foot-note">
        <i aria-hidden="true" /> © {new Date().getFullYear()} {site.name}
      </span>

      <div className="foot-links">
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={site.github} target="_blank" rel="noreferrer">
          github
        </a>
        <a href={site.modrinth} target="_blank" rel="noreferrer">
          modrinth
        </a>
        <span>discord · {site.discord}</span>
        <span>arch btw</span>
      </div>
    </footer>
  );
}
