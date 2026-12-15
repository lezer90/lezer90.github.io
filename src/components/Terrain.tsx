import { useEffect, useRef } from "react";
import * as THREE from "three";

const DEPTH = 260;
const WIDTH = 380;
const SEG_X = 76;
const SEG_Z = 88;
const TILES = 3;
const SPEED = 15;
const HEIGHT = 32;
const CAM_Z = 36;
const CAM_Y = 18;
const RIPPLE_LIFE = 3.2;
const MAX_RIPPLES = 4;

const VERTEX = /* glsl */ `
  attribute vec2 aGrid;

  uniform float uWidth;
  uniform float uDepth;
  uniform float uHeight;
  uniform float uTime;
  uniform float uScroll;
  uniform vec4 uRipple[${MAX_RIPPLES}];

  varying float vH;
  varying float vDepth;
  varying float vX;
  varying float vRip;

  const float TAU = 6.28318530718;

  float terrain(vec2 p, float time) {
    float t = -p.y / uDepth;
    float drift = time * 0.18;
    float h = sin(p.x * 0.04 + t * TAU * 2.0 - drift) * 0.7;
    h += sin(p.x * 0.018 - t * TAU * 3.0 + 1.6 + drift * 0.6) * 1.15;
    h += sin(p.x * 0.092 + t * TAU * 5.0 - 0.7) * 0.3;
    h += sin(p.x * 0.174 + t * TAU * 7.0 + 2.1) * 0.12;
    h += sin(p.x * 0.01 + t * TAU * 1.0 + drift * 0.4) * 0.35;
    h = h / 2.2;
    h = h * 0.5 + 0.5;
    return pow(clamp(h, 0.0, 1.0), 1.5);
  }

  void main() {
    float x = (aGrid.x - 0.5) * uWidth;
    float z = -aGrid.y * uDepth;
    float n = terrain(vec2(x, z), uTime);
    vec3 local = vec3(x, n * uHeight - uHeight * 0.72, z);

    vec4 world = modelMatrix * vec4(local, 1.0);

    // A gentle travelling swell driven by page scroll, so the sheet answers
    // the wheel instead of only drifting on its own.
    world.y += sin(world.x * 0.03 + uScroll * 0.12) * abs(uScroll) * 0.018;

    // Click ripples: an expanding ring that lifts and lights the sheet.
    float rip = 0.0;
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      float amp = uRipple[i].w;
      if (amp > 0.0001) {
        float age = uTime - uRipple[i].z;
        if (age > 0.0 && age < ${RIPPLE_LIFE.toFixed(1)}) {
          vec2 toP = world.xz - uRipple[i].xy;
          float dist = length(toP);
          float radius = age * 48.0;
          float ring = exp(-pow((dist - radius) * 0.13, 2.0));
          float decay = 1.0 - age / ${RIPPLE_LIFE.toFixed(1)};
          rip += ring * decay * amp;
          world.y += sin((dist - radius) * 0.45) * ring * decay * amp * 3.4;
        }
      }
    }

    vH = n;
    vX = aGrid.x;
    vRip = rip;

    vec4 view = viewMatrix * world;
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uLow;
  uniform vec3 uMid;
  uniform vec3 uHigh;
  uniform float uFogNear;
  uniform float uFogFar;

  varying float vH;
  varying float vDepth;
  varying float vX;
  varying float vRip;

  void main() {
    float farFade = smoothstep(uFogFar, uFogNear, vDepth);
    float nearFade = smoothstep(3.0, 26.0, vDepth);
    vec3 col = mix(uLow, uMid, smoothstep(0.0, 0.62, vH));
    col = mix(col, uHigh, smoothstep(0.64, 1.0, vH));
    float edge = smoothstep(0.0, 0.14, vX) * smoothstep(1.0, 0.86, vX);
    float glow = 0.5 + 0.7 * smoothstep(0.26, 1.0, vH);
    col += uHigh * vRip * 1.5;
    float alpha = farFade * nearFade * edge * (0.3 + 0.68 * vH);
    alpha += vRip * 0.55;
    gl_FragColor = vec4(col * glow, clamp(alpha, 0.0, 1.0));
  }
`;

