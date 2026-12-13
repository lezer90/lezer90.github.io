import { useEffect, useRef } from "react";

/** Additive cursor ring + dot. Native cursor stays visible for usability. */
export function CursorLayer() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let rx = tx;
    let ry = ty;
    let frame = 0;
    let visible = false;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      tx = event.clientX;
      ty = event.clientY;
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      if (!visible) {
        visible = true;
        ring.dataset.visible = "true";
        dot.dataset.visible = "true";
      }

      const target = event.target as Element | null;
      const interactive = target?.closest(
        "a, button, input, textarea, [role='button'], [data-magnetic]",
      );
      ring.dataset.hot = interactive ? "true" : "false";
    };

    const onLeave = () => {
      visible = false;
      ring.dataset.visible = "false";
      dot.dataset.visible = "false";
    };

    const tick = () => {
      frame = requestAnimationFrame(tick);
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="cursor-layer" aria-hidden="true">
      <div ref={ringRef} className="cursor-ring" data-visible="false" data-hot="false" />
      <div ref={dotRef} className="cursor-dot" data-visible="false" />
    </div>
  );
}
