import { site, toolbox } from "../data/site";
import { ArrowUpRight, GithubIcon } from "../components/Icons";
import { NextPage } from "../components/NextPage";
import { PageHeader } from "../components/PageHeader";
import { Reveal } from "../components/Reveal";
import { SectionHead } from "../components/SectionHead";

const aetherSpecs = [
  ["Language", "Rust"],
  ["Interface", "GTK4 · libadwaita"],
  ["Platform", "Linux — Wayland & X11"],
  ["Core", "async filesystem + index"],
  ["Status", "active development"],
];

const aetherFeatures = [
  {
    title: "Instant directories",
    body: "Large folders are read and sorted off the UI thread. Navigation stays responsive while the disk catches up.",
  },
  {
    title: "Workspace views",
    body: "Group related files by project instead of path. Pin a working set and return to it without rebuilding it.",
  },
  {
    title: "Live index",
    body: "Filesystem events patch the model incrementally — no full rescans when something changes on disk.",
  },
  {
    title: "Keyboard first",
    body: "A command palette covers navigation, selection, and file actions without leaving the home row.",
  },
];

const sculkSpecs = [
  ["Language", "TypeScript (strict)"],
  ["Framework", "React"],
  ["Build", "Vite"],
  ["Styling", "Tailwind CSS"],
  ["Preview", "sandboxed iframe"],
  ["Output", "React + TS source"],
];

const sculkFeatures = [
  {
    title: "Typed node graph",
    body: "Every node exposes typed inputs and outputs. Invalid edges are rejected before they reach the compiler.",
  },
  {
    title: "Versioned bridge",
    body: "The preview iframe talks to the studio over a versioned message contract — no shared globals.",
  },
  {
    title: "Debounced compile",
    body: "Graph edits are normalized and compiled behind a debounce, so the preview never queues stale work.",
  },
  {
    title: "Readable export",
    body: "Projects export as ordinary React and TypeScript source, not a locked runtime or a black box.",
  },
];

const aetherFlow = [
  "┌──────────────────────────────┐",
  "│   GTK4 / libadwaita shell    │",
  "└──────────────┬───────────────┘",
  "               │  commands · events",
  "┌──────────────▼───────────────┐",
  "│   Rust core — async          │",
  "│   fs · metadata · index      │",
  "└──────────────┬───────────────┘",
  "               │",
  "        inotify / fanotify",
].join("\n");

