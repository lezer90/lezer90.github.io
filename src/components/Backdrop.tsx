import { useEffect, useRef } from "react";

type Node = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  tone: number;
  sign: number;
};

type Dust = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  tone: number;
  phase: number;
};

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  tone: number;
};

type Streak = {
  x: number;
  y: number;
  len: number;
  angle: number;
  speed: number;
  alpha: number;
  tone: number;
};

type Ripple = { x: number; y: number; born: number };

const MINT = "63, 224, 208";
const BLUE = "76, 201, 240";
const VIOLET = "110, 168, 255";
const GOLD = "255, 214, 140";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/**
 * Fixed, full-viewport reactive backdrop: angled grid, linked node field,
 * multi-layer dust, pointer-driven sparks and trails, click/route bursts,
 * scroll-streamed streaks, and a scroll-reactive scan band.
 */
export function Backdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let visible = true;
    let lastDraw = 0;
    let lastEmit = 0;
    let ambientAt = 0;

    const nodes: Node[] = [];
    const dust: Dust[] = [];
    const sparks: Spark[] = [];
    const streaks: Streak[] = [];
    const ripples: Ripple[] = [];
    const trail: { x: number; y: number }[] = [];
    let pairs: Array<[Node, Node]> = [];
    let pairAge = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      tx: -9999,
      ty: -9999,
      speed: 0,
      inside: false,
    };

    let scrollY = 0;
    let scrollTarget = 0;
    let scrollDepth = 0;

    const tones = [MINT, MINT, MINT, BLUE, VIOLET, GOLD];

    // Pre-rendered glow sprites keep the per-frame cost low.
    const glowSprites = tones.map((tone) => {
      const sprite = document.createElement("canvas");
      sprite.width = 64;
      sprite.height = 64;
      const spriteCtx = sprite.getContext("2d");
      if (spriteCtx) {
        const gradient = spriteCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
        gradient.addColorStop(0, `rgba(${tone}, 0.34)`);
        gradient.addColorStop(0.45, `rgba(${tone}, 0.12)`);
        gradient.addColorStop(1, `rgba(${tone}, 0)`);
        spriteCtx.fillStyle = gradient;
        spriteCtx.fillRect(0, 0, 64, 64);
      }
      return sprite;
    });

    const bandSprite = document.createElement("canvas");
    bandSprite.width = 8;
    bandSprite.height = 360;
    const bandCtx = bandSprite.getContext("2d");
    if (bandCtx) {
      const gradient = bandCtx.createLinearGradient(0, 0, 0, 360);
      gradient.addColorStop(0, `rgba(${MINT}, 0)`);
      gradient.addColorStop(0.5, `rgba(${MINT}, 0.05)`);
      gradient.addColorStop(1, `rgba(${MINT}, 0)`);
      bandCtx.fillStyle = gradient;
      bandCtx.fillRect(0, 0, 8, 360);
    }

    const auraSprite = document.createElement("canvas");
    auraSprite.width = 512;
    auraSprite.height = 512;
    const auraCtx = auraSprite.getContext("2d");
    if (auraCtx) {
      const gradient = auraCtx.createRadialGradient(256, 256, 0, 256, 256, 256);
      gradient.addColorStop(0, `rgba(${MINT}, 0.1)`);
      gradient.addColorStop(0.45, `rgba(${BLUE}, 0.03)`);
      gradient.addColorStop(1, `rgba(${MINT}, 0)`);
      auraCtx.fillStyle = gradient;
      auraCtx.fillRect(0, 0, 512, 512);
    }

    const spawnWorld = () => {
      nodes.length = 0;
      dust.length = 0;
      sparks.length = 0;
      streaks.length = 0;

      const nodeCount = width < 720 ? 22 : width < 1200 ? 34 : 44;
      const dustCount = width < 720 ? 72 : width < 1200 ? 110 : 150;

      for (let i = 0; i < nodeCount; i += 1) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: rand(-0.16, 0.16),
          vy: rand(-0.16, 0.16),
          r: rand(0.6, 2.2),
          tone: Math.floor(Math.random() * 4),
          sign: Math.random() < 0.35 ? -1 : 1,
        });
      }

      for (let i = 0; i < dustCount; i += 1) {
        dust.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: rand(-0.22, 0.22),
          vy: rand(-0.22, 0.22),
          r: rand(0.35, 1.25),
          tone: Math.floor(Math.random() * tones.length),
          phase: Math.random() * Math.PI * 2,
        });
      }

      for (let i = 0; i < 5; i += 1) {
        streaks.push({
          x: Math.random() * width,
          y: Math.random() * height,
          len: rand(110, 280),
          angle: -0.3 + rand(-0.08, 0.08),
          speed: rand(1.4, 4.2),
          alpha: rand(0.04, 0.11),
          tone: Math.random() < 0.5 ? 0 : 1,
        });
      }
    };

    const spawnBurst = (x: number, y: number, count = 24) => {
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = rand(1.2, 9);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: rand(480, 1150),
          max: 1150,
          tone: Math.floor(Math.random() * tones.length),
        });
      }
      if (sparks.length > 180) sparks.splice(0, sparks.length - 180);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      spawnWorld();
      pairs = [];
      pairAge = 0;
      if (reduce) drawStatic();
    };

    const drawDust = (t: number) => {
      for (let tone = 0; tone < tones.length; tone += 1) {
        const path = new Path2D();
        for (const mote of dust) {
          if (mote.tone !== tone) continue;
          path.moveTo(mote.x + mote.r, mote.y);
          path.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
        }
        ctx.fillStyle = `rgba(${tones[tone]}, 0.24)`;
        ctx.fill(path);
      }

      // Sparkle layer: a few dust motes pulse brighter.
      for (let i = 0; i < dust.length; i += 11) {
        const mote = dust[i];
        const pulse = 0.35 + Math.sin(t * 1.6 + mote.phase) * 0.25;
        ctx.fillStyle = `rgba(${tones[mote.tone]}, ${Math.max(0.08, pulse)})`;
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, mote.r * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      drawGrid(0);
      drawDust(0);
      for (const node of nodes) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(${tones[node.tone]}, 0.3)`;
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawGrid = (offset: number) => {
      const spacing = width < 720 ? 46 : 68;
      const cx = width / 2;
      const cy = height / 2;
      const angle = -0.3;
      const reach = Math.hypot(width, height) / 2 + spacing * 3;

      // Pointer-driven pan gives the grid a parallax lean. Rounded to whole
      // pixels so 1px grid lines don't shimmer as the pointer moves.
      const panX = pointer.inside ? Math.round((pointer.x - cx) * 0.012) : 0;
      const panY = pointer.inside ? Math.round((pointer.y - cy) * 0.012) : 0;

      ctx.save();
      ctx.translate(cx + panX, cy + panY);
      ctx.rotate(angle);

      // Pointer position in the rotated grid space.
      let localX = -1e9;
      let localY = -1e9;
      if (pointer.inside) {
        const dx = pointer.x - cx;
        const dy = pointer.y - cy;
        const c = Math.cos(-angle);
        const s = Math.sin(-angle);
        localX = dx * c - dy * s;
        localY = dx * s + dy * c;
      }

      const morphR = 240;
      const morph = (gx: number, gy: number): [number, number] => {
        let x = gx;
        let y = gy;
        if (localX > -1e8) {
          const dx = x - localX;
          const dy = y - localY;
          const d = Math.hypot(dx, dy);
          if (d < morphR && d > 0.01) {
            const f = Math.pow((morphR - d) / morphR, 1.6) * 28;
            x += (dx / d) * f;
            y += (dy / d) * f;
          }
        }
        return [x, y];
      };

      const drift = (offset * 0.16) % spacing;
      const start = -reach;
      const end = reach;

      // Sparse accent cells, warped by the same morph.
      ctx.fillStyle = `rgba(${MINT}, 0.035)`;
      let rowIndex = 0;
      for (let gy = start + drift; gy <= end; gy += spacing, rowIndex += 1) {
        let colIndex = 0;
        for (let gx = start + drift; gx <= end; gx += spacing, colIndex += 1) {
          let h = (colIndex * 374761393 + rowIndex * 668265263) ^ (offset | 0);
          h = Math.imul(h ^ (h >>> 13), 1274126177);
          const r = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
          if (r > 0.045) continue;
          const [x1, y1] = morph(gx, gy);
          const [x2, y2] = morph(gx + spacing, gy);
          const [x3, y3] = morph(gx + spacing, gy + spacing);
          const [x4, y4] = morph(gx, gy + spacing);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.lineTo(x4, y4);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Vertical lines.
      const minor = new Path2D();
      const major = new Path2D();
      let ci = 0;
      for (let gx = start + drift; gx <= end; gx += spacing, ci += 1) {
        const target = ci % 5 === 0 ? major : minor;
        let first = true;
        for (let gy = start; gy <= end; gy += spacing) {
          const [x, y] = morph(gx, gy);
          if (first) {
            target.moveTo(x, y);
            first = false;
          } else {
            target.lineTo(x, y);
          }
        }
      }
      ctx.strokeStyle = `rgba(${MINT}, 0.026)`;
      ctx.lineWidth = 0.7;
      ctx.stroke(minor);
      ctx.strokeStyle = `rgba(${MINT}, 0.068)`;
      ctx.lineWidth = 1;
      ctx.stroke(major);

      // Horizontal lines.
      const horiz = new Path2D();
      for (let gy = start + drift; gy <= end; gy += spacing) {
        let first = true;
        for (let gx = start; gx <= end; gx += spacing) {
          const [x, y] = morph(gx, gy);
          if (first) {
            horiz.moveTo(x, y);
            first = false;
          } else {
            horiz.lineTo(x, y);
          }
        }
      }
      ctx.strokeStyle = `rgba(${BLUE}, 0.024)`;
      ctx.lineWidth = 0.7;
      ctx.stroke(horiz);
      ctx.restore();

      // Scroll-reactive scan band, angled to match the grid. A triangle sweep
      // (instead of modulo) keeps the band continuous — it slides up and down
      // rather than teleporting from the bottom edge to the top, which read as
      // a flicker. It also fades out near both ends so there is no hard cut.
      const span = height + 420;
      const phase = (offset * 0.35) / span;
      const tri = 1 - Math.abs((phase % 2) - 1);
      const bandY = tri * span - 200;
      const fade = Math.sin(tri * Math.PI);
      if (fade > 0.01) {
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.drawImage(bandSprite, -reach, bandY - 180, reach * 2, 360);
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!visible) return;
      // Atmospheric layers: 30 fps reads as 60 behind content.
      if (now - lastDraw < 32) return;
      lastDraw = now;

      const t = now / 1000;

      scrollY += (scrollTarget - scrollY) * 0.08;
      if (Math.abs(scrollTarget - scrollY) < 0.25) scrollY = scrollTarget;
      scrollDepth = clamp(
        scrollTarget / Math.max(1, document.documentElement.scrollHeight - height),
        0,
        1,
      );
      const scrollVelocity = scrollTarget - scrollY;

      pointer.x += (pointer.tx - pointer.x) * 0.16;
      pointer.y += (pointer.ty - pointer.y) * 0.16;
      if (Math.abs(pointer.tx - pointer.x) < 0.25) pointer.x = pointer.tx;
      if (Math.abs(pointer.ty - pointer.y) < 0.25) pointer.y = pointer.ty;
      pointer.speed *= 0.9;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
      drawGrid(scrollY);

      if (pointer.inside) {
        // Snap to whole pixels: a fractional sprite origin resamples every
        // frame and makes the aura crawl.
        ctx.drawImage(
          auraSprite,
          Math.round(pointer.x) - 260,
          Math.round(pointer.y) - 260,
          520,
          520,
        );
      }

      // Pointer interactions on dust: repelled, with a soft wake.
      for (const mote of dust) {
        mote.phase += 0.004;
        mote.x += mote.vx + Math.sin(t * 0.35 + mote.phase) * 0.09;
        mote.y += mote.vy + Math.cos(t * 0.31 + mote.phase) * 0.07;

        if (pointer.inside) {
          const dx = mote.x - pointer.x;
          const dy = mote.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 150 && d > 0.01) {
            const force = (1 - d / 150) * 0.7;
            mote.x += (dx / d) * force * 2.2;
            mote.y += (dy / d) * force * 2.2;
          }
        }

        if (mote.x < -8) mote.x = width + 8;
        if (mote.x > width + 8) mote.x = -8;
        if (mote.y < -8) mote.y = height + 8;
        if (mote.y > height + 8) mote.y = -8;
      }

      drawDust(t);

      // Scroll streams: sparks shed from the viewport edge as it moves.
      if (Math.abs(scrollVelocity) > 1.4 && sparks.length < 130) {
        for (let i = 0; i < 2; i += 1) {
          const fromTop = scrollVelocity > 0;
          sparks.push({
            x: Math.random() * width,
            y: fromTop ? -6 : height + 6,
            vx: rand(-0.5, 0.5),
            vy: (fromTop ? 1 : -1) * rand(1.2, 3.4),
            life: rand(380, 760),
            max: 760,
            tone: Math.floor(Math.random() * 2),
          });
        }
      }

      // Ambient sparks keep the field alive without input.
      if (!reduce && now - ambientAt > 620) {
        ambientAt = now;
        const edge = Math.random() < 0.5;
        sparks.push({
          x: edge ? -4 : width + 4,
          y: Math.random() * height,
          vx: edge ? rand(1.5, 3.5) : rand(-3.5, -1.5),
          vy: rand(-0.8, 0.8),
          life: rand(700, 1400),
          max: 1400,
          tone: Math.floor(Math.random() * tones.length),
        });
      }

      // Linked node field.
      pairAge += 1;
      if (pairAge > 42 || pairs.length === 0) {
        pairAge = 0;
        pairs = [];
        for (let i = 0; i < nodes.length; i += 1) {
          for (let j = i + 1; j < nodes.length; j += 1) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            if (dx * dx + dy * dy < 170 * 170) pairs.push([nodes[i], nodes[j]]);
          }
        }
      }

      const links = tones.slice(0, 4).map(() => new Path2D());
      for (const [a, b] of pairs) {
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        if (dx * dx + dy * dy < 126 * 126) {
          links[a.tone].moveTo(a.x, a.y);
          links[a.tone].lineTo(b.x, b.y);
        }
      }
      ctx.lineWidth = 0.65;
      tones.slice(0, 4).forEach((tone, index) => {
        ctx.strokeStyle = `rgba(${tone}, 0.09)`;
        ctx.stroke(links[index]);
      });

      for (const node of nodes) {
        node.vx += rand(-0.006, 0.006);
        node.vy += rand(-0.006, 0.006);

        node.x += node.vx + Math.sin(t * 0.35 + node.y * 0.006) * 0.07;
        node.y +=
          node.vy +
          Math.cos(t * 0.3 + node.x * 0.005) * 0.07 -
          scrollDepth * 0.35;

        if (pointer.inside) {
          const dx = pointer.x - node.x;
          const dy = pointer.y - node.y;
          const d = Math.hypot(dx, dy);
          if (d < 210 && d > 0.01) {
            const force = (1 - d / 210) * 0.055 * node.sign;
            node.x += (dx / d) * force * 16;
            node.y += (dy / d) * force * 16;
          }
        }

        node.x = clamp(node.x, -20, width + 20);
        node.y = clamp(node.y, -20, height + 20);
        node.vx = clamp(node.vx, -0.5, 0.5);
        node.vy = clamp(node.vy, -0.5, 0.5);

        const size = node.r * 20;
        ctx.drawImage(
          glowSprites[node.tone],
          node.x - size / 2,
          node.y - size / 2,
          size,
          size,
        );

        ctx.fillStyle = `rgba(${tones[node.tone]}, 0.68)`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Diagonal light streaks.
      for (const streak of streaks) {
        streak.x += Math.cos(streak.angle) * streak.speed;
        streak.y += Math.sin(streak.angle) * streak.speed;
        if (
          streak.x > width + streak.len ||
          streak.y > height + streak.len ||
          streak.x < -streak.len ||
          streak.y < -streak.len
        ) {
          streak.x = rand(-width * 0.2, width);
          streak.y = rand(-height * 0.2, height * 0.7);
        }
        ctx.strokeStyle = `rgba(${tones[streak.tone]}, ${streak.alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(streak.x, streak.y);
        ctx.lineTo(
          streak.x - Math.cos(streak.angle) * streak.len,
          streak.y - Math.sin(streak.angle) * streak.len,
        );
        ctx.stroke();
      }

      // Sparks + bursts.
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        spark.life -= 32;
        if (spark.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        spark.vx *= 0.985;
        spark.vy = spark.vy * 0.985 + 0.012;
        spark.x += spark.vx;
        spark.y += spark.vy;
        const alpha = (spark.life / spark.max) * 0.65;
        ctx.strokeStyle = `rgba(${tones[spark.tone]}, ${alpha})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(spark.x, spark.y);
        ctx.lineTo(spark.x - spark.vx * 2.6, spark.y - spark.vy * 2.6);
        ctx.stroke();
      }

      // Pointer trail.
      if (pointer.inside && fine && !reduce) {
        trail.push({ x: pointer.x, y: pointer.y });
        if (trail.length > 22) trail.shift();
        for (let i = 1; i < trail.length; i += 1) {
          const alpha = (i / trail.length) * 0.2;
          ctx.strokeStyle = `rgba(${MINT}, ${alpha})`;
          ctx.lineWidth = (i / trail.length) * 1.8;
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();
        }
      } else if (trail.length) {
        trail.splice(0, trail.length);
      }

      // Click / route ripples.
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const ripple = ripples[i];
        const age = (now - ripple.born) / 950;
        if (age >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        for (let ring = 0; ring < 3; ring += 1) {
          const local = age - ring * 0.11;
          if (local <= 0) continue;
          const radius = 14 + local * 210;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${MINT}, ${(1 - local) * 0.3})`;
          ctx.lineWidth = 1 - local * 0.7;
          ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(${MINT}, ${(1 - age) * 0.06})`;
        ctx.arc(ripple.x, ripple.y, 40 + age * 90, 0, Math.PI * 2);
        ctx.fill();
      }

      // Telemetry for the HUD.
      if (now - lastEmit > 220) {
        lastEmit = now;
        window.dispatchEvent(
          new CustomEvent("site:telemetry", {
            detail: {
              particles: dust.length + nodes.length + sparks.length,
              velocity: Math.round(pointer.speed * 60),
            },
          }),
        );
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.inside = true;
      pointer.speed = Math.min(
        42,
        pointer.speed +
          Math.hypot(event.movementX || 0, event.movementY || 0) * 0.12,
      );
    };
    const onPointerLeave = () => {
      pointer.inside = false;
    };
    const onPointerDown = (event: PointerEvent) => {
      if (reduce) return;
      ripples.push({ x: event.clientX, y: event.clientY, born: performance.now() });
      spawnBurst(event.clientX, event.clientY, 22);
    };
    const onScroll = () => {
      scrollTarget = window.scrollY;
    };
    const onVisibility = () => {
      visible = document.visibilityState === "visible";
    };
    const onBurst = (event: Event) => {
      if (reduce) return;
      const detail = (event as CustomEvent<{ x?: number; y?: number; count?: number }>)
        .detail;
      spawnBurst(detail?.x ?? width / 2, detail?.y ?? height / 2, detail?.count ?? 46);
    };

    resize();
    scrollTarget = window.scrollY;
    scrollY = scrollTarget;
    if (reduce) drawStatic();

    if (fine) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("site:burst", onBurst);
    document.addEventListener("visibilitychange", onVisibility);

    if (!reduce) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      window.removeEventListener("site:burst", onBurst);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      <canvas ref={canvasRef} className="backdrop-canvas" />
      <div className="backdrop-veil" />
      <div className="backdrop-grid" />
      <div className="backdrop-glow backdrop-glow-a" />
      <div className="backdrop-glow backdrop-glow-b" />
    </div>
  );
}
