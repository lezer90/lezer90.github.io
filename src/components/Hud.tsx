import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

const CAIRO = "Africa/Cairo";

function clock(date: Date, timeZone?: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
}

type Section = { id: string; label: string; index: string };

/** Fixed dossier chrome: a section spine with live clocks, corner marks, and a
 *  diagonal scroll rail. All readouts are real — no invented telemetry. */
export function Hud() {
  const { pathname } = useLocation();
  const [sections, setSections] = useState<Section[]>([]);
  const [active, setActive] = useState("");
  const signature = useRef("");
  const progressRef = useRef<HTMLSpanElement>(null);
  const localRef = useRef<HTMLSpanElement>(null);
  const cairoRef = useRef<HTMLSpanElement>(null);
  const scrollRef = useRef<HTMLSpanElement>(null);

  // Collect the sections that opt into the spine, and keep them fresh as
  // lazily-loaded routes mount. Skip the state write when nothing changed.
  useEffect(() => {
    const collect = () => {
      const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-spine]"));
      const next = nodes.map((node, i) => ({
        id: node.id,
        label: node.dataset.spine ?? node.id,
        index: String(i + 1).padStart(2, "0"),
      }));
      const sig = next.map((s) => `${s.id}:${s.label}`).join("|");
      if (sig === signature.current) return;
      signature.current = sig;
      setSections(next);
    };
    collect();
    const mo = new MutationObserver(collect);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [pathname]);

  // Track the section nearest the reading line.
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-spine]"));
      let current = nodes[0]?.id ?? "";
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= window.innerHeight * 0.42) current = node.id;
      }
      setActive(current);

      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleY(${ratio})`;
      if (scrollRef.current) scrollRef.current.textContent = String(Math.round(ratio * 100)).padStart(3, "0");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname, sections.length]);

  // Live clocks, written directly to the DOM to avoid a React render per second.
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      if (localRef.current) localRef.current.textContent = clock(now);
      if (cairoRef.current) cairoRef.current.textContent = clock(now, CAIRO);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="hud">
      <nav className="spine" aria-label="Section index">
        <div className="spine-head">
          <span className="spine-mark" aria-hidden="true" />
          <span className="spine-title">system dossier</span>
        </div>

        {sections.length > 0 && (
          <ol className="spine-list">
            {sections.map((section) => (
              <li key={section.id || section.label}>
                <button
                  type="button"
                  className={`spine-tick ${active === section.id ? "is-active" : ""}`}
                  onClick={() => jump(section.id)}
                  aria-current={active === section.id ? "true" : undefined}
                >
                  <span className="spine-num">{section.index}</span>
                  <span className="spine-line" aria-hidden="true" />
                  <span className="spine-name">{section.label}</span>
                </button>
              </li>
            ))}
          </ol>
        )}

        <div className="spine-foot">
          <span className="spine-foot-row">
            <span className="spine-foot-label">you</span>
            <span className="spine-foot-value" ref={localRef}>
              00:00:00
            </span>
          </span>
          <span className="spine-foot-row">
            <span className="spine-foot-label">cairo</span>
            <span className="spine-foot-value" ref={cairoRef}>
              00:00:00
            </span>
          </span>
          <span className="spine-foot-row">
            <span className="spine-foot-label">scroll</span>
            <span className="spine-foot-value">
              <span ref={scrollRef}>000</span>%
            </span>
          </span>
        </div>
      </nav>

      <span className="hud-cross hud-cross-a" aria-hidden="true">
        +
      </span>
      <span className="hud-cross hud-cross-b" aria-hidden="true">
        +
      </span>
      <span className="hud-cross hud-cross-c" aria-hidden="true">
        +
      </span>
      <span className="hud-cross hud-cross-d" aria-hidden="true">
        +
      </span>

      <div className="hud-progress" aria-hidden="true">
        <span ref={progressRef} className="hud-progress-fill" />
      </div>
    </div>
  );
}
