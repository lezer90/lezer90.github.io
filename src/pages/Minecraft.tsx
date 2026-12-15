import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { CommandLine } from "../components/CommandLine";
import { Counter } from "../components/Counter";
import { Footer } from "../components/Footer";
import { Reveal } from "../components/Reveal";
import { ArrowUpRight, BlocksIcon, CubeIcon, ModrinthIcon } from "../components/Icons";
import { ModelViewer, type ModelItem } from "../components/ModelViewer";
import { site } from "../data/site";

const models: ModelItem[] = [
  { id: "sword", label: "Sword", file: "Sword.glb", note: "pvp asset" },
  { id: "mjolnir", label: "Mjolnir", file: "Mjolnir.glb", note: "soulbound" },
  { id: "pizza", label: "Pizza", file: "Pizza.glb", note: "for the bit" },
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
    "A mace is bound to its owner. On death it returns — with its energy pool drained back to zero.",
  ],
  [
    "Combat",
    "Hit resolution is server-authoritative, cooldowns are per player, and every effect is event-driven. Balance lives in config.",
  ],
];

const tiers = [
  { tier: "Tier I", label: "one + one", body: "One passive, one ability." },
  { tier: "Tier II", label: "stacked", body: "Passive stacks, same ability, two more." },
];

const energySteps = [
  { point: "0", label: "broken" },
  { point: "1", label: "shattered" },
  { point: "2–4", label: "waking" },
  { point: "5", label: "pristine", base: true },
  { point: "6–10", label: "boosted" },
];

const abilityKeys = [
  ["rmb", "ability 1"],
  ["⇧ rmb", "ability 2"],
  ["f", "ability 3"],
] as const;

const pluginFeatures = [
  "reroll",
  "tier ii upgrade",
  "withdraw energy",
  "trust system",
  "config-driven",
];

type Mace = {
  name: string;
  role: string;
  accent: string;
  tier: "I" | "II";
  cost: number;
  ability: string;
};

const maces: Mace[] = [
  {
    name: "Thunder",
    role: "burst",
    accent: "#ffd76a",
    tier: "II",
    cost: 6,
    ability: "Charged hits chain a lightning arc to the next target.",
  },
  {
    name: "Speed",
    role: "tempo",
    accent: "#38e0c8",
    tier: "I",
    cost: 3,
    ability: "Landing a hit grants a short burst of movement speed.",
  },
  {
    name: "Strength",
    role: "pressure",
    accent: "#ffb27a",
    tier: "II",
    cost: 5,
    ability: "Spends energy for a heavy strike with amplified knockback.",
  },
  {
    name: "Health",
    role: "sustain",
    accent: "#ff9db0",
    tier: "I",
    cost: 4,
    ability: "Converts a full meter into regeneration out of combat.",
  },
  {
    name: "Wind",
    role: "mobility",
    accent: "#a8fff2",
    tier: "II",
    cost: 7,
    ability: "A charged slam launches the wielder in the aimed direction.",
  },
  {
    name: "Inferno",
    role: "burn",
    accent: "#ff855f",
    tier: "II",
    cost: 8,
    ability: "Ignites the target and leaves a short-lived flame ring.",
  },
  {
    name: "Frost",
    role: "control",
    accent: "#7cddff",
    tier: "I",
    cost: 4,
    ability: "Hits stack slow; a full stack briefly freezes movement.",
  },
  {
    name: "Void",
    role: "displace",
    accent: "#6b8cff",
    tier: "II",
    cost: 9,
    ability: "Pulls targets inward, then blinks the wielder behind them.",
  },
  {
    name: "Wealth",
    role: "economy",
    accent: "#f2c879",
    tier: "I",
    cost: 2,
    ability: "Finishing blows roll bonus drops and doubled experience.",
  },
  {
    name: "Hunter",
    role: "tracking",
    accent: "#9fe8d8",
    tier: "II",
    cost: 6,
    ability: "Marks a fleeing target and reveals its trail for a few seconds.",
  },
];

const gallery = [
  {
    src: "anchor-crystal.webp",
    alt: "Blue respawn anchor and end crystal textures from the resource pack",
    label: "crystals & anchor",
  },
  {
    src: "armor-elytra.webp",
    alt: "Netherite armor and elytra with a shared blue palette",
    label: "armor & elytra",
  },
  {
    src: "blocks.webp",
    alt: "Blue-accented block textures from the resource pack",
    label: "blocks",
  },
  {
    src: "low-fire.webp",
    alt: "Low fire texture used during fights",
    label: "low fire",
  },
  {
    src: "tools.webp",
    alt: "Shorter, clearer weapon and tool textures",
    label: "tools",
  },
  {
    src: "icon.webp",
    alt: "Resource pack icon",
    label: "pack icon",
  },
];

