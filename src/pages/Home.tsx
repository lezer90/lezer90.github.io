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
import { Kinetic, Perspective } from "../components/Kinetic";
import { Magnetic } from "../components/Magnetic";
import { Marquee } from "../components/Marquee";
import { Reveal } from "../components/Reveal";
import { Counter } from "../components/Telemetry";
import { Terminal } from "../components/Terminal";
import { TimezoneWidget } from "../components/TimezoneWidget";
import { AetherDiagram, TickDiagram } from "../components/Diagrams";
import { DossierHead } from "../components/DossierHead";

const facts = [
  ["os", "Arch Linux"],
  ["session", "Wayland"],
  ["editor", "Neovim"],
  ["shell", "zsh"],
];

const stats = [
  { value: 40, suffix: "+", label: "players online" },
  { value: 10, suffix: "", label: "soulbound maces" },
  { value: 6.7, suffix: "k+", decimals: 1, label: "pack downloads" },
  { value: 20, suffix: " tps", label: "tick target" },
];

const tracks = [
  {
    n: "01",
    kicker: "aether / sculk",
    title: "Applications",
    copy: "A native file manager in Rust that indexes on disk and retrieves by meaning, plus a node studio that compiles to ordinary React. The slow work never runs on the thread that draws the screen.",
    tags: ["Rust", "React", "TypeScript"],
    href: "/apps",
    cta: "open apps",
    external: false,
    art: "aether" as const,
  },
  {
    n: "02",
    kicker: "arch / wayland",
    title: "Systems",
    copy: "Arch on Wayland, a shell I assembled by hand, and the small tools I reach for daily. The dotfiles are public — that's the whole point of owning the defaults.",
    tags: ["Arch", "Wayland", "Nix"],
    href: site.github,
    cta: "configs on github",
    external: true,
    art: "stack" as const,
  },
  {
    n: "03",
    kicker: "paper / java",
    title: "Worlds",
    copy: "CoreSMP: custom combat plugins, ten bound maces, a Three.js model viewer, and a PvP pack players actually ask for. Built to hold forty people on one steady tick loop.",
    tags: ["Paper", "Java", "3D"],
    href: "/minecraft",
    cta: "open minecraft",
    external: false,
    art: "tick" as const,
  },
];

const method = [
  {
    n: "01",
    title: "Measure, then move",
    body: "A profiler tells me where the time goes. I don't guess, and I don't optimise what isn't slow.",
  },
  {
    n: "02",
    title: "Native where it earns it",
    body: "Rust and a local index on the desktop; lean bundles and typed boundaries on the web. No framework for its own sake.",
  },
  {
    n: "03",
    title: "Boring inside, clean outside",
    body: "State machines and explicit failure modes. If the structure is right, the interface takes care of itself.",
  },
  {
    n: "04",
    title: "Keep it running",
    body: "Backups I've actually restored, logs I actually read, upgrades that don't take the server down.",
  },
];

