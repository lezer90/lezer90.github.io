import { useEffect, useRef } from "react";

/**
 * The press layer: short-lived sparks thrown out of the pointer, drawn on a
 * full-viewport canvas above everything else on the page.
 *
 * This used to live in the grid background, which meant every spark was painted
 * underneath the content it was thrown over. Sparks are the one effect that has
 * to sit on top — they are the page reacting to your finger, not part of the
 * scenery — so they get their own transparent layer at the top of the stack.
 *
 * `spark:burst` — a window event carrying `{ x, y, count }` — lets a component
 * throw its own burst (the terminal does, when its window comes apart).
 *
 * The loop only runs while particles are alive, and under
 * `prefers-reduced-motion` it never starts at all.
 */

const SPARK = "176, 245, 255";
const BURST = 26; // particles per press
const BURST_SPEED = 320; // px per second, at most
const BURST_LIFE = 1.05; // seconds
const BURST_CAP = 220; // live particles, so a mashed button cannot run away
export const SPARK_BURST = "spark:burst";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
  r: number;
  a: number;
};

export function Sparks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let raf = 0;
    let last = 0;

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const spark of particles) {
        const t = (now - spark.born) / 1000 / spark.life;
        if (t >= 1) continue;
        const fade = (1 - t) * (1 - t) * spark.a;
        ctx.beginPath();
        ctx.arc(spark.x, spark.y, spark.r * (1 - t * 0.55), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${SPARK}, ${fade.toFixed(3)})`;
        ctx.fill();
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 24);
      last = now;

      // Sparks drift, drag to a stop and expire.
      const drag = Math.exp(-3.2 * dt);
      const alive: Particle[] = [];
      for (const spark of particles) {
        if ((now - spark.born) / 1000 >= spark.life) continue;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.vx *= drag;
        spark.vy *= drag;
        alive.push(spark);
      }
      particles = alive;
      draw(now);
      raf = particles.length > 0 ? requestAnimationFrame(frame) : 0;
    };

    const wake = () => {
      if (raf || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const burst = (x: number, y: number, count = BURST) => {
      if (particles.length > BURST_CAP) return;
      const now = performance.now();
      for (let i = 0; i < count; i += 1) {
        // Evenly spaced, then jittered, so a press never looks like a pattern.
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.55;
        const speed = BURST_SPEED * (0.32 + Math.random() * 0.68);
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          born: now,
          life: BURST_LIFE * (0.55 + Math.random() * 0.6),
          r: 1 + Math.random() * 1.7,
          a: 0.45 + Math.random() * 0.55,
        });
      }
      wake();
    };

    const resize = () => {
      // Screen-space layer: only ever one viewport of pixels, so the DPR cap is
      // simply the device ratio.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const onPress = (event: PointerEvent) => {
      burst(event.clientX, event.clientY);
    };

    const onBurst = (event: Event) => {
      const detail = (event as CustomEvent<{ x: number; y: number; count?: number }>).detail;
      if (!detail) return;
      burst(detail.x, detail.y, detail.count ?? BURST);
    };

    const onVisibility = () => {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    resize();
    window.addEventListener("pointerdown", onPress);
    window.addEventListener(SPARK_BURST, onBurst);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointerdown", onPress);
      window.removeEventListener(SPARK_BURST, onBurst);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="spark-layer" aria-hidden="true" />;
}