export default function Apps() {
  return (
    <main id="main" className="page-enter">
      <PageHeader
        path="~/apps"
        title="Applications"
        meta="[ 02 / software ]"
        lede="Desktop and web software built around a simple constraint: the interface should never wait on work it can hand off. Native where weight matters, typed everywhere else."
      >
        <div className="flex flex-wrap gap-2">
          {["Rust", "GTK4", "React", "TypeScript"].map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      </PageHeader>

      <div className="container-x py-20 md:py-28">
        {/* Aether */}
        <article id="aether" className="scroll-mt-28">
          <Reveal>
            <SectionHead index="01" label="Aether" meta="desktop / linux" />
          </Reveal>

          <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
            <Reveal>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                Native file manager · semantic workspace
              </p>
              <h2 className="mt-4 font-display text-[clamp(3rem,7vw,5rem)] font-medium leading-[0.9] tracking-[-0.045em] text-ink">
                Aether
              </h2>
              <p className="mt-5 font-display text-xl leading-snug tracking-tight text-dim sm:text-2xl">
                A file manager that thinks in workspaces, not just folders.
              </p>
              <p className="mt-6 max-w-lg text-[15px] leading-[1.8] text-dim">
                Aether is a native Linux file manager built on GTK4 and libadwaita,
                with a Rust core handling directory walks, metadata, and an incremental
                index. It pairs a fast directory engine with workspace views that keep
                the files for one job together.
              </p>

              <div className="mt-9 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
                {aetherFeatures.map((feature) => (
                  <div key={feature.title} className="bg-panel p-5">
                    <p className="font-mono text-[11px] text-ink">{feature.title}</p>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-faint">
                      {feature.body}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={`${site.github}/aether`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-primary"
                >
                  <GithubIcon className="size-3.5" /> Source
                </a>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                  MIT · Linux
                </span>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="panel overflow-hidden rounded-xl">
                <div className="flex items-center justify-between border-b border-line bg-raised/50 px-5 py-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    build.spec
                  </span>
                  <span className="font-mono text-[10px] text-accent">● native</span>
                </div>
                <dl>
                  {aetherSpecs.map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-baseline justify-between gap-6 border-b border-line/70 px-5 py-3 last:border-none"
                    >
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                        {key}
                      </dt>
                      <dd className="text-right font-mono text-[11.5px] text-ink">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="border-t border-line bg-[#080a0b] p-5">
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    architecture
                  </p>
                  <pre className="overflow-x-auto font-mono text-[9.5px] leading-[1.7] text-dim sm:text-[10px]">
                    {aetherFlow}
                  </pre>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-line bg-panel/40 p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                  notes
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-dim">
                  The GTK main loop owns presentation only. Filesystem work runs behind
                  an async command bus, views patch their models in place, and long
                  operations are cancellable per view — switching folders never waits
                  for the previous scan.
                </p>
              </div>
            </Reveal>
          </div>
        </article>

        <div className="hairline my-20 md:my-28" />

        {/* Sculk */}
        <article id="sculk" className="scroll-mt-28">
          <Reveal>
            <SectionHead index="02" label="Sculk" meta="web / studio" />
          </Reveal>

          <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
            <Reveal>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#b7a6e8]">
                Visual application studio · node graph
              </p>
              <h2 className="mt-4 font-display text-[clamp(3rem,7vw,5rem)] font-medium leading-[0.9] tracking-[-0.045em] text-ink">
                Sculk
              </h2>
              <p className="mt-5 font-display text-xl leading-snug tracking-tight text-dim sm:text-2xl">
                A node graph that compiles into a real application.
              </p>
              <p className="mt-6 max-w-lg text-[15px] leading-[1.8] text-dim">
                Sculk is a visual studio for composing web applications. Each node is a
                typed UI or logic block; the graph validates, compiles, and renders in a
                sandboxed preview. Export produces clean React and TypeScript source
                instead of a locked runtime.
              </p>

              <div className="mt-9 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
                {sculkFeatures.map((feature) => (
                  <div key={feature.title} className="bg-panel p-5">
                    <p className="font-mono text-[11px] text-ink">{feature.title}</p>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-faint">
                      {feature.body}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href={`mailto:${site.email}?subject=Sculk%20walkthrough`} className="btn btn-primary">
                  Request a walkthrough
                  <ArrowUpRight className="size-3.5" />
                </a>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                  source private · active development
                </span>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="panel overflow-hidden rounded-xl">
                <div className="flex items-center justify-between border-b border-line bg-raised/50 px-5 py-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    build.spec
                  </span>
                  <span className="font-mono text-[10px] text-[#b7a6e8]">● web</span>
                </div>
                <dl>
                  {sculkSpecs.map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-baseline justify-between gap-6 border-b border-line/70 px-5 py-3 last:border-none"
                    >
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                        {key}
                      </dt>
                      <dd className="text-right font-mono text-[11.5px] text-ink">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="border-t border-line bg-[#080a0b] p-5">
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    pipeline
                  </p>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-dim">
                    {["graph", "validate", "compile", "sandbox", "export"].map(
                      (step, i) => (
                        <span key={step} className="flex items-center gap-2">
                          <span
                            className={`rounded border px-2 py-1 ${
                              step === "sandbox"
                                ? "border-[#b7a6e8]/40 text-[#cbbcff]"
                                : "border-line text-dim"
                            }`}
                          >
                            {step}
                          </span>
                          {i < 4 && <span className="text-faint">→</span>}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-line bg-panel/40 p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                  notes
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-dim">
                  Graph state is normalized and debounced. A validator rejects illegal
                  edges before compilation; the compiler walks the DAG into a component
                  tree. The preview iframe has no ambient access to the studio origin and
                  communicates through a versioned message contract.
                </p>
              </div>
            </Reveal>
          </div>
        </article>

        {/* Toolbox */}
        <div className="mt-20 md:mt-28">
          <Reveal>
            <SectionHead index="03" label="Toolbox" meta="what I reach for" />
          </Reveal>
          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {toolbox.map((group, i) => (
              <Reveal key={group.group} delay={i * 70} className="h-full">
                <div className="h-full bg-panel p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                    {group.group}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {group.items.map((item) => (
                      <li key={item} className="text-[13px] text-dim">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-20 md:mt-28">
          <Reveal>
            <NextPage
              label="minecraft"
              title="Worlds & servers"
              href="/minecraft"
              note="CoreSMP operations, custom Paper plugins, a Three.js model viewer, and the PvP resource pack."
            />
          </Reveal>
        </div>
      </div>
    </main>
  );
}
