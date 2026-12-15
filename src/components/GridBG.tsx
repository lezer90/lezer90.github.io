import { useEffect, useRef } from "react";

/**
 * The background plane: a 2D canvas grid whose vertices lean away from the
 * cursor, that travels with the page as it scrolls, tilts with scroll velocity
 * and answers a click with an expanding wave.
 *
 * The canvas is deliberately larger than the viewport (140vw × 140vh, pulled
 * out by 20%) so the CSS tilt and mouse pan never expose an edge.
 */

const MAX_RIPPLES = 3;
const LINE = "rgba(96, 224, 255, 0.17)";
const ACCENT = "rgba(96, 224, 255, 0.1)";
const ACCENT_HOT = "rgba(132, 244, 255, 0.22)";

type Ripple = { x: number; y: number; born: number };

/** Deterministic 4% of cells are filled, so the field is stable across frames. */
function isAccent(col: number, row: number) {
  let h = (col * 374761393 + row * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296 < 0.04;
}

export function GridBG() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motion.matches;

    let cw = 0;
    let ch = 0;
    let cell = 54;
    let verts = new Float32Array(0);

    const pointer = { x: -9999, y: -9999 };
    const smooth = { x: -9999, y: -9999 };
    // Pointer in canvas space (the canvas is scaled and tilted by CSS).
    const local = { x: -9999, y: -9999 };

    // Grid origin. `offset` is what gets drawn, `goal` is what it chases.
    const offset = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };

    let tiltX = 0;
    let tiltY = 0;
    let spin = 0;
    let lastScroll = window.scrollY;
    let pan = 0;
    const ripples: Ripple[] = [];
    let raf = 0;
    let live = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cw = Math.round(window.innerWidth * 1.4);
      ch = Math.round(window.innerHeight * 1.4);
      cell = window.innerWidth < 700 ? 44 : 54;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      verts = new Float32Array(0);
      if (reduced) draw();
    };

    const draw = () => {
      const mx = local.x;
      const my = local.y;

      ctx.clearRect(0, 0, cw, ch);

      const startCol = Math.floor(-offset.x / cell) - 1;
      const endCol = startCol + Math.ceil(cw / cell) + 3;
      const startRow = Math.floor(-offset.y / cell) - 1;
      const endRow = startRow + Math.ceil(ch / cell) + 3;
      const cols = endCol - startCol + 1;
      const rows = endRow - startRow + 1;

      if (verts.length < cols * rows * 2) {
        verts = new Float32Array(cols * rows * 2);
      }

      // Resolve every vertex once, then reuse it for lines and filled cells.
      for (let r = 0; r < rows; r += 1) {
        const baseY = (startRow + r) * cell + offset.y;
        for (let c = 0; c < cols; c += 1) {
          let x = (startCol + c) * cell + offset.x;
          let y = baseY;

          if (!reduced) {
            const dx = x - mx;
            const dy = y - my;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 220) {
              const force = Math.pow((220 - dist) / 220, 1.6) * 20;
              const angle = Math.atan2(dy, dx);
              x += Math.cos(angle) * force;
              y += Math.sin(angle) * force;
            }

            for (let i = 0; i < ripples.length; i += 1) {
              const rip = ripples[i];
              const age = (performance.now() - rip.born) / 1000;
              const radius = age * 620;
              const dxr = x - rip.x;
              const dyr = y - rip.y;
              const dr = Math.sqrt(dxr * dxr + dyr * dyr);
              const band = Math.abs(dr - radius);
              if (band < 110) {
                const force = (1 - band / 110) * 30 * Math.exp(-age * 1.4);
                const angle = Math.atan2(dyr, dxr);
                x += Math.cos(angle) * force;
                y += Math.sin(angle) * force;
              }
            }
          }

          const i = (r * cols + c) * 2;
          verts[i] = x;
          verts[i + 1] = y;
        }
      }

      const at = (r: number, c: number) => {
        const i = (r * cols + c) * 2;
        return [verts[i], verts[i + 1]] as const;
      };

      // Filled cells first, so the lines sit on top of them.
      for (let r = 0; r < rows - 1; r += 1) {
        for (let c = 0; c < cols - 1; c += 1) {
          if (!isAccent(startCol + c, startRow + r)) continue;
          const [x1, y1] = at(r, c);
          const [x2, y2] = at(r, c + 1);
          const [x3, y3] = at(r + 1, c + 1);
          const [x4, y4] = at(r + 1, c);
          const cx = (x1 + x3) / 2;
          const cy = (y1 + y3) / 2;
          const near = Math.hypot(cx - mx, cy - my);
          ctx.fillStyle = near < 240 && !reduced ? ACCENT_HOT : ACCENT;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.lineTo(x4, y4);
          ctx.closePath();
          ctx.fill();
        }
      }

      ctx.beginPath();
      ctx.lineWidth = 1;
      ctx.strokeStyle = LINE;
      for (let r = 0; r < rows; r += 1) {
        const [x0, y0] = at(r, 0);
        ctx.moveTo(x0, y0);
        for (let c = 1; c < cols; c += 1) {
          const [x, y] = at(r, c);
          ctx.lineTo(x, y);
        }
      }
      for (let c = 0; c < cols; c += 1) {
        const [x0, y0] = at(0, c);
        ctx.moveTo(x0, y0);
        for (let r = 1; r < rows; r += 1) {
          const [x, y] = at(r, c);
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      if (reduced) return;

      // A soft cyan halo under the cursor, and the live ripples.
      if (mx > -1000) {
        const halo = ctx.createRadialGradient(mx, my, 0, mx, my, 220);
        halo.addColorStop(0, "rgba(96, 224, 255, 0.14)");
        halo.addColorStop(0.45, "rgba(96, 224, 255, 0.05)");
        halo.addColorStop(1, "rgba(96, 224, 255, 0)");
        ctx.fillStyle = halo;
        ctx.fillRect(mx - 220, my - 220, 440, 440);
      }

      for (let i = 0; i < ripples.length; i += 1) {
        const rip = ripples[i];
        const age = (performance.now() - rip.born) / 1000;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, age * 620, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(126, 240, 255, ${Math.max(0, 0.35 - age * 0.3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    };

    const frame = () => {
      if (!live) return;
      raf = requestAnimationFrame(frame);

      const scrollY = window.scrollY;
      const velocity = scrollY - lastScroll;
      lastScroll = scrollY;

      // The sheet travels with the page at just over half speed, and sways very
      // slowly on its own so an idle screen is never completely still.
      const sway = Math.sin(performance.now() / 6200) * 22;
      goal.y = -scrollY * 0.55 + Math.sin(performance.now() / 9400) * 14;
      goal.x = -pan * window.innerWidth * 0.45 + sway;

      offset.x += (goal.x - offset.x) * 0.12;
      offset.y += (goal.y - offset.y) * 0.12;

      smooth.x += (pointer.x - smooth.x) * 0.16;
      smooth.y += (pointer.y - smooth.y) * 0.16;

      const targetTilt = Math.max(-14, Math.min(14, velocity * 0.22));
      spin += (targetTilt - spin) * 0.08;
      tiltX = spin;
      tiltY = -spin * 0.85;

      const rect = canvas.getBoundingClientRect();
      const mx = (smooth.x - rect.left) * (cw / rect.width);
      const my = (smooth.y - rect.top) * (ch / rect.height);
      local.x = smooth.x === -9999 ? -9999 : mx;
      local.y = smooth.y === -9999 ? -9999 : my;

      const panX = (smooth.x - window.innerWidth / 2) * 0.015;
      const panY = (smooth.y - window.innerHeight / 2) * 0.015;
      canvas.style.transform = `translate3d(${panX.toFixed(2)}px, ${panY.toFixed(2)}px, 0) perspective(1100px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale(1.25)`;

      draw();

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        if (performance.now() - ripples[i].born > 1400) ripples.splice(i, 1);
      }
    };

    const onPointer = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };

    const onDown = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) * (cw / rect.width);
      const y = (event.clientY - rect.top) * (ch / rect.height);
      ripples.push({ x, y, born: performance.now() });
      if (ripples.length > MAX_RIPPLES) ripples.shift();
      if (reduced) {
        // No animation: just acknowledge the press with one drawn frame.
        window.setTimeout(() => {
          ripples.length = 0;
          draw();
        }, 260);
      }
    };

    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
      smooth.x = -9999;
      smooth.y = -9999;
    };

    const onPan = (event: Event) => {
      pan = (event as CustomEvent<number>).detail ?? 0;
    };

    const onMotion = () => {
      reduced = motion.matches;
      if (reduced) draw();
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("world:pan", onPan as EventListener);
    motion.addEventListener("change", onMotion);

    // Reduced motion: no loop, but the grid still tracks the page instantly.
    const onScroll = () => {
      if (!reduced) return;
      goal.y = -window.scrollY * 0.55;
      offset.y = goal.y;
      draw();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    raf = requestAnimationFrame(frame);

    // Pause the loop while the tab is hidden.
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf && !reduced) {
        lastScroll = window.scrollY;
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      live = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("world:pan", onPan as EventListener);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className="grid-bg" aria-hidden="true" />;
}
