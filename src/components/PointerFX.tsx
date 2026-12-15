import { useEffect, useRef, useState } from "react";

type Ring = { id: number; x: number; y: number };

/**
 * Page-wide pointer flourishes: a soft cyan aura that trails the mouse and a
 * ring that expands from every press. Mouse only, and silent under reduced
 * motion — the aura is a transform, so it stays on the compositor.
 */
export function PointerFX() {
  const auraRef = useRef<HTMLDivElement>(null);
  const [rings, setRings] = useState<Ring[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    const aura = auraRef.current;
    if (!aura) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    let seen = false;
    let frame = 0;

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      tx = event.clientX;
      ty = event.clientY;
      if (!seen) {
        seen = true;
        x = tx;
        y = ty;
        aura.dataset.on = "true";
      }
    };

    const tick = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      aura.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", move, { passive: true });
    frame = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Cards lean toward the cursor and light up under it.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let card: HTMLElement | null = null;

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const next = (event.target as HTMLElement | null)?.closest?.(".cell");
      const holder = next instanceof HTMLElement ? next : null;

      if (holder !== card) {
        if (card) {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        }
        card = holder;
      }
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      card.style.setProperty("--ry", `${((px - 0.5) * 7).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${((0.5 - py) * 5).toFixed(2)}deg`);
    };

    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // A press anywhere throws one ring; capped so a click storm cannot pile up.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onDown = (event: PointerEvent) => {
      const id = nextId.current++;
      setRings((list) => [...list.slice(-3), { id, x: event.clientX, y: event.clientY }]);
      window.setTimeout(() => {
        setRings((list) => list.filter((ring) => ring.id !== id));
      }, 720);
    };

    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  return (
    <>
      <div ref={auraRef} className="pointer-aura" aria-hidden="true" />
      {rings.map((ring) => (
        <span
          key={ring.id}
          className="tap-ring"
          aria-hidden="true"
          style={{ left: ring.x, top: ring.y }}
        />
      ))}
    </>
  );
}
