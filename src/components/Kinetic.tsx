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

type KineticState = { p: number; x: number; y: number; r: number; s: number };
type PerspState = { p: number; rx: number; tz: number };

/**
 * Single rAF loop that gives every `[data-kinetic]` node a scroll-linked
 * transform, producing the diagonal drift across sections.
 *
 * Two guards keep the page — especially the bottom — rock solid:
 *  - progress is lerped toward its target and transforms are only written when
 *    a quantised value actually changes, so an idle page performs no DOM writes;
 *  - the shared scroll-velocity "lean" is damped and snaps to zero when the
 *    wheel stops, so Lenis micro-steps can't make the footer shiver.
 */
export function KineticRoot() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let lastScroll = window.scrollY;
    let velocity = 0;
    let lean = 0;
    const state = new WeakMap<HTMLElement, KineticState>();
    const persp = new WeakMap<HTMLElement, PerspState>();

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const vh = window.innerHeight;
      const scale = Math.min(1, window.innerWidth / 1000);
      const scrollY = window.scrollY;

      // Damp velocity, then snap it to zero once the wheel has settled. Without
      // this, Lenis' sub-pixel easing keeps the lean alive forever and the
      // bottom of the page visibly trembles.
      const delta = scrollY - lastScroll;
      lastScroll = scrollY;
      velocity += (delta - velocity) * 0.14;
      if (Math.abs(velocity) < 0.06) velocity = 0;

      const targetLean =
        window.innerWidth >= 1024 ? clamp(velocity * 0.8, -14, 14) : 0;
      lean += (targetLean - lean) * 0.2;
      if (Math.abs(lean) < 0.05) lean = 0;

      // Read every rect first, then write — avoids layout thrash between reads.
      const elements = document.querySelectorAll<HTMLElement>("[data-kinetic]");
      const visible: HTMLElement[] = [];
      const targets: number[] = [];
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -240 || rect.top > vh + 240) continue;
        visible.push(el);
        targets.push(
          clamp((rect.top + rect.height / 2 - vh / 2) / vh, -1.25, 1.25),
        );
      }

      for (let i = 0; i < visible.length; i += 1) {
        const el = visible[i];
        const prev =
          state.get(el) ?? ({ p: targets[i], x: 0, y: 0, r: 0, s: 0 } as KineticState);
        const p = prev.p + (targets[i] - prev.p) * 0.18;

        const kx = Number(el.dataset.kx ?? 0) * scale;
        const ky = Number(el.dataset.ky ?? 0) * scale;
        const rot = Number(el.dataset.krot ?? 0);
        const skew = Number(el.dataset.kskew ?? 0);

        // Quantise: sub-pixel re-rasterisation is what makes thin type and
        // hairlines shimmer. 0.1px / 0.01deg is invisible but stable.
        const x = Math.round((p * kx + lean) * 10) / 10;
        const y = Math.round(p * ky * 10) / 10;
        const r = Math.round(p * rot * 100) / 100;
        const s = Math.round(p * skew * 100) / 100;

        if (x !== prev.x || y !== prev.y || r !== prev.r || s !== prev.s) {
          el.style.transform =
            `translate3d(${x}px, ${y}px, 0) rotate(${r}deg) skewY(${s}deg)`;
        }
        state.set(el, { p, x, y, r, s });
      }

      // Perspective planes: a shallow, damped tilt in depth as blocks cross the
      // reading line. Kept to individual blocks (never a page-wide wrapper) so
      // sticky and fixed positioning keep working.
      const planes = document.querySelectorAll<HTMLElement>("[data-perspective]");
      for (const el of planes) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -160 || rect.top > vh + 160) continue;
        const target = clamp(
          (rect.top + rect.height / 2 - vh / 2) / vh,
          -1,
          1,
        );
        const prev = persp.get(el) ?? ({ p: target, rx: 0, tz: 0 } as PerspState);
        const p = prev.p + (target - prev.p) * 0.16;
        const rx = Math.round(p * 3.2 * 100) / 100;
        const tz = Math.round(-Math.abs(p) * 34 * 10) / 10;
        if (rx !== prev.rx || tz !== prev.tz) {
          el.style.transform = `perspective(1400px) rotateX(${rx}deg) translateZ(${tz}px)`;
        }
        persp.set(el, { p, rx, tz });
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

/** A block that tips slightly in 3D as it crosses the viewport. Applied per
 *  block — never around whole routes — so sticky/fixed behaviour is preserved. */
export function Perspective({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-perspective className={`persp ${className}`}>
      {children}
    </div>
  );
}