function MaceMeter({ mace }: { mace: Mace }) {
  return (
    <span
      className="mace-meter"
      style={{ "--meter": mace.accent } as CSSProperties}
      role="img"
      aria-label={`Energy cost ${mace.cost} of 10`}
    >
      {Array.from({ length: 10 }, (_, index) => (
        <span
          key={index}
          className={index < mace.cost ? "on" : undefined}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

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
            I run CoreSMP, write the Paper plugins behind it, model the gear in Blockbench, and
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
                Profiles come before balance changes. Entity, chunk, and hopper budgets are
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
              <span className="c-hud">02 / plugin · energy</span>
              <h2 className="c-title is-lg">Energy, 0–10</h2>

              <p className="c-text">
                Fill the meter by killing players or crafting energy bottles. Every death costs
                one.
              </p>

              <div
                className="ladder"
                role="img"
                aria-label="Energy ladder: 0 broken, 1 shattered, 2 to 4 waking, 5 pristine baseline, 6 to 10 boosted"
              >
                {energySteps.map((step) => (
                  <div
                    className={`stop${step.base ? " is-base" : ""}`}
                    key={step.point}
                  >
                    <span className="stop-num">{step.point}</span>
                    <span className="stop-label">{step.label}</span>
                  </div>
                ))}
              </div>

              <p className="plug-line">
                <b>0 → broken.</b> Repair at a pedestal: 5 diamonds · 5 emeralds · 1 nether
                star.
              </p>

              <div className="tiers">
                {tiers.map((tier) => (
                  <div className="tier" key={tier.tier}>
                    <div className="tier-name">
                      {tier.tier}
                      <span>{tier.label}</span>
                    </div>
                    <p>{tier.body}</p>
                  </div>
                ))}
              </div>
            </article>
          </Reveal>

          <Reveal delay={90} className="c-6">
            <article className="cell" style={{ height: "100%" }}>
              <BlocksIcon className="cell-glyph" />
              <span className="c-hud">02 / plugin · input</span>
              <h2 className="c-title is-lg">Three keys, five features</h2>

              <div className="keys">
                {abilityKeys.map(([key, label]) => (
                  <div className="key" key={key}>
                    <kbd>{key}</kbd>
                    <span>{label}</span>
                  </div>
                ))}
                <p className="key-note">cooldowns tick in the action bar</p>
              </div>

              <ul className="tags" aria-label="Plugin features">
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

          <Reveal delay={110} className="c-6">
            <article className="cell" style={{ height: "100%" }}>
              <span className="c-hud">03 / arsenal</span>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="c-title is-lg">Soulbound maces</h2>
                <span className="c-hud">ten · tier i / ii</span>
              </div>

              <div className="maces">
                {maces.map((mace) => (
                  <div
                    className="mace"
                    key={mace.name}
                    style={{ "--meter": mace.accent } as CSSProperties}
                  >
                    <span className="mace-id">
                      <span className="mace-name">{mace.name}</span>
                      <span className="mace-meta">
                        {mace.role}
                        <span className="mace-tier">tier {mace.tier}</span>
                      </span>
                    </span>
                    <span className="mace-ability">{mace.ability}</span>
                    <MaceMeter mace={mace} />
                  </div>
                ))}
              </div>
            </article>
          </Reveal>

          <Reveal delay={130} className="c-7">
            <article className="cell" style={{ height: "100%" }}>
              <span className="c-hud">04 / assets</span>
              <h2 className="c-title is-lg">Model viewer</h2>
              <p className="c-text">
                Assets modeled in Blockbench, framed here with orbit controls. Drag to turn,
                scroll to zoom.
              </p>
              <ModelViewer models={models} />
            </article>
          </Reveal>

          <Reveal delay={150} className="c-5">
            <article className="cell" style={{ height: "100%" }}>
              <ModrinthIcon className="cell-glyph" />
              <span className="c-hud">05 / pack</span>
              <h2 className="c-title is-lg">PvP resource pack</h2>
              <p className="c-text">
                One blue palette across armor, tools, and crystals. Shorter weapons, clearer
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

          <Reveal delay={170} className="c-12">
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
