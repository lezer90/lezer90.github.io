import { useEffect, type CSSProperties, type ReactNode } from "react";

type KineticProps = {
  children: ReactNode;
  className?: string;
  /** horizontal travel in px (negative = opposite direction) */
  x?: number;
  y?: number;
  rot?: number;
  skew?: number;
  style?: CSSProperties;
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Single rAF loop that gives every `[data-kinetic]` node a scroll-linked
 * transform, producing the diagonal drift across sections.
 */
export function KineticRoot() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let lastScroll = window.scrollY;
    let velocity = 0;
    let previousLean = 0;
    const lastValues = new WeakMap<HTMLElement, number>();

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const vh = window.innerHeight;
      const scale = Math.min(1, window.innerWidth / 1000);
      const elements = document.querySelectorAll<HTMLElement>("[data-kinetic]");

      // Scroll velocity feeds a small shared "lean" so fast scrolling pushes
      // the whole diagonal layer sideways, like a camera panning.
      const scrollY = window.scrollY;
      const delta = scrollY - lastScroll;
      lastScroll = scrollY;
      velocity += (delta - velocity) * 0.12;
      const lean =
        window.innerWidth >= 1024 ? clamp(velocity * 0.9, -16, 16) : 0;
      const leanChanged = Math.abs(lean - previousLean) > 0.5;
      previousLean = lean;

      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -240 || rect.top > vh + 240) continue;

        const progress = clamp(
          (rect.top + rect.height / 2 - vh / 2) / vh,
          -1.25,
          1.25,
        );
        const previous = lastValues.get(el) ?? 99;
        if (!leanChanged && Math.abs(previous - progress) < 0.002) continue;
        lastValues.set(el, progress);

        const kx = Number(el.dataset.kx ?? 0) * scale;
        const ky = Number(el.dataset.ky ?? 0) * scale;
        const rot = Number(el.dataset.krot ?? 0);
        const skew = Number(el.dataset.kskew ?? 0);

        el.style.transform =
          `translate3d(${(progress * kx + lean).toFixed(2)}px, ${(progress * ky).toFixed(2)}px, 0) ` +
          `rotate(${(progress * rot).toFixed(3)}deg) skewY(${(progress * skew).toFixed(3)}deg)`;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return null;
}

export function Kinetic({
  children,
  className = "",
  x = 0,
  y = 0,
  rot = 0,
  skew = 0,
  style,
}: KineticProps) {
  return (
    <div
      data-kinetic
      data-kx={x}
      data-ky={y}
      data-krot={rot}
      data-kskew={skew}
      className={`kinetic ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}
