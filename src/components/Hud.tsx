import { useEffect, useRef } from "react";

/** Fixed telemetry: scroll depth, clock, pointer coordinates, rails. */
export function Hud() {
  const scrollRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const xRef = useRef<HTMLSpanElement>(null);
  const yRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (scrollRef.current) {
        scrollRef.current.textContent = String(Math.round(ratio * 100)).padStart(3, "0");
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const onPointer = (event: PointerEvent) => {
      if (xRef.current) xRef.current.textContent = String(event.clientX).padStart(4, "0");
      if (yRef.current) yRef.current.textContent = String(event.clientY).padStart(4, "0");
    };

    const clock = window.setInterval(() => {
      if (!clockRef.current) return;
      const now = new Date();
      clockRef.current.textContent = now.toLocaleTimeString("en-GB", {
        hour12: false,
        timeZone: "UTC",
      });
    }, 1000);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      window.clearInterval(clock);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <div className="hud" aria-hidden="true">
      <div className="hud-rail hud-rail-left">
        <span className="hud-rail-text">system · online · system · online</span>
      </div>
      <div className="hud-rail hud-rail-right">
        <span className="hud-rail-text">lezer90yt · portfolio · 2026 · lezer90yt · portfolio · 2026</span>
      </div>

      <div className="hud-bottom">
        <div className="hud-readout">
          <span className="hud-label">scroll</span>
          <span className="hud-value">
            <span ref={scrollRef}>000</span>%
          </span>
          <span className="hud-meter">
            <span ref={barRef} className="hud-meter-fill" />
          </span>
        </div>

        <div className="hud-readout hud-readout-center">
          <span className="hud-dot" />
          <span className="hud-label">utc</span>
          <span className="hud-value" ref={clockRef}>
            00:00:00
          </span>
        </div>

        <div className="hud-readout hud-readout-right">
          <span className="hud-label">ptr</span>
          <span className="hud-value">
            x<span ref={xRef}>0000</span> y<span ref={yRef}>0000</span>
          </span>
        </div>
      </div>
    </div>
  );
}
