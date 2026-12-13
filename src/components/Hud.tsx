import { useEffect, useRef } from "react";

/** Fixed telemetry: scroll depth, clock, pointer coordinates, rails. */
export function Hud() {
  const scrollRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const xRef = useRef<HTMLSpanElement>(null);
  const yRef = useRef<HTMLSpanElement>(null);
  const velRef = useRef<HTMLSpanElement>(null);
  const particlesRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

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
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleY(${ratio})`;
      }
    };

    // Coalesce pointer updates into one write per frame so the bottom bar
    // never reflows mid-gesture.
    let pointerFrame = 0;
    let pendingX = 0;
    let pendingY = 0;
    const flushPointer = () => {
      pointerFrame = 0;
      if (xRef.current) xRef.current.textContent = String(pendingX).padStart(4, "0");
      if (yRef.current) yRef.current.textContent = String(pendingY).padStart(4, "0");
    };
    const onPointer = (event: PointerEvent) => {
      pendingX = event.clientX;
      pendingY = event.clientY;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(flushPointer);
    };

    const clock = window.setInterval(() => {
      if (!clockRef.current) return;
      const now = new Date();
      clockRef.current.textContent = now.toLocaleTimeString("en-GB", {
        hour12: false,
        timeZone: "UTC",
      });
    }, 1000);

    const onTelemetry = (event: Event) => {
      const detail = (event as CustomEvent<{ particles?: number; velocity?: number }>).detail;
      if (velRef.current) {
        velRef.current.textContent = String(Math.min(9999, detail?.velocity ?? 0)).padStart(4, "0");
      }
      if (particlesRef.current) {
        particlesRef.current.textContent = String(detail?.particles ?? 0).padStart(3, "0");
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("site:telemetry", onTelemetry);

    return () => {
      window.clearInterval(clock);
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("site:telemetry", onTelemetry);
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

      <span className="hud-cross hud-cross-a">+</span>
      <span className="hud-cross hud-cross-b">+</span>
      <span className="hud-cross hud-cross-c">+</span>
      <span className="hud-cross hud-cross-d">+</span>
      <span className="hud-axis hud-axis-left">sys // 0x90</span>
      <span className="hud-axis hud-axis-right">kinetic layer</span>

      <div className="hud-progress">
        <span ref={progressRef} className="hud-progress-fill" />
      </div>

      <div className="hud-bottom">
        <div className="hud-readout">
          <span className="hud-label">scroll</span>
          <span className="hud-value">
            <span ref={scrollRef} className="hud-num hud-num-3">000</span>%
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
            x<span ref={xRef} className="hud-num hud-num-4">0000</span> y
            <span ref={yRef} className="hud-num hud-num-4">0000</span>
          </span>
          <span className="hud-label hud-label-divider">vel</span>
          <span className="hud-value hud-num hud-num-4" ref={velRef}>
            0000
          </span>
          <span className="hud-label hud-label-divider">pts</span>
          <span className="hud-value hud-num hud-num-3" ref={particlesRef}>
            000
          </span>
        </div>
      </div>
    </div>
  );
}
