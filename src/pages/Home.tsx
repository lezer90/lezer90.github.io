import { Link } from "react-router-dom";
import { site } from "../data/site";
import { scrollToId } from "../lib/scroll";
import {
  ArrowDown,
  ArrowUpRight,
  GithubIcon,
  ModrinthIcon,
} from "../components/Icons";
import { GlitchText } from "../components/GlitchText";
import { Kinetic } from "../components/Kinetic";
import { Magnetic } from "../components/Magnetic";
import { Marquee } from "../components/Marquee";
import { Reveal } from "../components/Reveal";
import { SectionHead } from "../components/SectionHead";
import { Counter, LiveStats } from "../components/Telemetry";
import { Terminal } from "../components/Terminal";
import { TiltCard } from "../components/TiltCard";
import { TimezoneWidget } from "../components/TimezoneWidget";

const buildCards = [
  {
    index: "01",
    label: "Software",
    title: "Applications",
    copy: "Native desktop tools and web studios with typed cores, fast feedback, and interfaces that stay out of the way.",
    tags: ["Rust", "Linux", "React"],
    href: "/apps",
    cta: "See the apps",
    internal: true,
  },
  {
    index: "02",
    label: "Systems",
    title: "Linux & tooling",
    copy: "Arch on Wayland, a shell I assembled myself, and configs that make the machine feel like an extension of the work.",
    tags: ["Arch", "Wayland", "Nix"],
    href: site.github,
    cta: "Configs on GitHub",
    internal: false,
  },
  {
    index: "03",
    label: "Worlds",
    title: "Minecraft",
    copy: "Servers, custom plugins, 3D assets, and a PvP pack — gameplay systems built to hold up with 40 players online.",
    tags: ["Paper", "Java", "3D"],
    href: "/minecraft",
    cta: "Enter the world",
    internal: true,
  },
];

const method = [
  {
    n: "01",
    title: "Measure first",
    body: "Profiling and budgets before opinions. If something is slow, the numbers say exactly where.",
  },
  {
    n: "02",
    title: "Native where it matters",
    body: "Rust for desktop weight and a local index for instant retrieval; lean bundles and typed boundaries for the web.",
  },
  {
    n: "03",
    title: "Architecture over decoration",
    body: "State machines, isolated previews, explicit failure modes. A clean interface is a by-product of correct structure.",
  },
  {
    n: "04",
    title: "Maintain, don't abandon",
    body: "Backups that restore, logs that answer questions, upgrades that don't take the server down.",
  },
];

const work = [
  {
    n: "01",
    name: "Aether",
    detail: "Semantic file manager for Linux",
    meta: "Rust · local index · embeddings",
    href: "/apps",
    external: false,
  },
  {
    n: "02",
    name: "Sculk",
    detail: "Visual studio for composing web applications",
    meta: "React · TypeScript · Vite",
    href: "/apps",
    external: false,
  },
  {
    n: "03",
    name: "CoreSMP",
    detail: "40+ player survival server and plugin stack",
    meta: "PaperMC · Java · Ops",
    href: "/minecraft",
    external: false,
  },
  {
    n: "04",
    name: "PvP Resource Pack",
    detail: "Competitive blue-themed pack, 6.7k+ downloads",
    meta: "Minecraft · 16x · Modrinth",
    href: site.modrinth,
    external: true,
  },
];

const facts = [
  ["OS", "Arch Linux"],
  ["Session", "Wayland"],
  ["Editor", "Neovim"],
  ["Shell", "zsh"],
];

const stats = [
  { value: 40, suffix: "+", label: "players online" },
  { value: 10, suffix: "", label: "soulbound maces" },
  { value: 6.7, suffix: "k+", decimals: 1, label: "pack downloads" },
  { value: 20, suffix: " tps", label: "tick target" },
];