const work = [
  {
    n: "01",
    name: "Aether",
    detail: "Native file manager and semantic workspace for Linux",
    meta: "Rust · local index · embeddings",
    href: "/apps",
    external: false,
  },
  {
    n: "02",
    name: "Sculk",
    detail: "Visual studio that compiles node graphs into web apps",
    meta: "React · TypeScript · Vite",
    href: "/apps",
    external: false,
  },
  {
    n: "03",
    name: "CoreSMP",
    detail: "Survival server and plugin stack for 40+ players",
    meta: "PaperMC · Java · ops",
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

function TrackArt({ kind }: { kind: "aether" | "stack" | "tick" }) {
  if (kind === "aether") return <AetherDiagram className="w-full" />;
  if (kind === "tick") return <TickDiagram className="w-full" />;
  return (
    <div className="stack-diagram" aria-hidden="true">
      {["arch linux", "wayland", "zsh · kitty", "neovim", "dotfiles"].map((layer, i) => (
        <div key={layer} className="stack-bar" style={{ width: `${100 - i * 9}%` }}>
          <span>{layer}</span>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main id="main" className="dossier relative">
      {/* Masthead */}
      <section
        id="masthead"
        data-spine="Masthead"
        className="relative overflow-hidden pt-24 sm:pt-28"
      >
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-70" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 diagonal-slats opacity-20" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 top-24 hidden select-none lg:block"
          aria-hidden="true"
        >
          <p className="ghost-type text-[24rem] leading-none opacity-60">90</p>
        </div>

        <div className="container-x relative flex min-h-[calc(100svh-9rem)] flex-col">
          <div className="file-bar">
            <span className="file-path">~/lezer90/dossier</span>
            <span className="file-seq">rev 2026.01</span>
            <span className="file-zone">cairo · utc+2</span>
          </div>

          <div className="grid flex-1 items-center gap-14 py-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-16 lg:py-14">
            <div>
              <Reveal>
                <p className="font-mono text-[12px] tracking-wide text-dim">
                  <span className="text-accent">lezer90@arch</span>
                  <span className="text-faint"> ~ % </span>
                  <span className="text-ink">whoami</span>
                  <span className="ml-2 inline-block h-3 w-1.5 translate-y-[2px] bg-accent/80 motion-safe:animate-[blink_1.1s_steps(1)_infinite]" />
                </p>
              </Reveal>

              <Perspective>
                <Kinetic x={24} rot={0.7} skew={-0.3} className="origin-left">
                  <Reveal delay={40}>
                    <h1 className="mt-5 whitespace-nowrap font-display text-[clamp(3.6rem,10vw,8rem)] font-medium leading-[0.8] tracking-[-0.065em] text-ink">
                      <span className="relative inline-block">
                        <GlitchText text="Lezer90" />
                        <span className="absolute -right-[0.36em] bottom-[0.16em] h-[0.075em] w-[0.3em] bg-accent motion-safe:animate-[blink_1.2s_steps(1)_infinite]" />
                      </span>
                    </h1>
                  </Reveal>
                </Kinetic>
              </Perspective>

              <Reveal delay={80}>
                <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-dim sm:text-lg">
                  I write software close to the machine — a Rust file manager, light
                  web apps, and a Minecraft server I keep online at forty players and a
                  steady tick.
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
                      Read the dossier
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
                <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-8 gap-y-2 border-t border-line pt-5 font-mono text-[11px]">
                  {facts.map(([key, value]) => (
                    <div key={key} className="flex items-baseline justify-between gap-4 border-b border-line/50 py-1.5">
                      <dt className="uppercase tracking-[0.18em] text-faint">{key}</dt>
                      <dd className="text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>

            <Kinetic x={-28} y={8} rot={-1.1}>
              <Reveal delay={140} className="relative">
                <div className="mb-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-faint">
                  <span className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-accent" /> live session
                  </span>
                  <span className="hidden sm:block">enter · help</span>
                </div>
                <Terminal />
                <TimezoneWidget className="mt-4" />
                <p className="mt-3 font-mono text-[10px] leading-relaxed text-faint">
                  The dock below the page is the same shell. Type{" "}
                  <span className="text-accent">help</span> there any time.
                </p>
              </Reveal>
            </Kinetic>
          </div>

          <div className="flex items-center justify-between border-t border-line py-5">
            <button
              type="button"
              onClick={() => scrollToId("index")}
              className="group flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-faint transition-colors hover:text-dim"
            >
              <span className="flex size-6 items-center justify-center rounded-full border border-line transition-colors group-hover:border-bright">
                <ArrowDown className="size-3 transition-transform group-hover:translate-y-0.5" />
              </span>
              scroll to read
              <span className="text-accent">[01]</span>
            </button>
            <p className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-faint sm:block">
              built close to the metal
            </p>
          </div>
        </div>
      </section>

      <Marquee />

      {/* Index */}
      <section id="index" data-spine="Index" className="relative border-t border-line py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <DossierHead index="01" title="Index" note="three tracks" />
          </Reveal>

          <Reveal delay={60}>
            <p className="mt-10 max-w-2xl font-display text-[clamp(1.5rem,3.4vw,2.4rem)] leading-[1.15] tracking-[-0.02em] text-ink">
              Three places I spend the hours: native applications, the Linux box they
              run on, and the world other people play in.
            </p>
          </Reveal>

          <div className="mt-14 md:mt-20">
            {tracks.map((track) => {
              const inner = (
                <div className="track-row">
                  <div className="track-num" aria-hidden="true">
                    {track.n}
                  </div>
                  <div className="track-body">
                    <p className="track-kicker">{track.kicker}</p>
                    <h3 className="track-title">{track.title}</h3>
                    <p className="track-copy">{track.copy}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2">
                      {track.tags.map((tag) => (
                        <span key={tag} className="track-tag">
                          {tag}
                        </span>
                      ))}
                      <span className="track-cta">
                        {track.cta} <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </div>
                  <div className="track-art">
                    <Perspective>
                      <TrackArt kind={track.art} />
                    </Perspective>
                  </div>
                </div>
              );
              return (
                <Reveal key={track.title} delay={40}>
                  {track.external ? (
                    <a
                      href={track.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="track-link group"
                    >
                      {inner}
                    </a>
                  ) : (
                    <Link to={track.href} className="track-link group">
                      {inner}
                    </Link>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" data-spine="About" className="relative border-t border-line py-24 md:py-36">
        <div className="container-x">
          <Reveal>
            <DossierHead index="02" title="About" note="who / how" />
          </Reveal>

          <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <Kinetic x={-14} rot={-0.4}>
                  <h3 className="max-w-md font-display text-[clamp(2rem,4.4vw,3.4rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink">
                    Start at the filesystem, work upward
                    <span className="text-accent">.</span>
                  </h3>
                </Kinetic>

                <div className="mt-10 grid grid-cols-2 gap-4 border-t border-line pt-6">
                  {stats.map((stat) => (
                    <div key={stat.label}>
                      <p className="font-display text-2xl tracking-tight text-ink">
                        <Counter to={stat.value} suffix={stat.suffix} decimals={stat.decimals ?? 0} />
                      </p>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-faint">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 font-mono text-[10px] tracking-[0.04em] text-faint">
                  <span className="text-arch">//</span> rolling release, obviously
                </p>
              </div>
            </Reveal>

            <Reveal delay={100} className="space-y-6 text-[15px] leading-[1.8] text-dim sm:text-[16px]">
              <p>
                I'm Lezer90 — <span className="text-ink">lezer90yt</span> on most
                platforms. I spend my days below the interface: filesystem events, frame
                timings, tick budgets, and the shape of the data underneath.
              </p>
              <p>
                Arch on Wayland is what runs at home. I built the desktop by hand because
                I want to know what every process is doing — not because it's a
                personality.
              </p>
              <p>
                Most of what I make sits in three places —{" "}
                <Link
                  to="/apps"
                  className="text-ink underline decoration-bright underline-offset-4 transition-colors hover:decoration-accent"
                >
                  native apps
                </Link>
                , web tools with real structure behind them, and{" "}
                <Link
                  to="/minecraft"
                  className="text-ink underline decoration-bright underline-offset-4 transition-colors hover:decoration-accent"
                >
                  Minecraft systems
                </Link>{" "}
                where balance and performance matter as much as the code.
              </p>

              <blockquote className="mt-10 border-l border-accent/50 pl-6 font-display text-xl leading-snug tracking-tight text-ink sm:text-2xl">
                “If it's slow, I want to know why — not which library to hide it
                behind.”
              </blockquote>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Method */}
      <section id="method" data-spine="Method" className="relative border-t border-line py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <DossierHead index="03" title="Method" note="principles.txt" />
          </Reveal>

          <div className="mt-12 md:mt-16">
            {method.map((item, i) => (
              <Reveal key={item.n} delay={i * 50}>
                <div className="spec-row">
                  <span className="spec-num">{item.n}</span>
                  <span className="spec-title">{item.title}</span>
                  <span className="spec-leader" aria-hidden="true" />
                  <span className="spec-body">{item.body}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Work */}
      <section id="work" data-spine="Work" className="relative border-t border-line py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <DossierHead index="04" title="Work" note="manifest" />
          </Reveal>

          <div className="mt-10 md:mt-14">
            {work.map((item, i) => {
              const content = (
                <>
                  <span className="manifest-num">{item.n}</span>
                  <span className="manifest-name">
                    <span className="manifest-title">{item.name}</span>
                    <span className="manifest-detail">{item.detail}</span>
                  </span>
                  <span className="manifest-meta">{item.meta}</span>
                  <ArrowUpRight className="manifest-arrow" />
                </>
              );
              return (
                <Reveal key={item.name} delay={i * 40}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="manifest-row group"
                    >
                      {content}
                    </a>
                  ) : (
                    <Link to={item.href} className="manifest-row group">
                      {content}
                    </Link>
                  )}
                </Reveal>
              );
            })}
          </div>

          <Reveal className="mt-14">
            <div className="cta-strip">
              <div>
                <p className="font-display text-lg tracking-tight text-ink sm:text-xl">
                  More code, configs, and experiments in public.
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                  repos · dotfiles · small tools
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
          </Reveal>
        </div>
      </section>
    </main>
  );
}
