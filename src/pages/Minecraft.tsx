import { site } from "../data/site";
import { ArrowUpRight, GithubIcon, ModrinthIcon } from "../components/Icons";
import { GlitchText } from "../components/GlitchText";
import { Kinetic } from "../components/Kinetic";
import { Magnetic } from "../components/Magnetic";
import { ModelViewer, type ModelItem } from "../components/ModelViewer";
import { NextPage } from "../components/NextPage";
import { PageHeader } from "../components/PageHeader";
import { Reveal } from "../components/Reveal";
import { SectionHead } from "../components/SectionHead";
import { TiltCard } from "../components/TiltCard";

const models: ModelItem[] = [
  { id: "sword", label: "Sword", file: "Sword.glb", note: "PvP asset" },
  { id: "mjolnir", label: "Mjolnir", file: "Mjolnir.glb", note: "Soulbound" },
  { id: "pizza", label: "Pizza", file: "Pizza.glb", note: "for the bit" },
];

const serverStats = [
  ["40+", "concurrent players"],
  ["20", "tick target"],
  ["Paper", "server core"],
  ["Java 21", "plugin runtime"],
];

const ops = [
  {
    n: "01",
    title: "Performance first",
    body: "Spark profiles before every balance or config change. Entity, chunk, and hopper budgets are treated as real constraints, not suggestions.",
  },
  {
    n: "02",
    title: "Stability by default",
    body: "Pinned plugin versions, staged restarts, a watchdog, and a rollback path. Uptime is a feature players feel before they notice it.",
  },
  {
    n: "03",
    title: "Backups that restore",
    body: "Scheduled world and plugin-data snapshots with restore drills. A backup that has never been restored is only a rumour.",
  },
  {
    n: "04",
    title: "Gameplay systems",
    body: "Ranks, economy loops, and events tuned around retention and fair play rather than grind. Community rules are enforced with tooling, not guesswork.",
  },
];

const maces = [
  {
    name: "Thunder",
    role: "Burst",
    accent: "#ffd76a",
    tier: "II",
    cost: 6,
    ability: "Charged hits chain a lightning arc to the next target.",
  },
  {
    name: "Speed",
    role: "Tempo",
    accent: "#3fe0d0",
    tier: "I",
    cost: 3,
    ability: "Landing a hit grants a short burst of movement speed.",
  },
  {
    name: "Strength",
    role: "Pressure",
    accent: "#ffb27a",
    tier: "II",
    cost: 5,
    ability: "Spends energy for a heavy strike with amplified knockback.",
  },
  {
    name: "Health",
    role: "Sustain",
    accent: "#ff9db0",
    tier: "I",
    cost: 4,
    ability: "Converts a full meter into regeneration out of combat.",
  },
  {
    name: "Wind",
    role: "Mobility",
    accent: "#a2f7ee",
    tier: "II",
    cost: 7,
    ability: "A charged slam launches the wielder in the aimed direction.",
  },
  {
    name: "Inferno",
    role: "Burn",
    accent: "#ff6b4a",
    tier: "II",
    cost: 8,
    ability: "Ignites the target and leaves a short-lived flame ring.",
  },
  {
    name: "Frost",
    role: "Control",
    accent: "#7cddff",
    tier: "I",
    cost: 4,
    ability: "Hits stack slow; a full stack briefly freezes movement.",
  },
  {
    name: "Void",
    role: "Displace",
    accent: "#6ea8ff",
    tier: "II",
    cost: 9,
    ability: "Pulls targets inward, then blinks the wielder behind them.",
  },
  {
    name: "Wealth",
    role: "Economy",
    accent: "#f2c879",
    tier: "I",
    cost: 2,
    ability: "Finishing blows roll bonus drops and doubled experience.",
  },
  {
    name: "Hunter",
    role: "Tracking",
    accent: "#9fe8d8",
    tier: "II",
    cost: 6,
    ability: "Marks a fleeing target and reveals its trail for a few seconds.",
  },
];

const mechanics = [
  [
    "Soulbinding",
    "Bound to its owner. On death the mace returns — with its energy pool drained back to zero.",
  ],
  [
    "Energy · 0–10",
    "Every mace runs on a ten-point meter. Abilities spend points; landed hits and downtime refill them. Zero is inert, ten is primed.",
  ],
  [
    "Tier I / II",
    "Tier I ships the base passive. Tier II unlocks the active ability plus a second modifier, tracked per player and per mace.",
  ],
  [
    "Combat",
    "Server-authoritative hit resolution, per-player cooldowns, and event-driven effects. Balance lives in config.",
  ],
];

