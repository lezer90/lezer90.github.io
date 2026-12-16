import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { CommandLine } from "../components/CommandLine";
import { Counter } from "../components/Counter";
import { Footer } from "../components/Footer";
import { Reveal } from "../components/Reveal";
import {
  ArrowUpRight,
  BlocksIcon,
  CubeIcon,
  DiscordIcon,
  ModrinthIcon,
} from "../components/Icons";
import { ModelViewer, type ModelItem } from "../components/ModelViewer";
import { services, site } from "../data/site";

const models: ModelItem[] = [
  { id: "sword", label: "Sword", file: "Sword.glb", note: "pvp asset" },
  { id: "mjolnir", label: "Mjolnir", file: "Mjolnir.glb", note: "soulbound" },
  { id: "pizza", label: "Pizza", file: "Pizza.glb", note: "for the bit" },
  {
    id: "trident",
    label: "Trident",
    file: "Poseidon's Trident.gif",
    note: "turntable capture",
    clip: {
      src: "Poseidon's Trident.gif",
      still: "Poseidon's Trident-still.png",
    },
  },
];

const serverStats = [
  ["40+", "concurrent players"],
  ["Paper", "server core"],
  ["Java 21", "plugin runtime"],
  ["20.0", "tick target"],
];

const mechanics = [
  [
    "Soulbinding",
    "A mace is bound to its owner. On death it comes back with its energy pool drained, never lost.",
  ],
  [
    "Combat",
    "Hit resolution is server-authoritative, cooldowns are per player, and every effect is event-driven. Balance lives in config.",
  ],
];

const maces = [
  { name: "Thunder", role: "burst", accent: "#7fe3ff", ability: "Charged hits chain a lightning arc to the next target." },
  { name: "Speed", role: "tempo", accent: "#4fdcff", ability: "Landing a hit grants a short burst of movement speed." },
  { name: "Strength", role: "pressure", accent: "#6ea8ff", ability: "A heavy strike with amplified knockback." },
  { name: "Health", role: "sustain", accent: "#86e6d6", ability: "Turns stored energy into regeneration out of combat." },
  { name: "Wind", role: "mobility", accent: "#a8f0ff", ability: "A charged slam launches the wielder in the aimed direction." },
  { name: "Inferno", role: "burn", accent: "#5aa9ff", ability: "Ignites the target and leaves a short-lived flame ring." },
  { name: "Frost", role: "control", accent: "#7cddff", ability: "Hits stack slow; a full stack briefly freezes movement." },
  { name: "Void", role: "displace", accent: "#6b8cff", ability: "Pulls targets inward, then blinks the wielder behind them." },
  { name: "Wealth", role: "economy", accent: "#9fc6ff", ability: "Finishing blows roll bonus drops and doubled experience." },
  { name: "Hunter", role: "tracking", accent: "#8ff0e0", ability: "Marks a fleeing target and reveals its trail for a few seconds." },
];

const pluginFeatures = [
  "reroll",
  "tier ii upgrade",
  "withdraw energy",
  "trust system",
  "config-driven",
];

const commissions = services.filter((service) => service.area === "minecraft");

function CommissionGlyph({ id }: { id: string }) {
  if (id === "plugins") return <BlocksIcon className="cell-glyph" />;
  if (id === "models") return <CubeIcon className="cell-glyph" />;
  return <ModrinthIcon className="cell-glyph" />;
}

const gallery = [
  {
    src: "anchor-crystal.webp",
    alt: "Blue respawn anchor and end crystal textures from the resource pack",
  },
  {
    src: "armor-elytra.webp",
    alt: "Netherite armor and elytra with a shared blue palette",
  },
  {
    src: "blocks.webp",
    alt: "Blue-accented block textures from the resource pack",
  },
  {
    src: "low-fire.webp",
    alt: "Low fire texture used during fights",
  },
  {
    src: "tools.webp",
    alt: "Shorter, clearer weapon and tool textures",
  },
  {
    src: "icon.webp",
    alt: "Resource pack icon",
  },
];

