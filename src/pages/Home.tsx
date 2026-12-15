import { Terminal } from "../components/Terminal";
import { Scramble } from "../components/Scramble";

export default function Home() {
  return (
    <main id="main" className="stage">
      <h1 className="sr-only">Lezer90 — developer portfolio</h1>

      <span className="stage-corner tl" aria-hidden="true" />
      <span className="stage-corner tr" aria-hidden="true" />
      <span className="stage-corner bl" aria-hidden="true" />
      <span className="stage-corner br" aria-hidden="true" />

      <div className="stage-center">
        <p className="stage-kicker">
          <Scramble text="personal shell · est. 2019" duration={900} />
        </p>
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
