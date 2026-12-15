import { Link, NavLink } from "react-router-dom";
import { site } from "../data/site";
import { GithubIcon } from "./Icons";

export function Nav() {
  return (
    <header className="site-nav">
      <Link to="/" className="brand" aria-label="Lezer90 — home">
        <span className="brand-mark" aria-hidden="true">
          L90
        </span>
        <span>lezer90</span>
        <span className="brand-caret" aria-hidden="true" />
      </Link>

      <nav className="nav-links" aria-label="Primary">
        {site.nav.map((item) => (
          <NavLink key={item.href} to={item.href} end={item.href === "/"} className="nav-link">
            {item.label}
          </NavLink>
        ))}
      </nav>

      <a
        className="nav-shell"
        href={site.github}
        target="_blank"
        rel="noreferrer"
        aria-label="GitHub profile (opens in a new tab)"
      >
        <GithubIcon className="size-3.5" />
        <span className="hidden sm:inline">github</span>
      </a>
    </header>
  );
}
