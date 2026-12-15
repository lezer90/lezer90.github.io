import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { CommandLine } from "../components/CommandLine";
import { Counter } from "../components/Counter";
import { Footer } from "../components/Footer";
import { Reveal } from "../components/Reveal";
import { Ticker } from "../components/Ticker";
import { ArrowUpRight, ModrinthIcon } from "../components/Icons";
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
          style={{ "--i": index } as CSSProperties}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export default function Minecraft() {
  return (
    <>
      <main id="main" className="page page-with-dock">
        <p className="crumb">
          <span className="crumb-mark">~</span>/minecraft
        </p>
        <h1 className="page-title">Blocks, plugins, and a mace for every fight.</h1>
        <p className="page-lede">
          I run CoreSMP, write the Paper plugins behind it, model the gear in Blockbench, and
          keep the PvP resource pack sharp. Everything here runs in production with a full
          lobby online.
        </p>

        <div className="stat-row">
          {serverStats.map(([value, key]) => (
            <div className="stat-cell" key={key}>
              <div className="stat-val">
                <Counter value={value} />
              </div>
              <div className="stat-key">{key}</div>
            </div>
          ))}
        </div>
        <Ticker
          items={[
            "coresmp · paper · java 21",
            "40+ players online",
            "0–10 energy",
            "tier i · bound baseline",
            "tier ii · awakened",
            "ten soulbound maces",
            "spark profiles before balance",
          ]}
          label="CoreSMP systems"
        />


        <Reveal>
          <article className="file-block" style={{ marginTop: "1.5rem" }}>
            <div className="file-side">
              <span className="file-index">01 / server</span>
              <h2 className="file-name">CoreSMP</h2>
              <p className="file-kind">paper · java 21</p>
              <p className="file-side-note">
                A public survival SMP for 40+ concurrent players, tuned for steady ticks and
                long uptimes.
              </p>
            </div>

            <div className="file-body">
              <p className="file-lede">
                Profiles come before balance changes. Entity, chunk, and hopper budgets are
                treated as real constraints; plugin versions are pinned; restarts are staged;
                world and plugin data snapshots are restored on a schedule rather than trusted.
              </p>

              <ul className="note-list">
                {mechanics.map(([title, body]) => (
                  <li key={title}>
                    <span>
                      <b>{title}.</b> {body}
                    </span>
                  </li>
                ))}
              </ul>

              <pre
                className="term-snippet"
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
            </div>
          </article>
        </Reveal>

        <Reveal delay={90}>
          <article className="file-block">
            <div className="file-side">
              <span className="file-index">02 / plugin</span>
              <h2 className="file-name">Energy, tiers, three keys</h2>
              <p className="file-kind">custom plugin · paper api</p>
              <p className="file-side-note">
                A month of building, tuned in config. Ten points decide whether a mace is
                scrap or a weapon.
              </p>
            </div>

            <div className="file-body">
              <p className="file-lede">
                Fill the meter by killing players or crafting energy bottles. Every death
                costs one.
              </p>

              <div
                className="energy-ladder"
                role="img"
                aria-label="Energy ladder: 0 broken, 1 shattered, 2 to 4 waking, 5 pristine baseline, 6 to 10 boosted"
              >
                {energySteps.map((step, index) => (
                  <div
                    className={`ladder-stop${step.base ? " is-base" : ""}`}
                    key={step.point}
                    style={{ "--i": index } as CSSProperties}
                  >
                    <span className="ladder-num">{step.point}</span>
                    <span className="ladder-label">{step.label}</span>
                  </div>
                ))}
              </div>

              <p className="plug-line">
                <b>0 → broken.</b> Repair at a pedestal: 5 diamonds · 5 emeralds · 1 nether
                star.
              </p>

              <div className="tier-pair">
                {tiers.map((tier) => (
                  <div className="tier-card" key={tier.tier}>
                    <div className="tier-name">
                      {tier.tier}
                      <span>{tier.label}</span>
                    </div>
                    <p>{tier.body}</p>
                  </div>
                ))}
              </div>

              <div className="keycaps">
                {abilityKeys.map(([key, label]) => (
                  <div className="keycap" key={key}>
                    <kbd>{key}</kbd>
                    <span>{label}</span>
                  </div>
                ))}
                <p className="keycap-note">cooldowns tick in the action bar</p>
              </div>

              <ul className="chips" aria-label="Plugin features">
                {pluginFeatures.map((feature, index) => (
                  <li key={feature} style={{ "--i": index } as CSSProperties}>
                    {feature}
                  </li>
                ))}
              </ul>

              <p className="plug-line">
                <b>Trust.</b> Trusted allies catch the positive aura; everyone else gets the
                negative one.
              </p>
            </div>
          </article>
        </Reveal>

        <Reveal delay={90}>
          <article className="file-block">
            <div className="file-side">
              <span className="file-index">03 / arsenal</span>
              <h2 className="file-name">Soulbound maces</h2>
              <p className="file-kind">ten · tier i / ii</p>
              <p className="file-side-note">
                Each mace binds to one owner and returns after death. The energy meter resets
                on return.
              </p>
            </div>

            <div className="file-body">
              <div className="mace-list">
                <div className="mace-row-head" aria-hidden="true">
                  <span>mace</span>
                  <span>role</span>
                  <span>tier</span>
                  <span>energy</span>
                  <span>ability</span>
                </div>

                {maces.map((mace) => (
                  <div className="mace-row" key={mace.name}>
                    <span className="mace-name">
                      <i style={{ background: mace.accent }} aria-hidden="true" />
                      {mace.name}
                    </span>
                    <span className="mace-meta is-table">{mace.role}</span>
                    <span className="mace-tier">tier {mace.tier}</span>
                    <MaceMeter mace={mace} />
                    <span className="mace-ability">{mace.ability}</span>
                    <span className="mace-meta is-inline">
                      {mace.role} · tier {mace.tier} · {mace.cost}/10 energy
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </Reveal>

        <Reveal delay={90}>
          <article className="file-block">
            <div className="file-side">
              <span className="file-index">04 / assets</span>
              <h2 className="file-name">Model viewer</h2>
              <p className="file-kind">glTF 2.0 · three.js</p>
              <p className="file-side-note">
                Assets modeled in Blockbench, framed here with orbit controls. Drag to turn,
                scroll to zoom.
              </p>
            </div>

            <div className="file-body">
              <ModelViewer models={models} />
            </div>
          </article>
        </Reveal>

        <Reveal delay={90}>
          <article className="file-block">
            <div className="file-side">
              <span className="file-index">05 / pack</span>
              <h2 className="file-name">PvP resource pack</h2>
              <p className="file-kind">modrinth · java</p>
              <p className="file-side-note">
                One blue palette across armor, tools, and crystals. Shorter weapons, clearer
                swings, quieter effects.
              </p>
            </div>

            <div className="file-body">
              <p className="file-lede">
                Built for fights: less screen coverage from weapons, distinct mace silhouettes,
                readable shield state, and low-noise fire and explosion effects.
              </p>

              <div className="pack-grid">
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
                    <figcaption>
                      <b>{shot.label}</b>
                      <span>texture</span>
                    </figcaption>
                  </figure>
                ))}
              </div>

              <div className="cta-row">
                <a className="cta" href={site.modrinth} target="_blank" rel="noreferrer">
                  <ModrinthIcon />
                  get the pack
                  <ArrowUpRight />
                </a>
                <Link className="cta is-quiet" to="/apps">
                  back · apps
                </Link>
              </div>
            </div>
          </article>
        </Reveal>
      </main>

      <Footer withDock />
      <CommandLine />
    </>
  );
}