function buildGrid() {
  const points = SEG_X * (SEG_Z + 1) * 2 + SEG_Z * (SEG_X + 1) * 2;
  const positions = new Float32Array(points * 3);
  const grid = new Float32Array(points * 2);
  let o = 0;

  const push = (i: number, j: number) => {
    grid[o * 2] = i / SEG_X;
    grid[o * 2 + 1] = j / SEG_Z;
    o += 1;
  };

  for (let j = 0; j <= SEG_Z; j += 1) {
    for (let i = 0; i < SEG_X; i += 1) {
      push(i, j);
      push(i + 1, j);
    }
  }

  for (let i = 0; i <= SEG_X; i += 1) {
    for (let j = 0; j < SEG_Z; j += 1) {
      push(i, j);
      push(i, j + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aGrid", new THREE.BufferAttribute(grid, 2));
  return geometry;
}

type Ripple = { x: number; z: number; birth: number; amp: number };

/**
 * Fixed, GPU-driven topographic wireframe. Three identical tiles are spaced one
 * depth-length apart and recycled behind the camera as they pass it, which keeps
 * the scroll continuous without ever resetting a row or popping a vertex. The
 * sheet accelerates with page scroll and answers clicks with an expanding ripple.
 */
export function Terrain() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      58,
      host.clientWidth / Math.max(host.clientHeight, 1),
      0.1,
      1000,
    );

    camera.position.set(0, CAM_Y, CAM_Z);
    camera.lookAt(0, 1, -120);

    const rippleVectors = Array.from(
      { length: MAX_RIPPLES },
      () => new THREE.Vector4(0, 0, 0, 0),
    );

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        uWidth: { value: WIDTH },
        uDepth: { value: DEPTH },
        uHeight: { value: HEIGHT },
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uRipple: { value: rippleVectors },
        uLow: { value: new THREE.Vector3(0.07, 0.3, 0.52) },
        uMid: { value: new THREE.Vector3(0.2, 0.72, 0.9) },
        uHigh: { value: new THREE.Vector3(0.58, 1.0, 0.98) },
        uFogNear: { value: 62 },
        uFogFar: { value: 330 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const geometry = buildGrid();
    const tiles: THREE.LineSegments[] = [];
    const anchors: number[] = [];

    for (let i = 0; i < TILES; i += 1) {
      const tile = new THREE.LineSegments(geometry, material);
      tile.frustumCulled = false;
      tile.position.z = CAM_Z + 8 - DEPTH * i;
      scene.add(tile);
      tiles.push(tile);
      anchors.push(CAM_Z + 8 - DEPTH * i);
    }

    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "terrain-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let running = false;
    let raf = 0;
    let elapsed = 0;
    let scrollPush = 0;
    let scrollTravel = 0;
    let scrollTotal = 0;
    let panX = 0;
    let roll = 0;
    let pitch = 0;
    let lastScrollY = window.scrollY;
    let held = false;
    const ripples: Ripple[] = [];
    const clock = new THREE.Clock();
    const raycaster = new THREE.Raycaster();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    const ndc = new THREE.Vector2();

    const paint = () => {
      const sway = Math.sin(elapsed * 0.11) * 0.9;
      const lift = Math.cos(elapsed * 0.07) * 0.5;
      camera.position.x = pointer.x * 2.8 + sway + panX * 7;
      camera.position.y = CAM_Y + pointer.y * 1.5 + lift;
      camera.lookAt(pointer.x * 4.4 + sway * 0.6 + panX * 2.5, 1 + pointer.y * 1.8, -120);
      // A little roll and pitch so the sheet leans into the diagonal pan.
      camera.rotateX(pitch);
      camera.rotateZ(roll);
      renderer.render(scene, camera);
    };

    const step = () => {
      if (!running) return;
      raf = requestAnimationFrame(step);

      const dt = Math.min(clock.getDelta(), 0.05);
      const damp = 1 - Math.exp(-3.2 * dt);
      pointer.x += (pointer.tx - pointer.x) * damp;
      pointer.y += (pointer.ty - pointer.y) * damp;
      elapsed += dt;

      material.uniforms.uTime.value = elapsed;
      material.uniforms.uScroll.value = scrollTotal;

      const boost = Math.max(0, Math.min(scrollPush, 160));
      // Scroll distance is consumed directly, so the sheet visibly travels with
      // the wheel instead of only drifting on its own.
      const travel = scrollTravel;
      scrollTravel = 0;
      for (let i = 0; i < tiles.length; i += 1) {
        anchors[i] += (SPEED + boost) * dt + travel;
        while (anchors[i] - DEPTH > CAM_Z + 12) {
          anchors[i] -= DEPTH * TILES;
        }
        while (anchors[i] < CAM_Z + 12 - DEPTH * TILES) {
          anchors[i] += DEPTH * TILES;
        }
        tiles[i].position.z = anchors[i];
      }
      scrollPush *= Math.exp(-4.5 * dt);

      // The sheet leans into the scroll the way a dense grid does: roll and a
      // little pitch, both driven by wheel velocity.
      const targetRoll = Math.max(-0.11, Math.min(0.11, scrollPush * 0.0034));
      const targetPitch = Math.max(-0.055, Math.min(0.055, scrollPush * 0.0017));
      roll += (targetRoll - roll) * (1 - Math.exp(-7 * dt));
      pitch += (targetPitch - pitch) * (1 - Math.exp(-7 * dt));

      // Advance ripple uniforms.
      for (let i = 0; i < MAX_RIPPLES; i += 1) {
        const r = ripples[i];
        const vec = rippleVectors[i];
        if (r) {
          const age = elapsed - r.birth;
          if (age > RIPPLE_LIFE) {
            vec.set(0, 0, 0, 0);
          } else {
            vec.set(r.x, r.z, r.birth, r.amp);
          }
        } else {
          vec.set(0, 0, 0, 0);
        }
      }
      while (ripples.length && elapsed - ripples[0].birth > RIPPLE_LIFE) {
        ripples.shift();
      }

      paint();
    };

    const start = () => {
      if (running) return;
      running = true;
      clock.getDelta();
      if (!reduceQuery.matches) raf = requestAnimationFrame(step);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, width < 760 ? 1.25 : 1.6);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (!running) paint();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollY;
      lastScrollY = y;
      // While the tour is pinned the page is clamped back every frame; those
      // echo deltas must not drive the sheet.
      if (held) return;
      // Rebuild the uniform from the absolute position; the shader only needs a
      // slowly evolving value, not a true velocity.
      scrollPush += delta * 0.9;
      // Direct, non-decaying travel: every wheel notch pushes the grid.
      scrollTravel += delta;
      scrollTotal += delta * 0.01;
    };

    // The world canvas pins the tour at its terminal until the command runs.
    const onWorldHold = (event: Event) => {
      held = (event as CustomEvent<boolean>).detail;
    };

    // The world canvas reports its horizontal pan so the grid travels with it.
    const onWorldPan = (event: Event) => {
      panX = (event as CustomEvent<number>).detail;
    };

    const spawnRipple = (clientX: number, clientY: number) => {
      ndc.set(
        (clientX / window.innerWidth) * 2 - 1,
        -(clientY / window.innerHeight) * 2 + 1,
      );
      raycaster.setFromCamera(ndc, camera);
      if (!raycaster.ray.intersectPlane(groundPlane, hit)) return;
      if (Math.abs(hit.x) > WIDTH * 0.52) return;
      if (hit.z > CAM_Z + 6 || hit.z < -DEPTH * TILES) return;
      ripples.push({ x: hit.x, z: hit.z, birth: elapsed, amp: 1 });
      if (ripples.length > MAX_RIPPLES) ripples.shift();
      if (!running && !reduceQuery.matches) start();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (reduceQuery.matches) return;
      // Let the ring fire for taps and clicks anywhere on the sheet.
      spawnRipple(event.clientX, event.clientY);
    };

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else if (!reduceQuery.matches) {
        start();
      }
    };

    const onMotionChange = () => {
      if (reduceQuery.matches) {
        stop();
        paint();
      } else {
        start();
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("world:pan", onWorldPan);
    window.addEventListener("world:hold", onWorldHold);
    document.addEventListener("visibilitychange", onVisibility);
    reduceQuery.addEventListener("change", onMotionChange);

    if (reduceQuery.matches) {
      paint();
    } else {
      start();
    }

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("world:pan", onWorldPan);
      window.removeEventListener("world:hold", onWorldHold);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceQuery.removeEventListener("change", onMotionChange);
      scene.clear();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="terrain-wrap" aria-hidden="true">
      <div ref={hostRef} className="absolute inset-0" />
    </div>
  );
}
