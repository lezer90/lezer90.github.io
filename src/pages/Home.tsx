import { Link } from "react-router-dom";
import { site } from "../data/site";
import { scrollToId } from "../lib/scroll";
import { ArrowDown, ArrowUpRight, GithubIcon, ModrinthIcon } from "../components/Icons";
import { Marquee } from "../components/Marquee";
import { Reveal } from "../components/Reveal";
import { SectionHead } from "../components/SectionHead";
import { Terminal } from "../components/Terminal";

const buildCards = [
  {
    index: "01",
    label: "Software",
    title: "Applications",
    copy: "Native desktop tools and web studios with typed cores, fast feedback, and interfaces that stay out of the way.",
    tags: ["Rust", "GTK4", "React"],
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
    body: "Rust and GTK4 for desktop weight; lean bundles and typed boundaries for the web.",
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
    meta: "Rust · GTK4 · libadwaita",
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

export default function Home() {
  return (
    <main id="main">
      {/* Hero */}
      <section className="relative overflow-hidden pt-28 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-70" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-line to-transparent"
          aria-hidden="true"
        />

        <div className="container-x relative flex min-h-[calc(100svh-7rem)] flex-col">
          <div className="flex items-center justify-between py-5 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
            <span>
              <span className="mr-2 text-accent">●</span>portfolio — 2026
            </span>
            <span className="hidden sm:block">linux / rust / typescript / java</span>
            <span className="sm:hidden">v.2026</span>
          </div>

          <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:py-16">
            <Reveal>
              <p className="font-mono text-[12px] tracking-wide text-dim">
                <span className="text-accent">guest@arch</span>
                <span className="text-faint"> ~ % </span>
                <span className="text-ink">whoami</span>
              </p>

              <h1 className="mt-6 font-display text-[clamp(4rem,11.5vw,8.5rem)] font-medium leading-[0.84] tracking-[-0.06em] text-ink">
                Lezer90
                <span className="ml-2 inline-block h-[0.085em] w-[0.46em] translate-y-[-0.06em] bg-accent motion-safe:animate-[blink_1.2s_steps(1)_infinite] sm:ml-3" />
              </h1>

              <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-dim sm:text-lg">
                I build software that respects the machine — native Linux tools,
                performant web applications, and game systems that stay stable under
                load.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToId("work")}
                  className="btn btn-primary"
                >
                  Explore the work
                  <ArrowDown className="size-3.5" />
                </button>
                <a
                  href={site.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-ghost"
                >
                  <GithubIcon className="size-3.5" />
                  github/lezer90
                </a>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                <span>rust</span>
                <span className="text-bright">/</span>
                <span>typescript</span>
                <span className="text-bright">/</span>
                <span>java</span>
                <span className="text-bright">/</span>
                <span className="text-dim">arch linux</span>
              </div>
            </Reveal>

            <Reveal delay={140} className="lg:pl-2">
              <Terminal />
            </Reveal>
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
        <div className="container-x">
          <Reveal>
            <SectionHead index="01" label="Identity" meta="who / how" />
          </Reveal>

          <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <h2 className="max-w-md font-display text-[clamp(2.1rem,4.6vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.035em] text-ink">
                  Engineering is a craft, not a treadmill
                  <span className="text-accent">.</span>
                </h2>

                <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
                  {facts.map(([key, value]) => (
                    <div key={key} className="bg-panel p-4 sm:p-5">
                      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-faint">
                        {key}
                      </p>
                      <p className="mt-2 font-mono text-[12px] text-ink">{value}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 font-mono text-[10px] tracking-[0.04em] text-faint/80">
                  // rolling release, obviously
                </p>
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
                <Link to="/apps" className="text-ink underline decoration-bright underline-offset-4 transition-colors hover:decoration-accent">
                  native applications
                </Link>
                , web tools with real architecture behind them, and{" "}
                <Link to="/minecraft" className="text-ink underline decoration-bright underline-offset-4 transition-colors hover:decoration-accent">
                  Minecraft systems
                </Link>{" "}
                where balance and performance matter as much as the code itself.
              </p>

              <blockquote className="mt-10 border-l border-accent/50 pl-6 font-display text-xl leading-snug tracking-tight text-ink sm:text-2xl">
                “Native where it matters. Fast where it counts. No layer that doesn't
                earn its place.”
              </blockquote>
            </Reveal>
          </div>
        </div>
      </section>

      {/* What I build */}
      <section className="relative border-t border-line py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <SectionHead index="02" label="What I build" meta="three tracks" />
          </Reveal>

          <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3">
            {buildCards.map((card, i) => {
              const inner = (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                      {card.index} / {card.label}
                    </span>
                    <ArrowUpRight className="size-4 text-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </div>
                  <h3 className="mt-8 font-display text-2xl tracking-tight text-ink sm:text-[1.7rem]">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-dim">{card.copy}</p>
                  <div className="mt-7 flex flex-wrap gap-1.5">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-line px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-faint"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-8 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-dim transition-colors group-hover:text-accent">
                    {card.cta}
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </div>
                </>
              );

              return (
                <Reveal key={card.title} delay={i * 90}>
                  {card.internal ? (
                    <Link
                      to={card.href}
                      className="panel group flex h-full flex-col rounded-xl p-6 transition-all duration-500 hover:-translate-y-1 hover:border-bright hover:bg-raised sm:p-7"
                    >
                      {inner}
                    </Link>
                  ) : (
                    <a
                      href={card.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="panel group flex h-full flex-col rounded-xl p-6 transition-all duration-500 hover:-translate-y-1 hover:border-bright hover:bg-raised sm:p-7"
                    >
                      {inner}
                    </a>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Method */}
      <section className="relative border-t border-line py-24 md:py-32">
        <div className="container-x">
          <Reveal>
            <SectionHead index="03" label="How I work" meta="principles.txt" />
          </Reveal>

          <div className="mt-12 md:mt-16">
            {method.map((item, i) => (
              <Reveal key={item.n} delay={i * 60}>
                <div className="group grid gap-3 border-t border-line py-7 transition-colors duration-300 last:border-b hover:bg-panel/40 md:grid-cols-[80px_0.9fr_1.1fr] md:items-baseline md:gap-8 md:px-2">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-faint transition-colors group-hover:text-accent">
                    {item.n}
                  </span>
                  <h3 className="font-display text-xl tracking-tight text-ink transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="max-w-xl text-[14px] leading-relaxed text-dim">{item.body}</p>
                </div>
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
                "group grid grid-cols-1 gap-3 border-t border-line py-7 transition-all duration-300 hover:bg-panel/50 hover:px-3 last:border-b sm:grid-cols-[44px_1fr_auto] sm:items-center sm:gap-6";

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

          <Reveal className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-xl border border-line bg-panel/40 px-6 py-6 sm:px-8">
            <div>
              <p className="font-display text-lg tracking-tight text-ink sm:text-xl">
                More code, configs, and experiments on GitHub.
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                public repos · dotfiles · small tools
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={site.github}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-ghost"
              >
                <GithubIcon className="size-3.5" /> GitHub
              </a>
              <a
                href={site.modrinth}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-ghost"
              >
                <ModrinthIcon className="size-3.5" /> Modrinth
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