const tiers = [
  {
    tier: "Tier I",
    label: "Bound baseline",
    body: "Base stats, the passive keyword, and a 0–10 energy pool. Every mace starts here once bound.",
    points: ["passive online", "energy 0–10", "soulbound on death"],
  },
  {
    tier: "Tier II",
    label: "Awakened",
    body: "Unlocks the active ability, adds a second modifier, and raises the energy ceiling for the ability only.",
    points: ["active ability", "+1 modifier", "energy routing"],
  },
];

const packHighlights = [
  ["Blue kit", "Netherite armor, tools, elytra, and enchant glint share one palette."],
  ["Shorter weapons", "Less screen coverage, clearer swing arcs, easier target tracking."],
  ["Mace clarity", "Breach and Density maces are visually distinct at a glance."],
  ["Low-noise effects", "Small fire and removed burning or explosion particles in fights."],
  ["Shield status", "Durability and cooldown are readable on the shield itself."],
  ["Crystals & anchors", "Blue end crystals, respawn anchors, pearls, and charge effects."],
];

const gallery = [
  {
    src: "anchor-crystal.webp",
    alt: "Blue respawn anchor and end crystal textures from the resource pack",
    label: "Crystals & anchor",
    span: true,
  },
  {
    src: "armor-elytra.webp",
    alt: "Blue netherite armor and elytra from the resource pack",
    label: "Armor & elytra",
    span: false,
  },
  {
    src: "tools.webp",
    alt: "Short blue netherite tools from the resource pack",
    label: "Tools",
    span: false,
  },
  {
    src: "blocks.webp",
    alt: "Outlined ores and blue-themed blocks from the resource pack",
    label: "Blocks & ores",
    span: false,
  },
  {
    src: "low-fire.webp",
    alt: "Reduced fire overlay for better PvP visibility",
    label: "Low fire",
    span: false,
  },
];

