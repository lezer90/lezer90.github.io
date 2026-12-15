import { useEffect, useRef } from "react";
import * as THREE from "three";

const DEPTH = 170;
const WIDTH = 250;
const SEG_X = 120;
const SEG_Z = 84;
const TILES = 3;
const SPEED = 5.2;
const HEIGHT = 26;
const CAM_Z = 30;

const VERTEX = /* glsl */ `
  attribute vec2 aGrid;

  uniform float uWidth;
  uniform float uDepth;
  uniform float uHeight;

  varying float vH;
  varying float vDepth;

  const float TAU = 6.28318530718;

  float terrain(vec2 p) {
    float t = -p.y / uDepth;
    float h = sin(p.x * 0.062 + t * TAU * 2.0) * 0.62;
    h += sin(p.x * 0.031 - t * TAU * 3.0 + 1.6) * 1.05;
    h += sin(p.x * 0.145 + t * TAU * 5.0 - 0.7) * 0.28;
    h += sin(p.x * 0.270 - t * TAU * 7.0 + 2.1) * 0.11;
    h = h / 2.06;
    h = h * 0.5 + 0.5;
    return pow(clamp(h, 0.0, 1.0), 1.45);
  }

  void main() {
    float x = (aGrid.x - 0.5) * uWidth;
    float z = -aGrid.y * uDepth;
    float n = terrain(vec2(x, z));
    vec3 local = vec3(x, n * uHeight - uHeight * 0.75, z);
    vec4 view = modelViewMatrix * vec4(local, 1.0);
    vH = n;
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

  void main() {
    float farFade = smoothstep(uFogFar, uFogNear, vDepth);
    float nearFade = smoothstep(1.5, 14.0, vDepth);
    vec3 col = mix(uLow, uMid, smoothstep(0.0, 0.6, vH));
    col = mix(col, uHigh, smoothstep(0.62, 1.0, vH));
    float glow = 0.5 + 0.72 * smoothstep(0.22, 1.0, vH);
    float alpha = farFade * nearFade * (0.38 + 0.6 * vH);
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

  // Rows: horizontal contour runs across X.
  for (let j = 0; j <= SEG_Z; j += 1) {
    for (let i = 0; i < SEG_X; i += 1) {
      push(i, j);
      push(i + 1, j);
    }
  }

  // Columns: ridge lines running into the screen along Z.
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
      55,
      host.clientWidth / Math.max(host.clientHeight, 1),
      0.1,
      700,
    );

    camera.position.set(0, 12, CAM_Z);
    camera.lookAt(0, 3, -80);

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        uWidth: { value: WIDTH },
        uDepth: { value: DEPTH },
        uHeight: { value: HEIGHT },
        uLow: { value: new THREE.Vector3(0.07, 0.26, 0.44) },
        uMid: { value: new THREE.Vector3(0.20, 0.69, 0.84) },
        uHigh: { value: new THREE.Vector3(0.44, 1.0, 0.9) },
        uFogNear: { value: 46 },
        uFogFar: { value: 250 },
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
      tile.position.z = CAM_Z + 6 - DEPTH * i;
      scene.add(tile);
      tiles.push(tile);
      anchors.push(CAM_Z + 6 - DEPTH * i);
    }

    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "terrain-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let running = false;
    let raf = 0;
    const clock = new THREE.Clock();

    const paint = () => {
      camera.position.x = pointer.x * 2.1;
      camera.position.y = 12 + pointer.y * 1.15;
      camera.lookAt(pointer.x * 3.4, 3 + pointer.y * 1.3, -80);
      renderer.render(scene, camera);
    };

    const step = () => {
      if (!running) return;
      raf = requestAnimationFrame(step);

      const dt = Math.min(clock.getDelta(), 0.05);
      const damp = 1 - Math.exp(-3.2 * dt);
      pointer.x += (pointer.tx - pointer.x) * damp;
      pointer.y += (pointer.ty - pointer.y) * damp;

      for (let i = 0; i < tiles.length; i += 1) {
        anchors[i] += SPEED * dt;
        // Recycle a tile only once it has fully passed the camera.
        if (anchors[i] - DEPTH > CAM_Z + 8) {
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
