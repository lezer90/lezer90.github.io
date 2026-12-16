import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Terminal, ContactBar, useCopy } from "../components/Terminal";
import { IntroTitle } from "../components/IntroTitle";
import { World, type WorldNode } from "../components/World";
import {
  ArrowUpRight,
  BlocksIcon,
  CubeIcon,
  DiscordIcon,
  GithubIcon,
  MailIcon,
  ModrinthIcon,
  ShapesIcon,
} from "../components/Icons";
import { services, site } from "../data/site";

const stack = [
  ["os", "arch linux · hyprland"],
  ["build", "cargo · vite · gradle"],
  ["runtime", "rust · node · java 21"],
  ["editor", "neovim"],
];

const work = [
  {
    to: "/apps",
    hud: "01 / desktop",
    title: "Aether",
    body:
      "A native file manager that treats a folder as a workspace, with a local index and embeddings underneath.",
    foot: "open /apps",
    icon: <ShapesIcon className="cell-glyph" />,
  },
  {
    to: "/apps",
    hud: "02 / studio",
    title: "Sculk",
    body:
      "A node studio for interfaces, compiling to React and TypeScript you could have written yourself.",
    foot: "open /apps",
    icon: <BlocksIcon className="cell-glyph" />,
  },
  {
    to: "/minecraft",
    hud: "03 / worlds",
    title: "CoreSMP",
    body:
      "A paper server for 40+ players: a custom plugin, ten soulbound maces, and a look rebuilt for readability.",
    foot: "open /minecraft",
    icon: <CubeIcon className="cell-glyph" />,
  },
];

function IntroNode() {
  return (
    <div className="intro">
      <p className="hud intro-eyebrow">00 / hello</p>

      <IntroTitle />

      <div className="intro-meta">
        <span>cairo</span>
        <span>rust · typescript · java</span>
      </div>
    </div>
  );
}

function WorkNode() {
  const { copied, copy } = useCopy();

  return (
    <div className="node-work">
      <div className="node-head">
        <p className="hud">02 / selected work</p>
        <h2 className="node-title">
          SELECTED <span className="serif">work.</span>
        </h2>
      </div>

      <div className="work-grid">
        {work.map((item) => (
          <Link to={item.to} className="cell work-card" key={item.title}>
            {item.icon}
            <span className="c-hud">{item.hud}</span>
            <h3 className="c-title is-lg">{item.title}</h3>
            <p className="c-text">{item.body}</p>
            <div className="c-foot">
              <span>{item.foot}</span>
              <ArrowUpRight className="size-4" />
            </div>
          </Link>
        ))}

        <a
          className="cell work-card"
          href={site.modrinth}
          target="_blank"
          rel="noreferrer"
        >
          <ModrinthIcon className="cell-glyph" />
          <span className="c-hud">04 / texture pack</span>
          <h3 className="c-title is-lg">PvP resource pack</h3>
          <p className="c-text">
            One palette across armor, tools and crystals. Shorter weapons, clearer
            swings, quieter effects.
          </p>
          <div className="c-foot">
            <span>modrinth</span>
            <ArrowUpRight className="size-4" />
          </div>
        </a>

        <a
          className="cell work-card work-card--wide"
          href={site.github}
          target="_blank"
          rel="noreferrer"
        >
          <div className="work-github">
            <GithubIcon className="size-5" />
            <div>
              <h3 className="c-title">More on GitHub</h3>
              <p className="c-text" style={{ marginTop: "0.35rem" }}>
                Public repositories, dotfiles, and the small utilities that never got a
                page of their own.
              </p>
            </div>
            <ArrowUpRight className="size-4" />
          </div>
        </a>
      </div>

      <div className="work-services">
        <div className="work-services-head">
          <p className="hud">services</p>
          <h3 className="work-services-title">
            WHAT I <span className="serif">build.</span>
          </h3>
          <p className="work-services-text">
            Commissions in web, Minecraft and small tools — pick a lane for the full
            breakdown, or reach out directly.
          </p>
        </div>

        <ul className="service-list" aria-label="Services">
          {services.map((service) => (
            <li className="service-item" key={service.id}>
              <span className="service-tag">{service.tag}</span>
              {service.title}
            </li>
          ))}
        </ul>

        <div className="service-actions">
          <Link className="link-arrow" to="/apps#services">
            web &amp; software <ArrowUpRight className="size-3" />
          </Link>
          <Link className="link-arrow" to="/minecraft#commissions">
            minecraft commissions <ArrowUpRight className="size-3" />
          </Link>

          <div className="service-reach">
            <button
              type="button"
              className="chip chip--reach"
              onClick={() => copy(site.discord, "discord")}
              aria-label={`Copy Discord handle ${site.discord}`}
            >
              <DiscordIcon className="size-4" />
              {copied === "discord" ? "handle copied" : site.discord}
            </button>
            <a className="chip chip--reach" href={`mailto:${site.email}`}>
              <MailIcon className="size-4" />
              {site.email}
            </a>
          </div>
        </div>

        <span className="visually-hidden-live" role="status" aria-live="polite">
          {copied ? "discord handle copied to clipboard" : ""}
        </span>
      </div>
    </div>
  );
}

function SignalNode() {
  return (
    <div className="node-signal">
      <p className="hud">03 / signal</p>
      <h2 className="node-title">
        LET&apos;S WORK <span className="serif">together.</span>
      </h2>
      <p className="c-text node-signal-text">
        Discord is the fastest way to reach me — copy the handle and message me there.
        Email works too, if you would rather write something longer.
      </p>

      <ContactBar />

      <div className="machine-block">
        <p className="hud">machine</p>
        <div className="kv">
          {stack.map(([key, value]) => (
            <div className="kv-row" key={key}>
              <span className="kv-key">{key}</span>
              <span className="kv-leader" aria-hidden="true" />
              <span className="kv-val">{value}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="node-signal-foot">
        <span>#</span> I use Arch, btw · {site.location}
      </p>
    </div>
  );
}

export default function Home() {
  // The tour waits at the terminal until its command has been run.
  const [open, setOpen] = useState(false);
  const { hash } = useLocation();
  // `/#signal` arrives from the contact CTAs on the sub-routes. Releasing the
  // hold during render (not after the first frame) matters: the camera clamps
  // on its very first frame, so a late release would drag the visitor back to
  // the terminal before the scroll could land.
  const releaseHold = hash === "#signal";

  const handleRun = useCallback((name: string) => {
    if (name === "whoami") setOpen(true);
  }, []);

  // The signal stop is the last leg, so the bottom of the document is the stop.
  useEffect(() => {
    if (!releaseHold) return;
    const frame = requestAnimationFrame(() => {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "auto",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [releaseHold]);

  // Stable identity — a new array would restart the camera and snap the plane.
  const nodes = useMemo<WorldNode[]>(
    () => [
      {
        id: "intro",
        tag: "00 / hello",
        x: 0,
        y: 0,
        className: "node--intro",
        content: <IntroNode />,
      },
      {
        id: "whoami",
        tag: "01 / whoami",
        x: 1.15,
        y: 1.1,
        className: "node--term",
        content: <Terminal boot="whoami" onRun={handleRun} />,
      },
      {
        id: "work",
        tag: "02 / selected work",
        x: -1.2,
        y: 2.25,
        className: "node--work",
        content: <WorkNode />,
      },
      {
        id: "signal",
        tag: "03 / signal",
        x: 1.4,
        y: 3.4,
        className: "node--signal",
        content: <SignalNode />,
      },
    ],
    [handleRun],
  );

  return <World nodes={nodes} holdAt={releaseHold ? null : 1} holdOpen={open} />;
}
