import { Link } from "react-router-dom";
import { CommandLine } from "../components/CommandLine";
import { Footer } from "../components/Footer";
import { Reveal } from "../components/Reveal";
import { Ticker } from "../components/Ticker";
import { ArrowUpRight, GithubIcon } from "../components/Icons";
import { site } from "../data/site";

const aether = [
  ["Language", "Rust"],
  ["Interface", "native desktop shell"],
  ["Platform", "Linux — Wayland & X11"],
  ["Core", "local index + embeddings"],
  ["State", "active development"],
];

const sculk = [
  ["Language", "TypeScript (strict)"],
  ["Framework", "React"],
  ["Build", "Vite"],
  ["Styling", "Tailwind CSS"],
  ["Preview", "sandboxed iframe"],
  ["Export", "React + TS source"],
];

export default function Apps() {
  return (
    <>
      <main id="main" className="page page-with-dock">
        <p className="crumb">
          <span className="crumb-mark">~</span>/apps
        </p>
        <h1 className="page-title">Two tools I reach for.</h1>
        <p className="page-lede">
          Aether is a file manager that treats a folder as a workspace. Sculk is a node
          studio for wiring web apps together. Both keep the slow work off the thread that
          draws the screen.
        </p>
        <div className="page-meta-row">
          <span className="dot" aria-hidden="true" />
          <span>rust</span>
          <span>typescript</span>
          <span>linux</span>
          <span>local-first</span>
        <Ticker
          items={[
            "aether · rust",
            "local index",
            "semantic workspaces",
            "sculk · typescript",
            "sandboxed preview",
            "wayland & x11",
            "nothing leaves the machine",
          ]}
          label="Aether and Sculk highlights"
        />

        </div>

        <Reveal>
          <article className="file-block" style={{ marginTop: "2.5rem" }}>
            <div className="file-side">
              <span className="file-index">01 / application</span>
              <h2 className="file-name">Aether</h2>
              <p className="file-kind">native desktop · rust</p>
              <p className="file-side-note">
                A file manager and semantic workspace for Linux. Directories open instantly,
                projects stay grouped, and search answers from a local index.
              </p>
            </div>

            <div className="file-body">
              <p className="file-lede">
                Every directory read happens off the window thread. The core walks the disk,
                keeps an incremental on-disk index, and patches local embeddings as files
                change — so recall is immediate and nothing leaves the machine.
              </p>

              <div className="spec-list">
                {aether.map(([key, value]) => (
                  <div className="spec-row" key={key}>
                    <span className="spec-key">{key}</span>
                    <span className="spec-leader" aria-hidden="true" />
                    <span className="spec-val">{value}</span>
                  </div>
                ))}
              </div>

              <ul className="note-list">
                <li>
                  <span>
                    <b>Semantic workspaces.</b> Pin a working set and return to it without
                    rebuilding it from paths.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Keyboard first.</b> One palette covers navigation, selection,
                    retrieval, and file actions.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Local retrieval.</b> The index lives beside your files. Search never
                    waits on a network.
                  </span>
                </li>
              </ul>

              <pre
                className="term-snippet"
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
            </div>
          </article>
        </Reveal>

        <Reveal delay={90}>
          <article className="file-block">
            <div className="file-side">
              <span className="file-index">02 / application</span>
              <h2 className="file-name">Sculk</h2>
              <p className="file-kind">visual studio · typescript</p>
              <p className="file-side-note">
                A node-based studio for building web apps. Wire typed nodes, watch a
                sandboxed preview, and export ordinary source.
              </p>
            </div>

            <div className="file-body">
              <p className="file-lede">
                The graph is typed end to end: invalid edges are rejected before they reach
                the compiler. Edits are normalized and compiled behind a short debounce, and
                the preview iframe speaks a versioned message contract.
              </p>

              <div className="spec-list">
                {sculk.map(([key, value]) => (
                  <div className="spec-row" key={key}>
                    <span className="spec-key">{key}</span>
                    <span className="spec-leader" aria-hidden="true" />
                    <span className="spec-val">{value}</span>
                  </div>
                ))}
              </div>

              <ul className="note-list">
                <li>
                  <span>
                    <b>Typed ports.</b> Inputs and outputs carry types, so the canvas cannot
                    describe an impossible app.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Sandboxed preview.</b> The generated app runs in its own iframe,
                    isolated from the studio.
                  </span>
                </li>
                <li>
                  <span>
                    <b>Readable export.</b> Projects leave as React and TypeScript you could
                    have written yourself.
                  </span>
                </li>
              </ul>

              <pre
                className="term-snippet"
                role="region"
                aria-label="Sculk pipeline outline"
                tabIndex={0}
              >
                {`graph  →  validate  →  compile  →  preview
              debounced · typed ports
              export: react + ts`}
              </pre>
            </div>
          </article>
        </Reveal>

        <div className="cta-row" style={{ paddingBottom: "2.5rem" }}>
          <a className="cta" href={site.github} target="_blank" rel="noreferrer">
            <GithubIcon />
            more on github
            <ArrowUpRight />
          </a>
          <Link className="cta is-quiet" to="/minecraft">
            next · minecraft
          </Link>
        </div>
      </main>

      <Footer withDock />
      <CommandLine />
    </>
  );
}
