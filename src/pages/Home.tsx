import { Link } from "react-router-dom";
import { HeroType } from "../components/HeroType";
import { Terminal, ContactBar } from "../components/Terminal";
import { World, type WorldNode } from "../components/World";
import {
  ArrowUpRight,
  BlocksIcon,
  CubeIcon,
  GithubIcon,
  ModrinthIcon,
  ShapesIcon,
} from "../components/Icons";
import { site } from "../data/site";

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
    serif: "",
    body:
      "A native file manager that treats a folder as a workspace, with a local index and embeddings underneath.",
    foot: "open /apps",
    icon: <ShapesIcon className="cell-glyph" />,
  },
  {
    to: "/apps",
    hud: "02 / studio",
    title: "Sculk",
    serif: "",
    body:
      "A node studio for interfaces, compiling to React and TypeScript you could have written yourself.",
    foot: "open /apps",
    icon: <BlocksIcon className="cell-glyph" />,
  },
  {
    to: "/minecraft",
    hud: "03 / worlds",
    title: "CoreSMP",
    serif: "",
    body:
      "A paper server for 40+ players: a custom plugin, ten soulbound maces, and a look rebuilt for readability.",
    foot: "open /minecraft",
    icon: <CubeIcon className="cell-glyph" />,
  },
];

function HelloNode() {
  return (
    <div className="hero-copy node-in">
      <p className="hud">portfolio · est. 2019</p>

      <HeroType
        rows={[
          [{ text: "HELLO," }],
          [{ text: "I'M" }, { text: "lezer90", serif: true }],
        ]}
      />

      <p className="hero-sub">
        I build <b>native Linux tools in Rust</b>, careful web interfaces in TypeScript,
        and the Minecraft systems underneath a full lobby. Small programs, sharp edges,
        nothing left running that should not be.
      </p>

      <div className="hero-facts">
        <span>
          <i aria-hidden="true" />
          arch linux
        </span>
        <span>
          <i aria-hidden="true" />
          rust · typescript · java
        </span>
        <span>
          <i aria-hidden="true" />
          cairo
        </span>
      </div>

      <div className="hero-actions">
        <Link to="/apps" className="btn btn--filled">
          <ShapesIcon className="size-4" />
          the apps
        </Link>
        <Link to="/minecraft" className="btn">
          <CubeIcon className="size-4" />
          minecraft
        </Link>
        <a className="btn" href={site.github} target="_blank" rel="noreferrer">
          github
          <ArrowUpRight className="size-3.5" />
        </a>
      </div>
    </div>
  );
}

function WorkNode() {
  return (
    <div className="node-work">
      <div className="node-head">
        <p className="hud">02 / selected work</p>
        <h2 className="node-title">
          THREE THINGS <span className="serif">at once.</span>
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
          className="cell work-card work-card--pack"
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
    </div>
  );
}

function SignalNode() {
  return (
    <div className="node-signal">
      <p className="hud">03 / signal</p>
      <h2 className="node-title">
        SAY <span className="serif">hello.</span>
      </h2>
      <p className="c-text node-signal-text">
        Email is best for anything real. Discord for a quick word. The rest of the
        links go where you expect them to.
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

const NODES: WorldNode[] = [
  {
    id: "boot",
    tag: "00 / boot",
    x: 0,
    y: 0,
    className: "node--term",
    content: <Terminal boot="whoami" />,
  },
  { id: "hello", tag: "01 / hello", x: 1, y: 1, className: "node--hello", content: <HelloNode /> },
  { id: "work", tag: "02 / work", x: 0, y: 2, className: "node--work", content: <WorkNode /> },
  {
    id: "signal",
    tag: "03 / signal",
    x: 1.5,
    y: 2.25,
    className: "node--signal",
    content: <SignalNode />,
  },
];

export default function Home() {
  return <World nodes={NODES} />;
}
