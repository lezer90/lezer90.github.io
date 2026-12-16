import { useEffect, useRef } from "react";
import { WORLD_CAMERA, cameraTrack } from "../lib/camera";

/**
 * Page background: one viewport-sized grid on a canvas.
 *
 * Every intersection is pushed outward from an eased copy of the pointer, so the
 * lattice bows around the cursor and relaxes once it leaves. The lines inside
 * the cursor's reach are stroked a second time at full brightness, the
 * intersections there swell, and a few cells are filled for depth. The sheet
 * also drifts a couple of pixels against the pointer, which is enough to read as
 * parallax, and travels diagonally as the page scrolls. On the tour the
 * horizontal leg follows the camera, so the field swings right on the way to the
 * terminal and left on the way back toward work; elsewhere it sweeps slowly.
 *
 * `grid:pulse` — a window event carrying `{ x, y }` — sends one ring outward
 * from that point. The terminal fires it when `whoami` runs. A press throws a
 * short burst of sparks out of the pointer.
 *
 * The loop sleeps whenever nothing is moving. Under `prefers-reduced-motion` it
 * never starts: one still frame is drawn and the pointer is ignored.
 */

const CELL = 64; // px between grid lines
const CELL_COMPACT = 46; // under 700px wide
const REACH = 240; // px of pointer influence
const PUSH = 34; // px the lattice moves at the pointer
const BEND = 1.6; // falloff exponent — higher keeps the bend local
const DRIFT = 0.014; // parallax against the pointer
const TRAVEL = 0.32; // px the sheet climbs per px of page scroll
const SIDE_SWEEP = 0.06; // sub-routes have no tour, so they get a slow drift
const CAMERA_DRIFT = 0.26; // px the sheet slides per px the tour pans
const TRAVEL_FOLLOW = 20; // how hard the climb chases the scroll position

const LINE = 0.085; // resting grid line
const HOT = 0.26; // second pass through the cursor
const DOT = 0.26; // resting intersection
const CELL_FILL = 0.05; // filled accent cells
const CELL_RATE = 0.035;

const PULSE_LIFE = 1.15; // seconds
const PULSE_SPEED = 780; // px per second
const PULSE_BAND = 130; // px thickness of the wave front
const PULSE_PUSH = 26;

const BURST = 26; // particles per click
const BURST_SPEED = 320; // px per second, at most
const BURST_LIFE = 1.05; // seconds
const BURST_CAP = 190; // live particles, so a mashed button cannot run away
const SPARK = "176, 245, 255";

const RGB = "96, 224, 255";
const TAU = Math.PI * 2;

type Pulse = { x: number; y: number; born: number };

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