export default function Minecraft() {
  return (
    <>
      <main id="main" className="page">
        <header className="page-head">
          <p className="crumb">
            <span className="crumb-mark">~</span>/minecraft
          </p>
          <h1 className="page-title">
            Blocks, plugins, <span className="serif">and maces.</span>
          </h1>
          <p className="page-lede">
            I run CoreSMP, write the Paper plugin behind it, model the gear in Blockbench, and
            keep the PvP resource pack sharp. Everything here runs in production with a full
            lobby online.
          </p>
          <div className="head-meta">
            <span className="chip chip--accent">coresmp</span>
            <span className="chip">paper · java 21</span>
            <span className="chip">ten maces</span>
          </div>
        </header>

        <div className="stats">
          {serverStats.map(([value, key]) => (
            <div className="stat-cell" key={key}>
              <div className="stat-val">
                <Counter value={value} />
              </div>
              <div className="stat-key">{key}</div>
            </div>
          ))}
        </div>

        <div className="bento" style={{ padding: 0 }}>
          <Reveal className="c-7">
            <article className="cell" style={{ height: "100%" }}>
              <CubeIcon className="cell-glyph" />
              <span className="c-hud">01 / server</span>
              <h2 className="c-title is-lg">CoreSMP</h2>
              <p className="c-hud">paper · java 21</p>

              <p className="c-text">
                Profiles come before balance changes. Entity, chunk and hopper budgets are
                treated as real constraints; plugin versions are pinned; restarts are staged;
                world and plugin data snapshots are restored on a schedule rather than trusted.
              </p>

              <ul className="bullets">
                {mechanics.map(([title, body]) => (
                  <li key={title}>
                    <b>{title}.</b> {body}
                  </li>
                ))}
              </ul>

              <pre
                className="code"
                role="region"
                aria-label="CoreSMP stack outline"
                tabIndex={0}
              >
                {`coresmp/
  ├─ paper        1.21 · pinned
  ├─ plugin       java 21 · custom
  ├─ profiles     spark · per-release
  └─ backups      snapshot + restore drills`}
              </pre>
            </article>
          </Reveal>

          <Reveal delay={70} className="c-5">
            <article className="cell" style={{ height: "100%" }}>
              <BlocksIcon className="cell-glyph" />
              <span className="c-hud">02 / plugin</span>
              <h2 className="c-title is-lg">The energy plugin</h2>

              <p className="c-text">
                A custom Paper plugin that turns combat into a resource game. Damage, drops and
                cooldowns all read from one shared energy pool, and every rule is data-driven so
                balance moves without a redeploy.
              </p>

              <ul className="tags" aria-label="Plugin capabilities">
                {pluginFeatures.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>

              <p className="plug-line">
                <b>Trust.</b> Trusted allies catch the positive aura; everyone else gets the
                negative one.
              </p>
            </article>
          </Reveal>

          <Reveal delay={90} className="c-12">
            <article className="cell" style={{ height: "100%" }}>
              <span className="c-hud">03 / arsenal</span>
              <div className="armory-head">
                <h2 className="c-title is-lg">Ten soulbound maces</h2>
                <span className="c-hud">one per role</span>
              </div>
              <p className="c-text">
                A mace for every way a fight can go. Each binds to its owner and carries a
                short, readable ability, so the set stays learnable instead of overwhelming.
              </p>

              <div className="armory">
                {maces.map((mace, index) => (
                  <div
                    className="mace-chip"
                    key={mace.name}
                    style={{ "--accent": mace.accent, "--i": index } as CSSProperties}
                  >
                    <div className="mace-top">
                      <span className="mace-dot" aria-hidden="true" />
                      <span className="mace-name">{mace.name}</span>
                      <span className="mace-role">{mace.role}</span>
                    </div>
                    <p className="mace-ability">{mace.ability}</p>
                  </div>
                ))}
              </div>
            </article>
          </Reveal>

          <Reveal delay={100} className="c-12">
            <div className="section-head" id="commissions">
              <p className="hud">04 / commissions</p>
              <h2 className="section-title">
                BUILT FOR YOUR <span className="serif">server.</span>
              </h2>
              <p className="section-note">
                The same stack that runs CoreSMP, available for your world. Plugins,
                models and packs scoped to your server and tested with players online.
              </p>
            </div>
          </Reveal>

          {commissions.map((service, index) => (
            <Reveal key={service.id} delay={120 + index * 20} className="c-4">
              <article className="cell service-card" style={{ height: "100%" }}>
                <CommissionGlyph id={service.id} />
                <span className="c-hud">{service.tag} · commission</span>
                <h3 className="c-title is-lg">{service.title}</h3>
                <p className="c-text">{service.summary}</p>
                <ul className="tags" aria-label={`${service.title} deliverables`}>
                  {service.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}

          <Reveal delay={180} className="c-12">
            <div className="cell cell--row services-cta">
              <div>
                <span className="c-hud">open for commissions</span>
                <h2 className="c-title">Bring the idea.</h2>
                <p className="c-text">
                  Tell me the server, the mechanic or the look you want. Discord gets
                  the fastest reply, email works too.
                </p>
              </div>
              <Link className="btn btn--filled" to="/#signal">
                <DiscordIcon className="size-4" />
                reach out
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={110} className="c-7">
            <article className="cell" style={{ height: "100%" }}>
              <span className="c-hud">05 / assets</span>
              <h2 className="c-title is-lg">Model viewer</h2>
              <p className="c-text">
                Assets modeled in Blockbench, framed here with orbit controls. Drag to turn,
                scroll to zoom. The last tab is a recording — that one was never exported as
                a mesh.
              </p>
              <ModelViewer models={models} />
            </article>
          </Reveal>

          <Reveal delay={130} className="c-5">
            <article className="cell" style={{ height: "100%" }}>
              <ModrinthIcon className="cell-glyph" />
              <span className="c-hud">06 / pack</span>
              <h2 className="c-title is-lg">PvP resource pack</h2>
              <p className="c-text">
                One blue palette across armor, tools and crystals. Shorter weapons, clearer
                swings, quieter effects.
              </p>

              <div className="pack-grid is-two">
                {gallery.map((shot) => (
                  <figure className="pack-figure" key={shot.src}>
                    <img
                      src={`${import.meta.env.BASE_URL}pack/${shot.src}`}
                      alt={shot.alt}
                      width={640}
                      height={400}
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                ))}
              </div>

              <a
                className="btn btn--filled"
                href={site.modrinth}
                target="_blank"
                rel="noreferrer"
              >
                <ModrinthIcon className="size-4" />
                get the pack
                <ArrowUpRight className="size-4" />
              </a>
            </article>
          </Reveal>

          <Reveal delay={150} className="c-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link className="link-arrow" to="/apps">
                back · apps <ArrowUpRight className="size-3" />
              </Link>
              <Link className="link-arrow" to="/">
                back to index <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </Reveal>
        </div>
      </main>

      <Footer withDock />
      <CommandLine />
    </>
  );
}
