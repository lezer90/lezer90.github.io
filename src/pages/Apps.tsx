import { Link } from "react-router-dom";
import { CommandLine } from "../components/CommandLine";
import { Footer } from "../components/Footer";
import { Reveal } from "../components/Reveal";
import {
  ArrowUpRight,
  BlocksIcon,
  CubeIcon,
  DiscordIcon,
  GithubIcon,
  ShapesIcon,
} from "../components/Icons";
import { services, site } from "../data/site";

const aether = [
  ["language", "Rust"],
  ["interface", "native desktop shell"],
  ["platform", "Linux — Wayland & X11"],
  ["core", "local index + embeddings"],
  ["state", "active development"],
];

const sculk = [
  ["language", "TypeScript (strict)"],
  ["framework", "React"],
  ["build", "Vite"],
  ["styling", "Tailwind CSS"],
  ["preview", "sandboxed iframe"],
  ["export", "React + TS source"],
];

const webServices = services.filter((service) => service.area === "web");

function ServiceGlyph({ id }: { id: string }) {
  if (id === "websites") return <ShapesIcon className="cell-glyph" />;
  if (id === "desktop") return <CubeIcon className="cell-glyph" />;
  return <DiscordIcon className="cell-glyph" />;
}

export default function Apps() {
  return (
    <>
      <main id="main" className="page">
        <header className="page-head">
          <p className="crumb">
            <span className="crumb-mark">~</span>/apps
          </p>
          <h1 className="page-title">
            Two tools <span className="serif">i reach for.</span>
          </h1>
          <p className="page-lede">
            Aether is a file manager that treats a folder as a workspace. Sculk is a node
            studio for wiring web apps together. Both keep the slow work off the thread that
            draws the screen.
          </p>
          <div className="head-meta">
            <span className="chip">rust</span>
            <span className="chip">typescript</span>
            <span className="chip">linux</span>
            <span className="chip">local-first</span>
          </div>
        </header>

        <div className="bento">
          <Reveal className="c-7">
            <article className="cell" style={{ height: "100%" }}>
              <ShapesIcon className="cell-glyph" />
              <span className="c-hud">01 / application</span>
              <h2 className="c-title is-lg">Aether</h2>
              <p className="c-hud">native desktop · rust</p>

              <p className="c-text">
                Every directory read happens off the window thread. The core walks the disk,
                keeps an incremental on-disk index, and patches local embeddings as files
                change — so recall is immediate and nothing leaves the machine.
              </p>

              <div className="kv">
                {aether.map(([key, value]) => (
                  <div className="kv-row" key={key}>
                    <span className="kv-key">{key}</span>
                    <span className="kv-leader" aria-hidden="true" />
                    <span className="kv-val">{value}</span>
                  </div>
                ))}
              </div>

              <ul className="bullets">
                <li>
                  <b>Semantic workspaces.</b> Pin a working set and return to it without
                  rebuilding it from paths.
                </li>
                <li>
                  <b>Keyboard first.</b> One palette covers navigation, selection, retrieval,
                  and file actions.
                </li>
                <li>
                  <b>Local retrieval.</b> The index lives beside your files. Search never waits
                  on a network.
                </li>
              </ul>

              <pre
                className="code"
                role="region"
                aria-label="Aether architecture outline"
                tabIndex={0}
              >
                {`aether
  ├─ shell      native desktop window
  ├─ core       rust · async fs · metadata
  ├─ index      incremental · on-disk
  └─ search     local embeddings · instant`}
              </pre>
            </article>
          </Reveal>

          <Reveal delay={90} className="c-5">
            <article className="cell" style={{ height: "100%" }}>
              <BlocksIcon className="cell-glyph" />
              <span className="c-hud">02 / application</span>
              <h2 className="c-title is-lg">Sculk</h2>
              <p className="c-hud">visual studio · typescript</p>

              <p className="c-text">
                The graph is typed end to end: invalid edges are rejected before they reach the
                compiler. Edits are normalized and compiled behind a short debounce, and the
                preview iframe speaks a versioned message contract.
              </p>

              <div className="kv">
                {sculk.map(([key, value]) => (
                  <div className="kv-row" key={key}>
                    <span className="kv-key">{key}</span>
                    <span className="kv-leader" aria-hidden="true" />
                    <span className="kv-val">{value}</span>
                  </div>
                ))}
              </div>

              <ul className="bullets">
                <li>
                  <b>Typed ports.</b> Inputs and outputs carry types, so the canvas cannot
                  describe an impossible app.
                </li>
                <li>
                  <b>Sandboxed preview.</b> The generated app runs in its own iframe, isolated
                  from the studio.
                </li>
                <li>
                  <b>Readable export.</b> Projects leave as React and TypeScript you could have
                  written yourself.
                </li>
              </ul>

              <pre
                className="code"
                role="region"
                aria-label="Sculk pipeline outline"
                tabIndex={0}
              >
                {`graph  →  validate  →  compile  →  preview
              debounced · typed ports
              export: react + ts`}
              </pre>
            </article>
          </Reveal>

          <Reveal delay={120} className="c-12">
            <a
              className="cell cell--row"
              href={site.github}
              target="_blank"
              rel="noreferrer"
            >
              <GithubIcon className="cell-glyph" />
              <div>
                <span className="c-hud">03 / source</span>
                <h2 className="c-title">More on GitHub</h2>
                <p className="c-text">
                  Public repositories, dotfiles, and the open-source pieces of both tools.
                </p>
              </div>
              <ArrowUpRight className="size-6" />
            </a>
          </Reveal>

          <Reveal delay={135} className="c-12">
            <div className="section-head" id="services">
              <p className="hud">services · web &amp; software</p>
              <h2 className="section-title">
                BUILT TO <span className="serif">order.</span>
              </h2>
              <p className="section-note">
                The same care I put into Aether and Sculk, applied to your project.
                Websites, small native tools and server bots — scoped, built and handed
                over clean.
              </p>
            </div>
          </Reveal>

          {webServices.map((service, index) => (
            <Reveal key={service.id} delay={150 + index * 20} className="c-4">
              <article className="cell service-card" style={{ height: "100%" }}>
                <ServiceGlyph id={service.id} />
                <span className="c-hud">
                  0{index + 4} / {service.tag}
                </span>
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

          <Reveal delay={210} className="c-12">
            <div className="cell cell--row services-cta">
              <div>
                <span className="c-hud">available for commissions</span>
                <h2 className="c-title">Tell me what you need.</h2>
                <p className="c-text">
                  A short brief is enough. Discord gets the fastest reply, email works
                  too.
                </p>
              </div>
              <Link className="btn btn--filled" to="/#signal">
                <DiscordIcon className="size-4" />
                reach out
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={240} className="c-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link className="link-arrow" to="/minecraft">
                next · minecraft <ArrowUpRight className="size-3" />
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
