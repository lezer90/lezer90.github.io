import { useEffect, useRef } from "react";

/**
 * Page background: a fixed lattice of dots on a viewport-sized canvas.
 *
 * Each dot is a damped spring. Near the pointer its rest position is pushed
 * away, so dots part around the cursor and settle back with a small, soft
 * overshoot once it leaves. Dots also grow and brighten with proximity, over a
 * faint glow that follows the pointer.
 *
 * The loop sleeps as soon as everything is at rest and wakes on the next
 * pointer event, so an idle page costs nothing.
 */

const SPACING = 34; // px between dots
const SPACING_COMPACT = 28; // under 700px wide
const REACH = 150; // px of pointer influence
const PUSH = 20; // px a dot is pushed at the pointer
const STIFFNESS = 90;
const DAMPING = 11;
const RADIUS = 1;
const RGB = "96, 224, 255";
const TAU = Math.PI * 2;

const smooth = (t: number) => t * t * (3 - 2 * t);

/** One pre-rendered radial sprite, so the glow is a single drawImage per frame. */
function makeGlow(radius: number) {
  const sprite = document.createElement("canvas");
  sprite.width = radius * 2;
  sprite.height = radius * 2;
  const g = sprite.getContext("2d");
  if (!g) return sprite;
  const gradient = g.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, `rgba(${RGB}, 0.14)`);
  gradient.addColorStop(0.55, `rgba(${RGB}, 0.04)`);
  gradient.addColorStop(1, `rgba(${RGB}, 0)`);
  g.fillStyle = gradient;
  g.fillRect(0, 0, radius * 2, radius * 2);
  return sprite;
}

export function GridBG() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const glow = makeGlow(REACH * 1.4);

    let reduced = motion.matches;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let spacing = SPACING;
    let originX = 0;
    let originY = 0;

    // Per-dot spring state: displacement and velocity.
    let dx = new Float32Array(0);
    let dy = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);

    // Pointer: where it is, where the field has caught up to, how present it is.
    const target = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    let presence = 0;
    let wanted = 0;

    let raf = 0;
    let last = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      if (presence > 0.002) {
        ctx.globalAlpha = presence;
        ctx.drawImage(glow, eased.x - REACH * 1.4, eased.y - REACH * 1.4);
        ctx.globalAlpha = 1;
      }

      // Resting dots share one path and one fill; displaced dots are drawn
      // individually because their size and opacity differ.
      ctx.fillStyle = `rgba(${RGB}, 0.2)`;
      ctx.beginPath();
      const active: number[] = [];

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const i = r * cols + c;
          const x = originX + c * spacing + dx[i];
          const y = originY + r * spacing + dy[i];
          const lift = Math.min(Math.hypot(dx[i], dy[i]) / PUSH, 1);

          if (lift < 0.03) {
            ctx.rect(x - RADIUS * 0.75, y - RADIUS * 0.75, RADIUS * 1.5, RADIUS * 1.5);
          } else {
            active.push(x, y, lift);
          }
        }
      }
      ctx.fill();

      for (let k = 0; k < active.length; k += 3) {
        const lift = active[k + 2];
        ctx.fillStyle = `rgba(${RGB}, ${(0.2 + lift * 0.65).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(active[k], active[k + 1], RADIUS + lift * 1.6, 0, TAU);
        ctx.fill();
      }
    };

    /** Advance the springs by dt seconds. Returns true while anything is moving. */
    const step = (dt: number) => {
      const follow = 1 - Math.exp(-16 * dt);
      eased.x += (target.x - eased.x) * follow;
      eased.y += (target.y - eased.y) * follow;
      presence += (wanted - presence) * (1 - Math.exp(-7 * dt));

      const live = presence > 0.002;
      const reach2 = REACH * REACH;
      let moving =
        Math.abs(target.x - eased.x) > 0.05 ||
        Math.abs(target.y - eased.y) > 0.05 ||
        Math.abs(wanted - presence) > 0.002;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const i = r * cols + c;
          let tx = 0;
          let ty = 0;

          if (live) {
            const ox = originX + c * spacing - eased.x;
            const oy = originY + r * spacing - eased.y;
            const d2 = ox * ox + oy * oy;
            if (d2 < reach2) {
              const d = Math.sqrt(d2) || 1;
              const push = smooth(1 - d / REACH) * presence * PUSH;
              tx = (ox / d) * push;
              ty = (oy / d) * push;
            }
          }

          vx[i] += (STIFFNESS * (tx - dx[i]) - DAMPING * vx[i]) * dt;
          vy[i] += (STIFFNESS * (ty - dy[i]) - DAMPING * vy[i]) * dt;
          dx[i] += vx[i] * dt;
          dy[i] += vy[i] * dt;

          if (
            Math.abs(dx[i]) > 0.02 ||
            Math.abs(dy[i]) > 0.02 ||
            Math.abs(vx[i]) > 0.05 ||
            Math.abs(vy[i]) > 0.05
          ) {
            moving = true;
          } else {
            dx[i] = 0;
            dy[i] = 0;
            vx[i] = 0;
            vy[i] = 0;
          }
        }
      }

      return moving;
    };

    const frame = (now: number) => {
      // Capped so a tab switch or a long frame cannot blow the springs up.
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;

      const moving = step(dt);
      draw();

      raf = moving ? requestAnimationFrame(frame) : 0;
    };

    const wake = () => {
      if (raf || reduced || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const sleep = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      spacing = width < 700 ? SPACING_COMPACT : SPACING;
      cols = Math.ceil(width / spacing) + 1;
      rows = Math.ceil(height / spacing) + 1;
      // Centre the lattice so the margins match on both sides.
      originX = (width - (cols - 1) * spacing) / 2;
      originY = (height - (rows - 1) * spacing) / 2;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = cols * rows;
      dx = new Float32Array(count);
      dy = new Float32Array(count);
      vx = new Float32Array(count);
      vy = new Float32Array(count);

      draw();
    };

    const onMove = (event: PointerEvent) => {
      if (reduced) return;
      target.x = event.clientX;
      target.y = event.clientY;
      // First contact: appear under the pointer instead of sweeping in.
      if (wanted === 0 && presence < 0.002) {
        eased.x = target.x;
        eased.y = target.y;
      }
      wanted = 1;
      wake();
    };

    const release = () => {
      wanted = 0;
      wake();
    };

    const onUp = (event: PointerEvent) => {
      // A finger has no hover, so the field relaxes when it lifts.
      if (event.pointerType !== "mouse") release();
    };

    const onVisibility = () => {
      if (document.hidden) sleep();
      else wake();
    };

    const onMotion = () => {
      reduced = motion.matches;
      if (reduced) {
        sleep();
        wanted = 0;
        presence = 0;
        dx.fill(0);
        dy.fill(0);
        vx.fill(0);
        vy.fill(0);
        draw();
      }
    };

    resize();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("blur", release);
    document.documentElement.addEventListener("mouseleave", release);
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", onMotion);

    return () => {
      sleep();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", release);
      document.documentElement.removeEventListener("mouseleave", release);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className="grid-bg" aria-hidden="true" />;
}