export default function Minecraft() {
  return (
    <main id="main" className="page-enter relative">
      <PageHeader
        path="~/minecraft"
        title="Minecraft"
        meta="[ 03 / worlds & ops ]"
        lede="CoreSMP is a survival server I've run for a while — custom combat plugins, ten bound maces, a 3D viewer, and a PvP pack. It's where a lot of my systems work gets tested by real players."
      >
        <div className="flex flex-wrap gap-2">
          {["PaperMC", "Java", "Three.js", "16x"].map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      </PageHeader>

      <div className="container-x relative py-20 md:py-28">
        {/* CoreSMP */}
        <article id="coresmp" data-spine="CoreSMP" className="relative scroll-mt-28">
          <div
            className="pointer-events-none absolute -right-4 -top-16 hidden select-none lg:block"
            aria-hidden="true"
          >
            <p className="index-ghost">40</p>
          </div>

          <Reveal>
            <SectionHead index="01" label="CoreSMP" meta="server operations" />
          </Reveal>

          <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <Kinetic x={-16} rot={-0.35} className="origin-left">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                    Survival · PaperMC · private stack
                  </p>
                  <h2 className="mt-4 font-display text-[clamp(2.6rem,5.5vw,4.4rem)] font-medium leading-[0.92] tracking-[-0.045em] text-ink">
                    40+ players.
                    <br />
                    One steady
                    <br />
                    tick loop<span className="text-accent">.</span>
                  </h2>
                </Kinetic>
                <p className="mt-6 max-w-md text-[15px] leading-[1.8] text-dim">
                  CoreSMP is a long-running survival server where the interesting
                  problems are operational: keeping ticks inside budget, keeping
                  plugins compatible, and keeping the world recoverable when something
                  inevitably breaks.
                </p>

                <div className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
                  {serverStats.map(([value, label]) => (
                    <div key={label} className="group bg-panel p-4 transition-colors hover:bg-raised sm:p-5">
                      <p className="font-display text-2xl tracking-tight text-ink">
                        {value}
                      </p>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <TiltCard max={3}>
                <div className="panel corner-frame overflow-hidden rounded-xl">
                  <div className="flex items-center justify-between border-b border-line bg-raised/50 px-5 py-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                      ops.checklist
                    </span>
                    <span className="flex items-center gap-1.5 font-mono text-[10px] text-accent">
                      <span className="size-1.5 animate-pulse rounded-full bg-accent" />
                      monitoring
                    </span>
                  </div>
                  <div>
                    {ops.map((item) => (
                      <div
                        key={item.n}
                        className="group grid grid-cols-[34px_1fr] gap-4 border-b border-line/70 px-5 py-5 transition-colors last:border-none hover:bg-raised/40"
                      >
                        <span className="font-mono text-[10px] tracking-[0.16em] text-faint transition-colors group-hover:text-accent">
                          {item.n}
                        </span>
                        <div>
                          <p className="font-display text-[16px] tracking-tight text-ink">
                            {item.title}
                          </p>
                          <p className="mt-1.5 text-[13px] leading-relaxed text-dim">
                            {item.body}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-line bg-[#080a0b] px-5 py-4 font-mono text-[10.5px] leading-relaxed text-faint">
                    <p>
                      <span className="text-accent">$</span> spark profiler start
                      --timeout 60
                    </p>
                    <p className="text-dim">profiling tick loop · 20.0 TPS target</p>
                    <p>
                      <span className="text-accent">$</span> systemctl status coresmp
                    </p>
                    <p className="text-dim">active (running) · world saves healthy</p>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          </div>
        </article>

        <div className="diagonal-rule my-20 md:my-28" />

        {/* Soulbound Maces */}
        <article id="plugins" data-spine="Maces" className="relative scroll-mt-28">
          <Reveal>
            <SectionHead index="02" label="Custom plugins" meta="ten soulbound maces" />
          </Reveal>

          <Reveal className="mt-10 md:mt-14">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
              PaperMC · Java 21 · custom combat system
            </p>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
              <Kinetic x={-14} rot={-0.35} className="origin-left">
                <h2 className="font-display text-[clamp(2.4rem,5.5vw,4.4rem)] font-medium leading-[0.92] tracking-[-0.045em] text-ink">
                  Soulbound
                  <br />
                  <GlitchText text="Maces" />
                  <span className="text-accent">.</span>
                </h2>
              </Kinetic>
              <p className="max-w-md text-[15px] leading-[1.8] text-dim">
                Ten bound maces, each with a distinct role, a 0–10 energy pool, and two
                progression tiers. Bound to its owner, a mace survives death — for a
                price.
              </p>
            </div>
          </Reveal>

          {/* Energy + tiers */}
          <div className="mt-10 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <Reveal>
              <div className="panel corner-frame h-full overflow-hidden rounded-xl">
                <div className="flex items-center justify-between border-b border-line bg-raised/50 px-5 py-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    energy.meter
                  </span>
                  <span className="font-mono text-[10px] text-accent">0 → 10</span>
                </div>
                <div className="p-5">
                  <div className="flex items-baseline justify-between">
                    <p className="font-display text-2xl tracking-tight text-ink">
                      Ten points. No free uptime.
                    </p>
                    <span className="font-mono text-[10px] text-faint">0-10</span>
                  </div>
                  <div className="energy-row mt-5" aria-hidden="true">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <span key={i} className={`energy-cell ${i < 7 ? "is-on" : ""}`} />
                    ))}
                  </div>
                  <div className="mt-2 flex justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
                    <span>0 · inert</span>
                    <span>5 · charged</span>
                    <span>10 · primed</span>
                  </div>
                  <p className="mt-5 text-[13px] leading-relaxed text-dim">
                    Abilities draw from the meter. Landed hits return a fraction, and
                    idle time regenerates the rest. A soulbound respawn always resets the
                    pool to zero, so dying has a real cost.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <div className="grid h-full gap-4 sm:grid-cols-2">
                {tiers.map((item) => (
                  <div
                    key={item.tier}
                    className="panel group relative overflow-hidden rounded-xl p-5 transition-colors hover:border-bright"
                  >
                    <span className="absolute -right-3 -top-4 font-mono text-[4rem] leading-none text-ink/[0.04]">
                      {item.tier === "Tier I" ? "I" : "II"}
                    </span>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-accent">
                      {item.tier}
                    </p>
                    <p className="mt-1 font-display text-xl tracking-tight text-ink">
                      {item.label}
                    </p>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-dim">
                      {item.body}
                    </p>
                    <ul className="mt-4 space-y-1.5 border-t border-line pt-3">
                      {item.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-faint"
                        >
                          <span className="size-1 rounded-full bg-accent/60" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Ten maces */}
          <div className="mt-4 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 xl:grid-cols-5">
            {maces.map((mace, i) => (
              <Reveal key={mace.name} delay={(i % 5) * 60} className="h-full">
                <div className="group relative flex h-full flex-col bg-panel p-5 transition-colors duration-300 hover:bg-raised">
                  <span
                    className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-40 transition-opacity duration-300 group-hover:opacity-100"
                    style={{ background: mace.accent }}
                  />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-faint">
                      {String(i + 1).padStart(2, "0")} / 10
                    </span>
                    <span
                      className="rounded-full border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em]"
                      style={{ borderColor: `${mace.accent}55`, color: mace.accent }}
                    >
                      T{mace.tier}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-2xl tracking-tight text-ink">
                    {mace.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em]" style={{ color: mace.accent }}>
                    {mace.role}
                  </p>
                  <p className="mt-4 flex-1 text-[12px] leading-relaxed text-dim">
                    {mace.ability}
                  </p>
                  <div className="mt-5 border-t border-line pt-3">
                    <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.12em] text-faint">
                      <span>energy</span>
                      <span>{mace.cost} / 10</span>
                    </div>
                    <div className="energy-row mt-2">
                      {Array.from({ length: 10 }).map((_, cell) => (
                        <span
                          key={cell}
                          className={`energy-cell ${cell < mace.cost ? "is-on" : ""}`}
                          style={{
                            borderColor:
                              cell < mace.cost ? `${mace.accent}aa` : undefined,
                            background: cell < mace.cost ? mace.accent : undefined,
                            boxShadow:
                              cell < mace.cost
                                ? `0 0 10px ${mace.accent}44`
                                : undefined,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
            <Reveal className="min-w-0">
              <div className="panel h-full overflow-hidden rounded-xl">
                <div className="border-b border-line bg-raised/50 px-5 py-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    combat.rules
                  </span>
                </div>
                <dl>
                  {mechanics.map(([key, value]) => (
                    <div
                      key={key}
                      className="grid gap-1.5 border-b border-line/70 px-5 py-4 last:border-none sm:grid-cols-[130px_1fr] sm:gap-5"
                    >
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
                        {key}
                      </dt>
                      <dd className="text-[13px] leading-relaxed text-dim">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>

            <Reveal delay={100} className="min-w-0">
              <div className="panel h-full overflow-hidden rounded-xl">
                <div className="flex items-center justify-between border-b border-line bg-raised/50 px-5 py-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    maces.yml
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
                    config
                  </span>
                </div>
                <pre
                  tabIndex={0}
                  role="region"
                  aria-label="maces.yml configuration sample"
                  className="overflow-x-auto p-5 font-mono text-[10.5px] leading-[1.9] text-dim"
                >
{`maces:
  thunder:   { tier: II, energy: 6, ability: chain_arc }
  speed:     { tier: I,  energy: 3, ability: haste_on_hit }
  strength:  { tier: II, energy: 5, ability: heavy_strike }
  health:    { tier: I,  energy: 4, ability: mend }
  wind:      { tier: II, energy: 7, ability: wind_launch }
  inferno:   { tier: II, energy: 8, ability: flame_ring }
  frost:     { tier: I,  energy: 4, ability: frost_stack }
  void:      { tier: II, energy: 9, ability: blink_pull }
  wealth:    { tier: I,  energy: 2, ability: loot_roll }
  hunter:    { tier: II, energy: 6, ability: mark_prey }`}
                </pre>
                <div className="border-t border-line px-5 py-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
                    runtime
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {[
                      "Paper API",
                      "Adventure",
                      "PersistentDataContainer",
                      "custom events",
                      "cooldowns",
                    ].map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-panel/40 px-5 py-4">
            <p className="font-mono text-[10.5px] leading-relaxed text-faint">
              Plugin source is private. Server owners can ask for a feature walkthrough.
            </p>
            <a
              href={`mailto:${site.email}?subject=CoreSMP%20plugins`}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim transition-colors hover:text-accent"
            >
              request details →
            </a>
          </Reveal>
        </article>

        <div className="diagonal-rule my-20 md:my-28" />

        {/* 3D Models */}
        <article id="models" data-spine="Viewer" className="relative scroll-mt-28">
          <Reveal>
            <SectionHead index="03" label="3D models" meta="glTF · WebGL" />
          </Reveal>

          <Reveal className="mt-10 flex flex-wrap items-end justify-between gap-6 md:mt-14">
            <div>
              <Kinetic x={-12} rot={-0.3} className="origin-left">
                <h2 className="font-display text-[clamp(2.2rem,4.8vw,3.8rem)] font-medium leading-[0.95] tracking-[-0.04em] text-ink">
                  Inspect the assets<span className="text-accent">.</span>
                </h2>
              </Kinetic>
              <p className="mt-4 max-w-xl text-[15px] leading-[1.8] text-dim">
                Real game assets, rendered in the browser with Three.js. Orbit, zoom,
                and switch between <span className="text-ink">Sword</span>,{" "}
                <span className="text-ink">Mjolnir</span>, and{" "}
                <span className="text-ink">Pizza</span>. Everything is a local{" "}
                <span className="font-mono text-[13px] text-ink">.glb</span> file.
              </p>
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
              WebGL · PBR · soft shadows
            </p>
          </Reveal>

          <Reveal delay={100} className="mt-8">
            <ModelViewer models={models} />
          </Reveal>
        </article>

        <div className="diagonal-rule my-20 md:my-28" />

        {/* Resource Pack */}
        <article id="pack" data-spine="Pack" className="relative scroll-mt-28">
          <Reveal>
            <SectionHead index="04" label="PvP resource pack" meta="6.7k+ downloads" />
          </Reveal>

          <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <Reveal className="min-w-0">
              <TiltCard max={4}>
                <div className="panel corner-frame rounded-xl p-6 sm:p-8">
                  <div className="flex items-center gap-4">
                    <img
                      src={`${import.meta.env.BASE_URL}pack/icon.webp`}
                      alt="Lezer90's PvP Resource Pack icon"
                      width={72}
                      height={72}
                      loading="lazy"
                      className="size-16 rounded-xl border border-line bg-raised object-cover sm:size-[72px]"
                    />
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-accent">
                        Modrinth · resource pack
                      </p>
                      <h2 className="mt-1.5 font-display text-2xl leading-tight tracking-tight text-ink sm:text-3xl">
                        Lezer90's
                        <br />
                        PvP Pack
                      </h2>
                    </div>
                  </div>

                  <p className="mt-6 text-[14px] leading-relaxed text-dim">
                    A clean, competitive, blue-themed pack built for visibility and
                    consistency. Every change targets the same goal: fewer distractions
                    between the player and the fight.
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
                    {[
                      ["6.7k+", "downloads"],
                      ["16x", "resolution"],
                      ["1.21+", "supported"],
                      ["CC", "BY-NC-SA 4.0"],
                    ].map(([value, label]) => (
                      <div key={label} className="bg-panel p-3.5">
                        <p className="font-mono text-sm text-ink">{value}</p>
                        <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-faint">
                          {label}
                        </p>
                      </div>
                    ))}
                  </div>

                  <Magnetic className="mt-6 w-full">
                    <a
                      href={site.modrinth}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn btn-primary w-full"
                    >
                      <ModrinthIcon className="size-3.5" />
                      Download on Modrinth
                      <ArrowUpRight className="size-3.5" />
                    </a>
                  </Magnetic>
                  <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
                    blue · red · orange variants
                  </p>
                </div>
              </TiltCard>
            </Reveal>

            <Reveal delay={100}>
              <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
                {packHighlights.map(([title, body]) => (
                  <div key={title} className="bg-panel p-5 transition-colors hover:bg-raised">
                    <p className="font-mono text-[11px] text-ink">{title}</p>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-faint">
                      {body}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-panel/40 px-5 py-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  works with every gamemode
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {["Mace", "Crystal", "Sword", "Axe", "UHC"].map((mode) => (
                    <span key={mode} className="tag">
                      {mode}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-10">
            <div className="grid gap-3 sm:grid-cols-2">
              {gallery.map((shot) => (
                <figure
                  key={shot.src}
                  className={`group overflow-hidden rounded-lg border border-line bg-panel ${
                    shot.span ? "sm:col-span-2" : ""
                  }`}
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={`${import.meta.env.BASE_URL}pack/${shot.src}`}
                      alt={shot.alt}
                      loading="lazy"
                      width={1100}
                      height={619}
                      className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.015]"
                    />
                    <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/[0.03]" />
                  </div>
                  <figcaption className="flex items-center justify-between border-t border-line px-4 py-2.5">
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-dim">
                      {shot.label}
                    </span>
                    <span className="font-mono text-[9px] text-faint">in-game</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-4 font-mono text-[9.5px] uppercase tracking-[0.12em] text-faint">
              screenshots from the Modrinth listing · textures credited in-pack
            </p>
          </Reveal>
        </article>

        <div className="mt-20 md:mt-28">
          <Reveal>
            <NextPage
              label="apps"
              title="Desktop & web software"
              href="/apps"
              note="Aether, a native file manager, and Sculk, a visual application studio."
            />
          </Reveal>
        </div>

        <Reveal className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
            more work on GitHub and Modrinth
          </p>
          <div className="flex gap-2">
            <Magnetic>
              <a
                href={site.github}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-ghost"
              >
                <GithubIcon className="size-3.5" /> GitHub
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={site.modrinth}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-ghost"
              >
                <ModrinthIcon className="size-3.5" /> Modrinth
              </a>
            </Magnetic>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
