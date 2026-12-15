import { Terminal } from "../components/Terminal";

export default function Home() {
  return (
    <main id="main" className="stage">
      <h1 className="sr-only">Lezer90 — developer portfolio</h1>

      <div className="stage-center">
        <p className="stage-kicker">personal shell · est. 2019</p>
        <Terminal />
      </div>

      <div className="stage-foot">
        <span>arch linux</span>
        <span className="sep">/</span>
        <span>rust · typescript · java</span>
        <span className="sep">/</span>
        <span>cairo</span>
        <span className="sep">/</span>
        <span>
          <kbd>/</kbd> focus
        </span>
      </div>
    </main>
  );
}
