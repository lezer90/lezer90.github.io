import { Link } from "react-router-dom";
import { HeroType } from "../components/HeroType";
import { Terminal } from "../components/Terminal";
import { Reveal } from "../components/Reveal";
import { ArrowUpRight, AsteriskIcon, BlocksIcon, CubeIcon, ShapesIcon } from "../components/Icons";
import { site } from "../data/site";

const stack = [
  ["os", "arch linux · hyprland"],
  ["build", "cargo · vite · gradle"],
  ["runtime", "rust · node · java 21"],
  ["editor", "neovim"],
];

export default function Home() {
  return (
    <main id="main">
      <section className="hero">
        <div className="hero-copy">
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

        <span className="cue" aria-hidden="true">
          scroll <b>[ 01 ]</b>
        </span>
      </section>

      <section className="bento" aria-label="At a glance">
        <Reveal className="c-7">
          <Terminal />
        </Reveal>

        <Reveal delay={70} className="c-5">
          <article className="cell" style={{ height: "100%" }}>
            <AsteriskIcon className="cell-glyph" />
            <span className="c-hud">identity</span>
            <div className="flex items-center gap-3">
              <span className="avatar-frame" aria-hidden="true">
                <span className="avatar-fallback">L90</span>
              </span>
              <div className="min-w-0">
                <h2 className="c-title">{site.name}</h2>
                <p className="c-hud" style={{ marginTop: "0.2rem" }}>
                  @{site.handle}
                </p>
              </div>
            </div>
            <p className="c-text">{site.role}</p>
            <div className="c-foot">
              <span>{site.location}</span>
              <a className="link-arrow" href={site.github} target="_blank" rel="noreferrer">
                github <ArrowUpRight className="size-3" />
              </a>
            </div>
          </article>
        </Reveal>

        <Reveal delay={90} className="c-5">
          <article className="cell cell--accent" style={{ height: "100%" }}>
            <BlocksIcon className="cell-glyph" />
            <span className="c-hud">currently</span>
            <h2 className="c-title is-lg">
              Shipping three things at once, and keeping all of them fast.
            </h2>
            <div className="c-foot">
              <span>aether · sculk · coresmp</span>
            </div>
          </article>
        </Reveal>

        <Reveal delay={110} className="c-7">
          <article className="cell" style={{ height: "100%" }}>
            <span className="c-hud">machine</span>
            <div className="kv">
              {stack.map(([key, value]) => (
                <div className="kv-row" key={key}>
                  <span className="kv-key">{key}</span>
                  <span className="kv-leader" aria-hidden="true" />
                  <span className="kv-val">{value}</span>
                </div>
              ))}
            </div>
            <p className="c-text">
              Everything above runs on the same machine that serves this page.
            </p>
          </article>
        </Reveal>

        <Reveal delay={130} className="c-6">
          <Link to="/apps" className="cell" style={{ height: "100%" }}>
            <ShapesIcon className="cell-glyph" />
            <span className="c-hud">02 / projects</span>
            <h2 className="c-title is-xl">
              Aether <span className="serif">and</span> Sculk
            </h2>
            <p className="c-text">
              A native file manager that treats a folder as a workspace, and a node studio
              that compiles to source you could have written yourself.
            </p>
            <div className="c-foot">
              <span>open /apps</span>
              <ArrowUpRight className="size-4" />
            </div>
          </Link>
        </Reveal>

        <Reveal delay={150} className="c-6">
          <Link to="/minecraft" className="cell" style={{ height: "100%" }}>
            <CubeIcon className="cell-glyph" />
            <span className="c-hud">03 / worlds</span>
            <h2 className="c-title is-xl">
              Core<span className="serif">SMP</span>
            </h2>
            <p className="c-text">
              A paper server for 40+ players, a custom energy plugin, ten soulbound maces, and
              a PvP pack built for readability.
            </p>
            <div className="c-foot">
              <span>open /minecraft</span>
              <ArrowUpRight className="size-4" />
            </div>
          </Link>
        </Reveal>
      </section>
    </main>
  );
}
