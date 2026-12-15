import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { site } from "../data/site";
import { CAIRO } from "../lib/time";
import { AsteriskIcon, CubeIcon, GithubIcon, ShapesIcon } from "./Icons";

const SECTIONS = [
  { label: "index", href: "/", Icon: AsteriskIcon },
  { label: "apps", href: "/apps", Icon: ShapesIcon },
  { label: "minecraft", href: "/minecraft", Icon: CubeIcon },
];

function RailClock() {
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
    <span className="rail-clock">
      <i aria-hidden="true" />
      <span className="tabular-nums">{time}</span>
    </span>
  );
}

export function Rail() {
  return (
    <aside className="rail" aria-label="Sections">
      <Link to="/" className="rail-mark" aria-label="Lezer90 — home">
        <span className="rail-glyph" aria-hidden="true">
          L90
        </span>
        <span className="rail-mark-text">lezer90</span>
      </Link>

      <nav className="rail-nav" aria-label="Primary">
        {SECTIONS.map(({ label, href, Icon }) => (
          <NavLink key={href} to={href} end={href === "/"} className="rail-item">
            <Icon />
            <span className="rail-label">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="rail-foot">
        <RailClock />
        <a
          className="rail-item"
          href={site.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub profile (opens in a new tab)"
        >
          <GithubIcon />
          <span className="rail-label">github</span>
        </a>
      </div>
    </aside>
  );
}