export default function Home() {
  return (
    <main id="main" className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden pt-24 sm:pt-28">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-80" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 diagonal-slats opacity-30" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 top-24 hidden select-none lg:block"
          aria-hidden="true"
        >
          <p className="ghost-type text-[24rem] leading-none opacity-70">90</p>
        </div>
        <div
          className="pointer-events-none absolute left-[-6rem] top-[38%] hidden h-px w-64 rotate-[-24deg] bg-gradient-to-r from-transparent via-accent/30 to-transparent lg:block"
          aria-hidden="true"
        />

        <div className="container-x relative flex min-h-[calc(100svh-6rem)] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-line/60 py-4 font-mono text-[9.5px] uppercase tracking-[0.2em] text-faint">
            <span className="flex items-center gap-2">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
              </span>
              portfolio — 2026
            </span>
            <span className="hidden md:block">linux / rust / typescript / java</span>
            <span className="hidden sm:block">lat 00.00 · lon 00.00</span>
            <span className="sm:hidden">v.2026</span>
          </div>

          <div className="grid flex-1 items-center gap-14 py-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14 lg:py-14">
            <div>
              <Reveal>
                <p className="font-mono text-[12px] tracking-wide text-dim">
                  <span className="text-accent">guest@arch</span>
                  <span className="text-faint"> ~ % </span>
                  <span className="text-ink">whoami</span>
                  <span className="ml-2 inline-block h-3 w-1.5 translate-y-[2px] bg-accent/80 motion-safe:animate-[blink_1.1s_steps(1)_infinite]" />
                </p>
              </Reveal>

              <Kinetic x={30} rot={0.9} skew={-0.4} className="origin-left">
                <Reveal delay={40}>
                  <h1 className="mt-5 whitespace-nowrap font-display text-[clamp(4.2rem,12.5vw,9.5rem)] font-medium leading-[0.8] tracking-[-0.065em] text-ink">
                    <GlitchText text="Lezer90" />
                    <span className="ml-2 inline-block h-[0.075em] w-[0.42em] translate-y-[-0.08em] bg-accent motion-safe:animate-[blink_1.2s_steps(1)_infinite] sm:ml-3" />
                  </h1>
                </Reveal>
              </Kinetic>

              <Reveal delay={80}>
                <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-dim sm:text-lg">
                  I build software that respects the machine — native Linux tools,
                  performant web applications, and game systems that stay stable under
                  load.
                </p>
              </Reveal>

              <Reveal delay={120}>
                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <Magnetic strength={0.25}>
                    <button
                      type="button"
                      onClick={() => scrollToId("work")}
                      className="btn btn-primary"
                    >
                      Explore the work
                      <ArrowDown className="size-3.5" />
                    </button>
                  </Magnetic>
                  <Magnetic strength={0.25}>
                    <a
                      href={site.github}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn btn-ghost"
                    >
                      <GithubIcon className="size-3.5" />
                      github/{site.githubHandle}
                    </a>
                  </Magnetic>
                </div>
              </Reveal>

              <Reveal delay={160}>
                <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                  <span>rust</span>
                  <span className="text-bright">/</span>
                  <span>typescript</span>
                  <span className="text-bright">/</span>
                  <span>java</span>
                  <span className="text-bright">/</span>
                  <span className="text-dim">arch linux</span>
                </div>

                <LiveStats />

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
                  <span className="hud-tag">sector 01</span>
                  <span className="text-accent/60">lat 30.04 · lon 31.24</span>
                  <span className="hidden sm:inline">cairo node</span>
                </div>
              </Reveal>
            </div>

            <Kinetic x={-34} y={10} rot={-1.4} className="relative">
              <Reveal delay={140} className="relative">
                <div
                  className="pointer-events-none absolute -inset-3 rounded-2xl border border-dashed border-line/80"
                  aria-hidden="true"
                />
                <div className="absolute -top-5 right-4 z-20 hidden font-mono text-[9px] uppercase tracking-[0.18em] text-accent sm:block">
                  live shell
                </div>
                <TiltCard max={4} className="corner-frame rounded-xl">
                  <Terminal />
                </TiltCard>
                <div className="mt-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
                  <span>tab · enter · type help</span>
                  <span className="hidden sm:block">arch 6.x · zsh</span>
                </div>
                <TimezoneWidget className="mt-5" />
              </Reveal>
            </Kinetic>
          </div>

          <div className="flex items-center justify-between border-t border-line py-5">
            <button
              type="button"
              onClick={() => scrollToId("about")}
              className="group flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-faint transition-colors hover:text-dim"
            >
              <span className="flex size-6 items-center justify-center rounded-full border border-line transition-colors group-hover:border-bright">
                <ArrowDown className="size-3 transition-transform group-hover:translate-y-0.5" />
              </span>
              scroll to explore
              <span className="text-accent">[01]</span>
            </button>
            <p className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-faint sm:block">
              built close to the metal
            </p>
          </div>
        </div>
      </section>

      <Marquee />

      {/* Identity */}
      <section id="about" className="relative py-24 md:py-36">
        <div
          className="pointer-events-none absolute right-0 top-10 hidden select-none lg:block"
          aria-hidden="true"
        >
          <p className="index-ghost">01</p>
        </div>
        <div className="container-x">
          <Reveal>
            <SectionHead index="01" label="Identity" meta="who / how" />
          </Reveal>

          <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <Kinetic x={-16} rot={-0.5}>
                  <h2 className="max-w-md font-display text-[clamp(2.1rem,4.6vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink">
                    Engineering is a craft, not a treadmill
                    <span className="text-accent">.</span>
                  </h2>
                </Kinetic>

                <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
                  {facts.map(([key, value]) => (
                    <div key={key} className="bg-panel p-4 transition-colors hover:bg-raised sm:p-5">
                      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">
                        {key}
                      </p>
                      <p className="mt-2 font-mono text-[12px] text-ink">{value}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 font-mono text-[10px] tracking-[0.04em] text-faint">
                  <span className="text-arch">//</span> rolling release, obviously
                </p>

                <div className="mt-8 grid grid-cols-2 gap-4 border-t border-line pt-6">
                  {stats.map((stat) => (
                    <div key={stat.label}>
                      <p className="font-display text-2xl tracking-tight text-ink">
                        <Counter
                          to={stat.value}
                          suffix={stat.suffix}
                          decimals={stat.decimals ?? 0}
                        />
                      </p>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={100} className="space-y-6 text-[15px] leading-[1.8] text-dim sm:text-base">
              <p>
                I'm Lezer90 — a developer who spends most of the day close to the
                system: filesystem events, frame timings, tick budgets, and the shape
                of the data underneath the interface.
              </p>
              <p>
                My daily driver is{" "}
                <span className="text-ink">Arch Linux on Wayland</span>, with a
                desktop assembled and tuned by hand. That's less a personality trait
                and more a working method: know the stack, own the defaults, and strip
                out the layers that only add latency.
              </p>
              <p>
                Most of what I build falls into three buckets —{" "}
                <Link
                  to="/apps"
                  className="text-ink underline decoration-bright underline-offset-4 transition-colors hover:decoration-accent"
                >
                  native applications
                </Link>
                , web tools with real architecture behind them, and{" "}
                <Link
                  to="/minecraft"
                  className="text-ink underline decoration-bright underline-offset-4 transition-colors hover:decoration-accent"
                >
                  Minecraft systems
                </Link>{" "}
                where balance and performance matter as much as the code itself.
              </p>

              <Kinetic x={20} rot={0.35} className="origin-left">
                <blockquote className="mt-10 border-l border-accent/50 pl-6 font-display text-xl leading-snug tracking-tight text-ink sm:text-2xl">
                  “Native where it matters. Fast where it counts. No layer that doesn't
                  earn its place.”
                </blockquote>
              </Kinetic>

              <div className="mt-10 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                <span className="inline-flex size-6 items-center justify-center rounded-full border border-line text-accent">
                  λ
                </span>
                typed at a terminal near you
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* What I build */}
      <section className="relative border-t border-line py-24 md:py-32">
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px rotate-[-1.4deg] bg-gradient-to-r from-transparent via-line to-transparent"
          aria-hidden="true"
        />
        <div className="container-x">
          <Reveal>
            <SectionHead index="02" label="What I build" meta="three tracks" />
          </Reveal>

          <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:items-start">
            {buildCards.map((card, i) => {
              const inner = (
                <>
                  <span
                    className="ghost-type pointer-events-none absolute -right-2 -top-5 text-[5.5rem] leading-none opacity-70 transition-opacity duration-500 group-hover:opacity-100"
                    aria-hidden="true"
                  >
                    {card.index}
                  </span>
                  <div className="relative flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                      {card.index} / {card.label}
                    </span>
                    <ArrowUpRight className="size-4 text-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </div>
                  <h3 className="relative mt-10 font-display text-2xl tracking-tight text-ink sm:text-[1.7rem]">
                    {card.title}
                  </h3>
                  <p className="relative mt-3 text-[14px] leading-relaxed text-dim">
                    {card.copy}
                  </p>
                  <div className="relative mt-7 flex flex-wrap gap-1.5">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-line px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-faint"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="relative mt-8 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-dim transition-colors group-hover:text-accent">
                    {card.cta}
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </div>
                </>
              );

              const classes =
                "panel corner-frame group relative flex h-full flex-col overflow-hidden rounded-xl p-6 transition-colors duration-500 hover:border-bright hover:bg-raised sm:p-7";

              return (
                <Reveal
                  key={card.title}
                  delay={i * 90}
                  className={i === 1 ? "md:mt-10" : i === 2 ? "md:mt-20" : ""}
                >
                  <TiltCard max={5} className="h-full">
                    {card.internal ? (
                      <Link to={card.href} className={classes}>
                        {inner}
                      </Link>
                    ) : (
                      <a
                        href={card.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className={classes}
                      >
                        {inner}
                      </a>
                    )}
                  </TiltCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Method */}
      <section className="relative border-t border-line py-24 md:py-32">
        <div
          className="pointer-events-none absolute left-0 top-16 hidden select-none lg:block"
          aria-hidden="true"
        >
          <p className="index-ghost">03</p>
        </div>
        <div className="container-x">
          <Reveal>
            <SectionHead index="03" label="How I work" meta="principles.txt" />
          </Reveal>

          <div className="mt-12 md:mt-16">
            {method.map((item, i) => (
              <Reveal key={item.n} delay={i * 60}>
                <Kinetic x={i % 2 === 0 ? -18 : 18} rot={0} skew={0}>
                  <div className="group grid gap-3 border-t border-line py-7 transition-colors duration-300 last:border-b hover:bg-panel/40 md:grid-cols-[80px_0.9fr_1.1fr] md:items-baseline md:gap-8 md:px-2">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-faint transition-colors group-hover:text-accent">
                      {item.n}
                    </span>
                    <h3 className="font-display text-xl tracking-tight text-ink transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="max-w-xl text-[14px] leading-relaxed text-dim">{item.body}</p>
                  </div>
                </Kinetic>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Selected work */}
      <section id="work" className="relative border-t border-line py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-5">
              <p className="label">
                <span className="text-accent">[04]</span>
                <span className="mx-2 text-faint">—</span>
                Selected work
              </p>
              <div className="flex items-center gap-4">
                <Link
                  to="/apps"
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim transition-colors hover:text-accent"
                >
                  apps →
                </Link>
                <Link
                  to="/minecraft"
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim transition-colors hover:text-accent"
                >
                  minecraft →
                </Link>
              </div>
            </div>
          </Reveal>

          <div className="mt-10">
            {work.map((item, i) => {
              const content = (
                <>
                  <span className="hidden font-mono text-[10px] tracking-[0.2em] text-faint sm:block">
                    {item.n}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-3">
                      <h3 className="font-display text-2xl tracking-tight text-ink transition-colors sm:text-3xl">
                        {item.name}
                      </h3>
                      {item.external ? (
                        <ArrowUpRight className="size-3.5 text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                      ) : (
                        <span className="font-mono text-[13px] text-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                          →
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 max-w-lg text-[13.5px] leading-relaxed text-dim">
                      {item.detail}
                    </p>
                  </div>
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-faint sm:text-[10px]">
                    {item.meta}
                  </span>
                </>
              );

              const classes =
                "row-sweep group grid grid-cols-1 gap-3 border-t border-line py-7 transition-all duration-300 hover:px-3 last:border-b sm:grid-cols-[44px_1fr_auto] sm:items-center sm:gap-6";

              return (
                <Reveal key={item.name} delay={i * 50}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={classes}
                    >
                      {content}
                    </a>
                  ) : (
                    <Link to={item.href} className={classes}>
                      {content}
                    </Link>
                  )}
                </Reveal>
              );
            })}
          </div>

          <Reveal className="mt-12">
            <div className="diagonal-slats relative overflow-hidden rounded-xl border border-line bg-panel/60 px-6 py-6 sm:px-8">
              <div className="relative flex flex-wrap items-center justify-between gap-6">
                <div>
                  <p className="font-display text-lg tracking-tight text-ink sm:text-xl">
                    More code, configs, and experiments on GitHub.
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                    public repos · dotfiles · small tools
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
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
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
