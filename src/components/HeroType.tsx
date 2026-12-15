import { useEffect, useRef } from "react";

export type HeroSegment = { text: string; serif?: boolean };

type CharState = {
  node: HTMLElement;
  wdth: number;
  wght: number;
  scaleY: number;
  skew: number;
};

const REACH = 330;

/**
 * Headline whose glyphs answer the cursor: Archivo's width and weight axes are
 * driven per character, so letters squash and thicken as the pointer closes in.
 * Touch devices and reduced motion keep a single static frame.
 */
export function HeroType({ rows }: { rows: HeroSegment[][] }) {
  const hostRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const chars: CharState[] = Array.from(host.querySelectorAll<HTMLElement>(".char")).map(
      (node) => ({ node, wdth: 100, wght: 720, scaleY: 1, skew: 0 }),
    );
    if (!chars.length) return;

    let frame = 0;
    let x = -9999;
    let y = -9999;
    let live = false;

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x = event.clientX;
      y = event.clientY;
      if (!live) {
        live = true;
        frame = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      let active = false;

      for (const char of chars) {
        const rect = char.node.getBoundingClientRect();
        const dx = x - (rect.left + rect.width / 2);
        const dy = y - (rect.top + rect.height / 2);
        const dist = Math.hypot(dx, dy);
        const force = dist < REACH ? Math.pow((REACH - dist) / REACH, 1.5) : 0;

        if (force > 0.001) active = true;

        const wdth = 100 - force * 38;
        const wght = 720 + force * 190;
        const scaleY = 1 + force * 0.34;
        const skew = (dx / REACH) * force * -26;

        char.wdth += (wdth - char.wdth) * 0.16;
        char.wght += (wght - char.wght) * 0.16;
        char.scaleY += (scaleY - char.scaleY) * 0.16;
        char.skew += (skew - char.skew) * 0.16;

        char.node.style.fontVariationSettings = `"wdth" ${char.wdth.toFixed(2)}, "wght" ${char.wght.toFixed(1)}`;
        char.node.style.transform = `scaleY(${char.scaleY.toFixed(3)}) skewX(${char.skew.toFixed(2)}deg)`;
      }

      frame = requestAnimationFrame(tick);

      if (!active && x < -1000) {
        cancelAnimationFrame(frame);
        live = false;
      }
    };

    window.addEventListener("pointermove", move, { passive: true });

    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <h1 ref={hostRef} className="hero-type display">
      {rows.map((row, rowIndex) => (
        <span
          key={rowIndex}
          className={`hero-row${row.some((segment) => segment.serif) ? " is-serif" : ""}`}
        >
          {row.map((segment) => (
            <span key={segment.text} className={segment.serif ? "serif" : undefined}>
              {Array.from(segment.text).map((glyph, index) => (
                <span
                  key={`${glyph}-${index}`}
                  className={segment.serif ? "glyph" : "char"}
                >
                  {glyph === " " ? "\u00a0" : glyph}
                </span>
              ))}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
