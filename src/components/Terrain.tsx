import { useEffect, useRef } from "react";
import * as THREE from "three";

const DEPTH = 240;
const WIDTH = 340;
const SEG_X = 72;
const SEG_Z = 84;
const TILES = 3;
const SPEED = 6.4;
const HEIGHT = 30;
const CAM_Z = 34;
const CAM_Y = 17;

const VERTEX = /* glsl */ `
  attribute vec2 aGrid;

  uniform float uWidth;
  uniform float uDepth;
  uniform float uHeight;
  uniform float uTime;

  varying float vH;
  varying float vDepth;
  varying float vX;

  const float TAU = 6.28318530718;

  float terrain(vec2 p, float time) {
    float t = -p.y / uDepth;
    float drift = time * 0.16;
    float h = sin(p.x * 0.042 + t * TAU * 2.0 - drift) * 0.7;
    h += sin(p.x * 0.019 - t * TAU * 3.0 + 1.6 + drift * 0.6) * 1.15;
    h += sin(p.x * 0.097 + t * TAU * 5.0 - 0.7) * 0.3;
    h += sin(p.x * 0.181 + t * TAU * 7.0 + 2.1) * 0.12;
    h += sin(p.x * 0.011 + t * TAU * 1.0 + drift * 0.4) * 0.35;
    h = h / 2.2;
    h = h * 0.5 + 0.5;
    return pow(clamp(h, 0.0, 1.0), 1.5);
  }

  void main() {
    float x = (aGrid.x - 0.5) * uWidth;
    float z = -aGrid.y * uDepth;
    float n = terrain(vec2(x, z), uTime);
    vec3 local = vec3(x, n * uHeight - uHeight * 0.72, z);
    vec4 view = modelViewMatrix * vec4(local, 1.0);
    vH = n;
    vX = aGrid.x;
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

  void main() {
    float farFade = smoothstep(uFogFar, uFogNear, vDepth);
    float nearFade = smoothstep(3.0, 24.0, vDepth);
    vec3 col = mix(uLow, uMid, smoothstep(0.0, 0.62, vH));
    col = mix(col, uHigh, smoothstep(0.64, 1.0, vH));
    float edge = smoothstep(0.0, 0.16, vX) * smoothstep(1.0, 0.84, vX);
    float glow = 0.4 + 0.68 * smoothstep(0.26, 1.0, vH);
    float alpha = farFade * nearFade * edge * (0.2 + 0.66 * vH);
    gl_FragColor = vec4(col * glow, alpha);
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

/**
 * Fixed, GPU-driven topographic wireframe. Three identical tiles are spaced one
 * depth-length apart and recycled behind the camera as they pass it, which keeps
 * the scroll continuous without ever resetting a row or popping a vertex.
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
      900,
    );

    camera.position.set(0, CAM_Y, CAM_Z);
    camera.lookAt(0, 1, -110);

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        uWidth: { value: WIDTH },
        uDepth: { value: DEPTH },
        uHeight: { value: HEIGHT },
        uTime: { value: 0 },
        uLow: { value: new THREE.Vector3(0.42, 0.12, 0.05) },
        uMid: { value: new THREE.Vector3(0.96, 0.36, 0.14) },
        uHigh: { value: new THREE.Vector3(1.0, 0.74, 0.46) },
        uFogNear: { value: 58 },
        uFogFar: { value: 310 },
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
    const clock = new THREE.Clock();

    const paint = () => {
      const sway = Math.sin(elapsed * 0.11) * 0.9;
      const lift = Math.cos(elapsed * 0.07) * 0.5;
      camera.position.x = pointer.x * 2.6 + sway;
      camera.position.y = CAM_Y + pointer.y * 1.4 + lift;
      camera.lookAt(pointer.x * 4.2 + sway * 0.6, 1 + pointer.y * 1.6, -110);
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

      for (let i = 0; i < tiles.length; i += 1) {
        anchors[i] += SPEED * dt;
        // Recycle a tile only once it has fully passed the camera.
        if (anchors[i] - DEPTH > CAM_Z + 10) {
          anchors[i] -= DEPTH * TILES;
        }
        tiles[i].position.z = anchors[i];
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

    if (reduceQuery.matches) {
      paint();
    } else {
      start();
    }

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, width < 760 ? 1.25 : 1.5);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      paint();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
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
    document.addEventListener("visibilitychange", onVisibility);
    reduceQuery.addEventListener("change", onMotionChange);

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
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
