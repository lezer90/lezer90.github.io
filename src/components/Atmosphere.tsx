import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

export function Atmosphere() {
  const { pathname } = useLocation();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        root.style.setProperty("--mx", `${event.clientX}px`);
        root.style.setProperty("--my", `${event.clientY}px`);
        root.style.setProperty("--spot", "1");
      });
    };

    const onLeave = () => root.style.setProperty("--spot", "0");
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${pct})`;
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <div className="crt" aria-hidden="true" />
      <div className="spot" aria-hidden="true" />
      <div className="scroll-progress" aria-hidden="true">
        <div className="scroll-progress-fill" ref={barRef} />
      </div>
      <div className="wipe" key={pathname} aria-hidden="true" />
    </>
  );
}