/** Stable per-cell choice, so filled cells never swim between frames. */
function filledCell(col: number, row: number) {
  let hash = Math.imul(col + 0x9e37, 374761393) ^ Math.imul(row + 0x85eb, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296 < CELL_RATE;
}

export function GridBG() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motion.matches;

    let width = 0;
    let height = 0;
    let cell = CELL;
    let cols = 0;
    let rows = 0;
    let originX = 0;
    let originY = 0;

    // Morphed position per intersection, and how far the pointer has pulled it.
    let points = new Float32Array(0);
    let lift = new Float32Array(0);

    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    let presence = 0;
    let wanted = 0;
    const pulses: Pulse[] = [];
    const particles: Particle[] = [];

    // Page scroll. The climb chases the target instead of snapping to it, so a
    // sparse scroll event still produces a continuous, frame-by-frame travel.
    let scrollTarget = 0;
    let scrolled = 0;
    // Horizontal travel. On the tour it follows the camera, so the field drifts
    // right toward the terminal and left toward the work stop; elsewhere it is a
    // slow leftward sweep.
    let driftTarget = 0;
    let drift = 0;

    const syncDrift = () => {
      // Same direction as the pan, at a fraction of its speed: the sheet is the
      // far layer, so it trails the content instead of counter-moving it.
      driftTarget = cameraTrack.active
        ? -cameraTrack.x * CAMERA_DRIFT
        : -window.scrollY * SIDE_SWEEP;
    };

    let raf = 0;
    let last = 0;

    // The part of the sheet that can actually show this frame. Columns and rows
    // are allocated for the deepest scroll of the whole document, so most of the
    // lattice is offscreen at any moment; only this box is projected on the CPU
    // and turned into path segments. `pad` covers the bend and the pulse push,
    // plus one cell so lines always bleed past the edge.
    const view = { c0: 0, c1: 0, r0: 0, r1: 0 };
    // Where the sheet's first intersection sits this frame, so `draw` can place
    // the hot pass without recomputing the travel.
    let sheetX = 0;
    let sheetY = 0;

    /** Bend the lattice for this frame. */
    const project = (now: number) => {
      const panX = (eased.x - width / 2) * DRIFT * presence;
      const panY = (eased.y - height / 2) * DRIFT * presence;
      const near = presence > 0.004;

      // The sheet climbs as the page scrolls and slides sideways with the tour's
      // pan, so the field travels diagonally and the horizontal leg flips with
      // the camera. It is never folded back into whole cells: a periodic lattice
      // translated by a whole cell is the same image, so wrapping made the travel
      // invisible and popped the filled cells each time it wrapped. The lattice is
      // simply rigid, and enough rows and columns are allocated in `resize` to
      // keep covering the frame at every scroll depth.
      const climb = scrolled * TRAVEL;
      const sweep = drift;

      // Which intersections can reach the frame. Bend and pulse both push
      // outward, so one cell of slack on every side is enough and the maths is
      // exact apart from that.
      const pad = cell + PUSH + 8;
      const x0 = originX - sweep + panX;
      const y0 = originY - climb + panY;
      sheetX = x0;
      sheetY = y0;
      view.c0 = Math.max(0, Math.floor((-pad - x0) / cell));
      view.c1 = Math.min(cols - 1, Math.ceil((width + pad - x0) / cell));
      view.r0 = Math.max(0, Math.floor((-pad - y0) / cell));
      view.r1 = Math.min(rows - 1, Math.ceil((height + pad - y0) / cell));

      for (let row = view.r0; row <= view.r1; row += 1) {
        for (let col = view.c0; col <= view.c1; col += 1) {
          const i = row * cols + col;
          const baseX = originX + col * cell - sweep + panX;
          const baseY = originY + row * cell - climb + panY;
          let x = baseX;
          let y = baseY;
          let pull = 0;

          if (near) {
            const dx = baseX - eased.x;
            const dy = baseY - eased.y;
            const distance = Math.hypot(dx, dy);
            if (distance < REACH) {
              pull = Math.pow(1 - distance / REACH, BEND) * presence;
              const force = (pull * PUSH) / (distance || 1);
              x += dx * force;
              y += dy * force;
            }
          }

          for (const pulse of pulses) {
            const age = (now - pulse.born) / 1000;
            const dx = baseX - pulse.x;
            const dy = baseY - pulse.y;
            const band = (Math.hypot(dx, dy) - age * PULSE_SPEED) / PULSE_BAND;
            const wave = Math.exp(-band * band) * Math.max(0, 1 - age / PULSE_LIFE);
            if (wave < 0.01) continue;
            const force = (wave * PULSE_PUSH) / (Math.hypot(dx, dy) || 1);
            x += dx * force;
            y += dy * force;
            pull = Math.max(pull, wave);
          }

          points[i * 2] = x;
          points[i * 2 + 1] = y;
          lift[i] = pull;
        }
      }
    };

    /** The given block of rows and then its columns, in a single path. */
    const trace = (c0: number, c1: number, r0: number, r1: number) => {
      ctx.beginPath();
      for (let row = r0; row <= r1; row += 1) {
        let i = (row * cols + c0) * 2;
        ctx.moveTo(points[i], points[i + 1]);
        for (let col = c0 + 1; col <= c1; col += 1) {
          i += 2;
          ctx.lineTo(points[i], points[i + 1]);
        }
      }
      for (let col = c0; col <= c1; col += 1) {
        let i = (r0 * cols + col) * 2;
        ctx.moveTo(points[i], points[i + 1]);
        for (let row = r0 + 1; row <= r1; row += 1) {
          i += cols * 2;
          ctx.lineTo(points[i], points[i + 1]);
        }
      }
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      // Filled cells sit under the lines. The hash is keyed to the cell's place
      // on the sheet, so the fills travel with it instead of being reassigned.
      ctx.beginPath();
      for (let row = view.r0; row < view.r1; row += 1) {
        for (let col = view.c0; col < view.c1; col += 1) {
          if (!filledCell(col, row)) continue;
          const a = (row * cols + col) * 2;
          const b = a + 2;
          const d = a + cols * 2 + 2;
          const e = a + cols * 2;
          ctx.moveTo(points[a], points[a + 1]);
          ctx.lineTo(points[b], points[b + 1]);
          ctx.lineTo(points[d], points[d + 1]);
          ctx.lineTo(points[e], points[e + 1]);
          ctx.closePath();
        }
      }
      ctx.fillStyle = `rgba(${RGB}, ${CELL_FILL})`;
      ctx.fill();

      ctx.lineWidth = 1;

      // Horizontal lines are stroked one by one so each can carry a slow,
      // plane-locked sheen. A perfectly uniform lattice translated by a whole
      // cell is the same image, so without this the scroll travel is literally
      // invisible; with it the brightness drifts with the sheet and every frame
      // of the climb is a little different. Rows outside the frame are skipped.
      for (let row = view.r0; row <= view.r1; row += 1) {
        let i = (row * cols + view.c0) * 2;
        ctx.beginPath();
        ctx.moveTo(points[i], points[i + 1]);
        for (let col = view.c0 + 1; col <= view.c1; col += 1) {
          i += 2;
          ctx.lineTo(points[i], points[i + 1]);
        }
        const tone = 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(row * 0.075 + 1.2));
        ctx.strokeStyle = `rgba(${RGB}, ${(LINE * tone).toFixed(4)})`;
        ctx.stroke();
      }

      ctx.beginPath();
      for (let col = view.c0; col <= view.c1; col += 1) {
        let i = (view.r0 * cols + col) * 2;
        ctx.moveTo(points[i], points[i + 1]);
        for (let row = view.r0 + 1; row <= view.r1; row += 1) {
          i += cols * 2;
          ctx.lineTo(points[i], points[i + 1]);
        }
      }
      ctx.strokeStyle = `rgba(${RGB}, ${LINE})`;
      ctx.stroke();

      if (presence > 0.02) {
        // Only the block under the circle needs to be in the path — the clip
        // would throw the rest away anyway, and building it was most of the
        // frame's cost.
        const span = REACH * 0.92 + cell;
        const hc0 = Math.max(view.c0, Math.floor((eased.x - span - sheetX) / cell));
        const hc1 = Math.min(view.c1, Math.ceil((eased.x + span - sheetX) / cell));
        const hr0 = Math.max(view.r0, Math.floor((eased.y - span - sheetY) / cell));
        const hr1 = Math.min(view.r1, Math.ceil((eased.y + span - sheetY) / cell));
        ctx.save();
        ctx.beginPath();
        ctx.arc(eased.x, eased.y, REACH * 0.92, 0, TAU);
        ctx.clip();
        ctx.strokeStyle = `rgba(${RGB}, ${HOT})`;
        trace(hc0, hc1, hr0, hr1);
        ctx.stroke();
        ctx.restore();
      }

      // Still intersections share one fill; pulled ones are drawn individually
      // because their size and opacity differ.
      ctx.beginPath();
      ctx.fillStyle = `rgba(${RGB}, ${DOT})`;
      for (let row = view.r0; row <= view.r1; row += 1) {
        for (let col = view.c0; col <= view.c1; col += 1) {
          const i = row * cols + col;
          if (lift[i] > 0.05) continue;
          ctx.rect(points[i * 2] - 1.1, points[i * 2 + 1] - 1.1, 2.2, 2.2);
        }
      }
      ctx.fill();

      for (let row = view.r0; row <= view.r1; row += 1) {
        for (let col = view.c0; col <= view.c1; col += 1) {
          const i = row * cols + col;
          const pull = lift[i];
          if (pull <= 0.05) continue;
          ctx.fillStyle = `rgba(${RGB}, ${(DOT + pull * 0.62).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(points[i * 2], points[i * 2 + 1], 1.1 + pull * 2.1, 0, TAU);
          ctx.fill();
        }
      }

      // Click burst: sparks leave the pointer, slow down and go out. They live in
      // screen space, so they are drawn after the lattice and never bend with it.
      if (particles.length > 0) {
        for (const spark of particles) {
          const t = (now - spark.born) / 1000 / spark.life;
          if (t >= 1) continue;
          const fade = (1 - t) * (1 - t) * spark.a;
          ctx.beginPath();
          ctx.arc(spark.x, spark.y, spark.r * (1 - t * 0.55), 0, TAU);
          ctx.fillStyle = `rgba(${SPARK}, ${fade.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    /** Advance the eased pointer. Returns true while the frame is still changing. */
    const step = (dt: number, now: number) => {
      const follow = 1 - Math.exp(-22 * dt);
      eased.x += (pointer.x - eased.x) * follow;
      eased.y += (pointer.y - eased.y) * follow;
      presence += (wanted - presence) * (1 - Math.exp(-7 * dt));

      // The sheet follows the scroll on its own ease, which is what turns the
      // stutter of discrete wheel events into continuous travel.
      scrolled += (scrollTarget - scrolled) * (1 - Math.exp(-TRAVEL_FOLLOW * dt));
      if (Math.abs(scrollTarget - scrolled) < 0.06) scrolled = scrollTarget;

      drift += (driftTarget - drift) * (1 - Math.exp(-TRAVEL_FOLLOW * dt));
      if (Math.abs(driftTarget - drift) < 0.06) drift = driftTarget;

      while (pulses.length > 0 && now - pulses[0].born > PULSE_LIFE * 1000) {
        pulses.shift();
      }

      // Sparks drift, drag to a stop and expire.
      const drag = Math.exp(-3.2 * dt);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const spark = particles[i];
        if ((now - spark.born) / 1000 >= spark.life) {
          particles.splice(i, 1);
          continue;
        }
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.vx *= drag;
        spark.vy *= drag;
      }

      return (
        particles.length > 0 ||
        pulses.length > 0 ||
        Math.abs(pointer.x - eased.x) > 0.1 ||
        Math.abs(pointer.y - eased.y) > 0.1 ||
        Math.abs(wanted - presence) > 0.004 ||
        Math.abs(scrollTarget - scrolled) > 0.06 ||
        Math.abs(driftTarget - drift) > 0.06
      );
    };

    const frame = (now: number) => {
      // Capped so a tab switch or a long frame cannot throw the bend.
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;

      const moving = step(dt, now);
      project(now);
      draw(now);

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
      width = window.innerWidth;
      height = window.innerHeight;
      cell = width < 700 ? CELL_COMPACT : CELL;

      // The whole canvas is re-uploaded to the compositor on every frame it
      // draws, so the backing store's pixel count is what a frame costs. At a 2×
      // store a 1440×900 window uploads 5.2M px per frame, and on a HiDPI laptop
      // that alone overran a 60fps budget — measured 56 of 178 frames late
      // against 8 with a 1× store. The lattice is an 8.5%-alpha hairline grid, so
      // a smaller store is not visibly softer, while the dropped frames were.
      // Small viewports keep the full 2×.
      const largest = Math.min(window.devicePixelRatio || 1, 2);
      const area = Math.max(width * height, 1);
      let dpr = 1;
      for (const candidate of [1, 1.5, 2]) {
        if (candidate <= largest && area * candidate * candidate <= 1.8e6) dpr = candidate;
      }

      // How far the sheet will ever have to climb and slide on this document.
      // Rows and columns are allocated to cover the frame at that depth, because
      // the lattice is not wrapped: wrapping a periodic grid makes the travel
      // invisible.
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - height,
        0,
      );
      const maxClimb = maxScroll * TRAVEL + cell;
      // Allocate for the widest case unconditionally: on `/` the horizontal leg
      // follows the camera, and the camera can be active before or after this
      // runs, so branching on it here would under-allocate half the time and the
      // sheet would run out at one edge of the pan.
      const maxDrift = Math.max(width * 1.5 * CAMERA_DRIFT, maxScroll * SIDE_SWEEP) + cell;

      // One extra intersection past each edge, so lines always bleed off.
      cols = Math.ceil((width + maxDrift * 2) / cell) + 3;
      rows = Math.ceil((height + maxClimb) / cell) + 4;
      originX = (width - (cols - 1) * cell) / 2;
      originY = -cell * 2;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      points = new Float32Array(cols * rows * 2);
      lift = new Float32Array(cols * rows);

      // A resize can change the document height, so the targets are re-read.
      scrollTarget = window.scrollY;
      scrolled = scrollTarget;
      syncDrift();
      drift = driftTarget;

      project(performance.now());
      draw(performance.now());
    };

    const onMove = (event: PointerEvent) => {
      if (reduced) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      // First contact: appear under the pointer instead of sweeping in.
      if (wanted === 0 && presence < 0.002) {
        eased.x = pointer.x;
        eased.y = pointer.y;
      }
      wanted = 1;
      wake();
    };

    // A press throws a small cone of sparks out of the pointer. Screen space, so
    // they carry no relationship to the lattice and simply go out.
    const onDown = (event: PointerEvent) => {
      onMove(event);
      if (reduced) return;
      const born = performance.now();
      for (let i = 0; i < BURST; i += 1) {
        const angle = Math.random() * TAU;
        const speed = 70 + Math.random() * BURST_SPEED;
        particles.push({
          x: event.clientX,
          y: event.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          born,
          life: BURST_LIFE * (0.65 + Math.random() * 0.7),
          r: 0.9 + Math.random() * 1.9,
          a: 0.3 + Math.random() * 0.5,
        });
      }
      if (particles.length > BURST_CAP) {
        particles.splice(0, particles.length - BURST_CAP);
      }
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

    const onPulse = (event: Event) => {
      if (reduced) return;
      const detail = (event as CustomEvent<{ x: number; y: number }>).detail;
      if (!detail) return;
      pulses.push({ x: detail.x, y: detail.y, born: performance.now() });
      wake();
    };

    // Scrolling is travel: the sheet climbs toward the new position and keeps
    // drawing until it arrives, then sleeps.
    const onScroll = () => {
      if (reduced) return;
      scrollTarget = window.scrollY;
      syncDrift();
      wake();
    };

    // The tour reports its pan; the field slides with it.
    const onCamera = () => {
      if (reduced) return;
      syncDrift();
      wake();
    };

    const onVisibility = () => {
      if (document.hidden) sleep();
      else wake();
    };

    const onMotion = () => {
      reduced = motion.matches;
      if (!reduced) return;
      sleep();
      pulses.length = 0;
      particles.length = 0;
      wanted = 0;
      presence = 0;
      project(performance.now());
      draw(performance.now());
    };

    scrollTarget = window.scrollY;
    scrolled = scrollTarget;
    syncDrift();
    drift = driftTarget;
    resize();

    window.addEventListener("resize", resize);
    // The document height changes per route, and the row count is sized from it.
    const bodyObserver = new ResizeObserver(() => resize());
    bodyObserver.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener(WORLD_CAMERA, onCamera);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("blur", release);
    window.addEventListener("grid:pulse", onPulse);
    document.documentElement.addEventListener("mouseleave", release);
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", onMotion);

    return () => {
      sleep();
      bodyObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener(WORLD_CAMERA, onCamera);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", release);
      window.removeEventListener("grid:pulse", onPulse);
      document.documentElement.removeEventListener("mouseleave", release);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className="grid-bg" aria-hidden="true" />;
}
