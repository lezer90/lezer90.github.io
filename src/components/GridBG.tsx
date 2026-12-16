import { useEffect, useRef } from "react";

/**
 * Page background: a fixed grid on a viewport-sized canvas.
 *
 * Every intersection is a damped spring. Near the pointer its target is pushed
 * away, so the lines bend around the cursor and settle back with a small
 * overshoot once it leaves. Intersections grow and brighten with how far they
 * have moved, over a faint glow that follows the pointer.
 *
 * The loop sleeps as soon as everything is at rest and wakes on the next
 * pointer event, so an idle page costs nothing.
 */

const CELL = 48; // px between grid lines
const CELL_COMPACT = 36; // under 700px wide
const REACH = 180; // px of pointer influence
const PUSH = 26; // px an intersection is pushed at the pointer
const STIFFNESS = 120;
const DAMPING = 14; // damping ratio ~0.64: settles with a small overshoot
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
  gradient.addColorStop(0, `rgba(${RGB}, 0.16)`);
  gradient.addColorStop(0.55, `rgba(${RGB}, 0.05)`);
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
    const glowRadius = REACH * 1.4;
    const glow = makeGlow(glowRadius);

    let reduced = motion.matches;
    let width = 0;
    let height = 0;
    let cell = CELL;
    let cols = 0; // intersections per row
    let rows = 0; // intersections per column
    let originX = 0;
    let originY = 0;

    // Per-intersection spring state: displacement and velocity.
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
        ctx.drawImage(glow, eased.x - glowRadius, eased.y - glowRadius);
        ctx.globalAlpha = 1;
      }

      const px = (r: number, c: number) => originX + c * cell + dx[r * cols + c];
      const py = (r: number, c: number) => originY + r * cell + dy[r * cols + c];

      // Lines: one path, one stroke.
      ctx.strokeStyle = `rgba(${RGB}, 0.11)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let r = 0; r < rows; r += 1) {
        ctx.moveTo(px(r, 0), py(r, 0));
        for (let c = 1; c < cols; c += 1) ctx.lineTo(px(r, c), py(r, c));
      }
      for (let c = 0; c < cols; c += 1) {
        ctx.moveTo(px(0, c), py(0, c));
        for (let r = 1; r < rows; r += 1) ctx.lineTo(px(r, c), py(r, c));
      }
      ctx.stroke();

      // Resting intersections share one path; displaced ones are drawn
      // individually because their size and opacity differ.
      ctx.fillStyle = `rgba(${RGB}, 0.32)`;
      ctx.beginPath();
      const active: number[] = [];
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const i = r * cols + c;
          const lift = Math.min(Math.hypot(dx[i], dy[i]) / PUSH, 1);
          if (lift < 0.03) {
            ctx.rect(px(r, c) - 1, py(r, c) - 1, 2, 2);
          } else {
            active.push(px(r, c), py(r, c), lift);
          }
        }
      }
      ctx.fill();

      for (let k = 0; k < active.length; k += 3) {
        const lift = active[k + 2];
        ctx.fillStyle = `rgba(${RGB}, ${(0.32 + lift * 0.6).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(active[k], active[k + 1], 1 + lift * 1.8, 0, TAU);
        ctx.fill();
      }
    };

    /** Advance the springs by dt seconds. Returns true while anything is moving. */
    const step = (dt: number) => {
      eased.x += (target.x - eased.x) * (1 - Math.exp(-16 * dt));
      eased.y += (target.y - eased.y) * (1 - Math.exp(-16 * dt));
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
            const ox = originX + c * cell - eased.x;
            const oy = originY + r * cell - eased.y;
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
      cell = width < 700 ? CELL_COMPACT : CELL;
      // One extra intersection past each edge, so the lines always bleed off.
      cols = Math.ceil(width / cell) + 2;
      rows = Math.ceil(height / cell) + 2;
      originX = (width - (cols - 1) * cell) / 2;
      originY = (height - (rows - 1) * cell) / 2;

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
