import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { site } from "../data/site";
import { CAIRO } from "../lib/time";
import { GithubIcon } from "./Icons";

function NavClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: CAIRO,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);

  return (
    <span className="nav-clock">
      <i aria-hidden="true" />
      <span className="tabular-nums">{time}</span>
      <b>cairo</b>
    </span>
  );
}

export function Nav() {
  return (
    <header className="site-nav">
      <Link to="/" className="brand" aria-label="Lezer90 — home">
        <span className="brand-mark" aria-hidden="true">
          L90
        </span>
        <span className="brand-text">lezer90</span>
        <span className="brand-caret" aria-hidden="true" />
      </Link>

      <nav className="nav-links" aria-label="Primary">
        {site.nav.map((item) => (
          <NavLink key={item.href} to={item.href} end={item.href === "/"} className="nav-link">
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="nav-side">
        <NavClock />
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
      </div>
    </header>
  );
}
