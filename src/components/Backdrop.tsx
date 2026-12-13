import { useEffect, useRef } from "react";

type Node = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  tone: number;
};

type Ripple = { x: number; y: number; born: number };

const MINT = "140, 240, 176";
const BLUE = "23, 147, 209";
const VIOLET = "183, 166, 232";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Fixed, full-viewport reactive backdrop: angled grid, drifting node field with
 * pointer attraction and trails, click ripples, and a scroll-reactive scan band.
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

    const nodes: Node[] = [];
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

    const tones = [MINT, MINT, MINT, BLUE, VIOLET];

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
      gradient.addColorStop(0.5, `rgba(${MINT}, 0.045)`);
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
      gradient.addColorStop(0, `rgba(${MINT}, 0.08)`);
      gradient.addColorStop(1, `rgba(${MINT}, 0)`);
      auraCtx.fillStyle = gradient;
      auraCtx.fillRect(0, 0, 512, 512);
    }

    const spawnNodes = () => {
      nodes.length = 0;
      const count = width < 720 ? 26 : width < 1200 ? 46 : 60;
      for (let i = 0; i < count; i += 1) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        nodes.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
          r: 0.6 + Math.random() * 1.7,
          tone: Math.floor(Math.random() * tones.length),
        });
      }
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
      spawnNodes();
      pairs = [];
      pairAge = 0;
      if (reduce) drawStatic();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      drawGrid(0);
      for (const node of nodes) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(${tones[node.tone]}, 0.28)`;
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawGrid = (offset: number) => {
      const spacing = width < 720 ? 54 : 76;
      const cx = width / 2;
      const cy = height / 2;
      const angle = -0.3;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const reach = Math.hypot(width, height);
      const start = -reach;
      const drift = (offset * 0.22) % spacing;

      const minor = new Path2D();
      const major = new Path2D();
      for (let x = start; x < reach; x += spacing) {
        const px = x + drift;
        const target = Math.abs(Math.round(px / spacing)) % 5 === 0 ? major : minor;
        target.moveTo(px, -reach);
        target.lineTo(px, reach);
      }
      ctx.strokeStyle = `rgba(${MINT}, 0.032)`;
      ctx.lineWidth = 0.7;
      ctx.stroke(minor);
      ctx.strokeStyle = `rgba(${MINT}, 0.075)`;
      ctx.lineWidth = 1;
      ctx.stroke(major);

      const horizontal = new Path2D();
      for (let y = start; y < reach; y += spacing) {
        horizontal.moveTo(-reach, y + drift);
        horizontal.lineTo(reach, y + drift);
      }
      ctx.strokeStyle = `rgba(${BLUE}, 0.028)`;
      ctx.lineWidth = 0.7;
      ctx.stroke(horizontal);
      ctx.restore();

      // Scroll-reactive scan band, angled to match the grid.
      const bandY = (offset * 0.7) % (height + 400);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.globalAlpha = reduce ? 0.5 : 1;
      ctx.drawImage(bandSprite, -reach, bandY - 180, reach * 2, 360);
      ctx.globalAlpha = 1;
      ctx.restore();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (!visible) return;
      // The backdrop is atmospheric; 30 fps is indistinguishable from 60 here.
      if (now - lastDraw < 40) return;
      lastDraw = now;

      const t = now / 1000;

      scrollY += (scrollTarget - scrollY) * 0.08;
      scrollDepth = scrollTarget / Math.max(1, document.documentElement.scrollHeight - height);

      pointer.x += (pointer.tx - pointer.x) * 0.16;
      pointer.y += (pointer.ty - pointer.y) * 0.16;
      pointer.speed *= 0.92;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
      drawGrid(scrollY);

      // Pointer aura
      if (pointer.inside) {
        ctx.drawImage(auraSprite, pointer.x - 260, pointer.y - 260, 520, 520);
      }

      // Connections first, so nodes sit on top. Candidate pairs are rebuilt
      // periodically instead of testing every node against every other node.
      pairAge += 1;
      if (pairAge > 48 || pairs.length === 0) {
        pairAge = 0;
        pairs = [];
        for (let i = 0; i < nodes.length; i += 1) {
          for (let j = i + 1; j < nodes.length; j += 1) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            if (dx * dx + dy * dy < 160 * 160) pairs.push([nodes[i], nodes[j]]);
          }
        }
      }

      const links = tones.map(() => new Path2D());
      for (const [a, b] of pairs) {
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        if (dx * dx + dy * dy < 118 * 118) {
          links[a.tone].moveTo(a.x, a.y);
          links[a.tone].lineTo(b.x, b.y);
        }
      }
      ctx.lineWidth = 0.65;
      tones.forEach((tone, index) => {
        ctx.strokeStyle = `rgba(${tone}, 0.085)`;
        ctx.stroke(links[index]);
      });

      for (const node of nodes) {
        node.vx += (Math.random() - 0.5) * 0.012;
        node.vy += (Math.random() - 0.5) * 0.012;

        // Scroll parallax + slow flow
        node.x += node.vx + Math.sin(t * 0.35 + node.y * 0.006) * 0.06;
        node.y += node.vy + Math.cos(t * 0.3 + node.x * 0.005) * 0.06 - scrollDepth * 0.35;

        if (pointer.inside) {
          const dx = pointer.x - node.x;
          const dy = pointer.y - node.y;
          const d = Math.hypot(dx, dy);
          if (d < 190 && d > 0.01) {
            const force = (1 - d / 190) * 0.05;
            node.x += (dx / d) * force * 14;
            node.y += (dy / d) * force * 14;
          }
        }

        node.x = clamp(node.x, -20, width + 20);
        node.y = clamp(node.y, -20, height + 20);
        node.vx = clamp(node.vx, -0.5, 0.5);
        node.vy = clamp(node.vy, -0.5, 0.5);

        const size = node.r * 18;
        ctx.drawImage(
          glowSprites[node.tone],
          node.x - size / 2,
          node.y - size / 2,
          size,
          size,
        );

        ctx.fillStyle = `rgba(${tones[node.tone]}, 0.6)`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pointer trail
      if (pointer.inside && fine && !reduce) {
        trail.push({ x: pointer.x, y: pointer.y });
        if (trail.length > 18) trail.shift();
        for (let i = 1; i < trail.length; i += 1) {
          const alpha = (i / trail.length) * 0.16;
          ctx.strokeStyle = `rgba(${MINT}, ${alpha})`;
          ctx.lineWidth = (i / trail.length) * 1.6;
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();
        }
      } else if (trail.length) {
        trail.splice(0, trail.length);
      }

      // Click ripples
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const ripple = ripples[i];
        const age = (now - ripple.born) / 900;
        if (age >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        for (let ring = 0; ring < 3; ring += 1) {
          const local = age - ring * 0.12;
          if (local <= 0) continue;
          const radius = 14 + local * 190;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${MINT}, ${(1 - local) * 0.28})`;
          ctx.lineWidth = 1 - local * 0.7;
          ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(${MINT}, ${(1 - age) * 0.05})`;
        ctx.arc(ripple.x, ripple.y, 40 + age * 80, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.inside = true;
      pointer.speed = Math.min(30, pointer.speed + (event.movementX ** 2 + event.movementY ** 2) ** 0.5 * 0.1);
    };
    const onPointerLeave = () => {
      pointer.inside = false;
    };
    const onPointerDown = (event: PointerEvent) => {
      if (reduce) return;
      ripples.push({ x: event.clientX, y: event.clientY, born: performance.now() });
    };
    const onScroll = () => {
      scrollTarget = window.scrollY;
    };
    const onVisibility = () => {
      visible = document.visibilityState === "visible";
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
    document.addEventListener("visibilitychange", onVisibility);

    if (!reduce) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      <canvas ref={canvasRef} className="backdrop-canvas" />
      <div className="backdrop-veil" />
      <div className="backdrop-grid" />
    </div>
  );
}
