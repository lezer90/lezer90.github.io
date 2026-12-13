import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { PauseIcon, PlayIcon, ResetIcon } from "./Icons";

export type ModelItem = {
  id: string;
  label: string;
  file: string;
  note: string;
};

type Runtime = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  root: THREE.Group;
  height: number;
};

function disposeMaterial(material: THREE.Material) {
  const record = material as unknown as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    const value = record[key];
    if (value instanceof THREE.Texture) value.dispose();
  }
  material.dispose();
}

function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      for (const material of materials) disposeMaterial(material);
    }
  });
}

function clearGroup(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    disposeObject(child);
  }
}

export function ModelViewer({ models }: { models: ModelItem[] }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const runtime = useRef<Runtime | null>(null);

  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [attempt, setAttempt] = useState(0);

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
      setFailed(true);
      setLoading(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute(
      "aria-label",
      "Interactive 3D model viewer. Drag to orbit, scroll to zoom.",
    );
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      host.clientWidth / Math.max(host.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(2.6, 1.9, 3.2);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.62;

    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(4, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -4;
    key.shadow.camera.right = 4;
    key.shadow.camera.top = 4;
    key.shadow.camera.bottom = -4;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 20;
    key.shadow.bias = -0.0004;

    const rim = new THREE.DirectionalLight(0x8cf0b0, 1.6);
    rim.position.set(-4, 2.5, -4);
    const fill = new THREE.DirectionalLight(0x1793d1, 0.9);
    fill.position.set(-2, 1.2, 3);
    scene.add(key, rim, fill, new THREE.HemisphereLight(0xdfe9e4, 0x0a0c0b, 1.1));

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.ShadowMaterial({ opacity: 0.32 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(16, 32, 0x2e443b, 0x182421);
    const gridMaterial = grid.material as THREE.LineBasicMaterial;
    gridMaterial.transparent = true;
    gridMaterial.opacity = 0.5;
    gridMaterial.depthWrite = false;
    grid.position.y = 0.002;
    scene.add(grid);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 1.3;
    controls.maxDistance = 9;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2 - 0.035;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.9;
    controls.target.set(0, 0.75, 0);

    const root = new THREE.Group();
    scene.add(root);

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(host);

    renderer.setAnimationLoop(() => {
      controls.update();
      renderer.render(scene, camera);
    });

    runtime.current = { renderer, scene, camera, controls, root, height: 1.5 };
    setReady(true);

    return () => {
      setReady(false);
      runtime.current = null;
      renderer.setAnimationLoop(null);
      observer.disconnect();
      controls.dispose();
      clearGroup(root);
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh && child !== floor) {
          child.geometry.dispose();
        }
      });
      floor.geometry.dispose();
      (floor.material as THREE.Material).dispose();
      grid.geometry.dispose();
      gridMaterial.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    if (runtime.current) runtime.current.controls.autoRotate = autoRotate;
  }, [autoRotate, ready]);

  useEffect(() => {
    const rt = runtime.current;
    if (!rt || !ready) return;

    let cancelled = false;
    setLoading(true);
    setFailed(false);
    setProgress(0);

    const loader = new GLTFLoader();
    const source = models[active];

    loader.load(
      `${import.meta.env.BASE_URL}models/${source.file}`,
      (gltf) => {
        if (cancelled) {
          disposeObject(gltf.scene);
          return;
        }

        clearGroup(rt.root);
        const model = gltf.scene;

        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        model.scale.setScalar(2 / maxDim);
        model.updateMatrixWorld(true);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const center = scaledBox.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= scaledBox.min.y;

        model.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            const materials = Array.isArray(child.material)
              ? child.material
              : [child.material];
            for (const material of materials) {
              if ("envMapIntensity" in material) {
                (material as THREE.MeshStandardMaterial).envMapIntensity = 0.9;
              }
            }
          }
        });

        rt.root.add(model);
        const height = scaledBox.max.y - scaledBox.min.y;
        rt.height = height;
        rt.camera.position.set(2.6, height * 0.82 + 0.55, 3.15);
        rt.controls.target.set(0, height * 0.48, 0);
        rt.controls.update();
        setProgress(1);
        setLoading(false);
      },
      (event) => {
        if (event.total > 0) {
          setProgress(Math.min(0.97, event.loaded / event.total));
        }
      },
      () => {
        if (!cancelled) {
          setLoading(false);
          setFailed(true);
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [active, models, ready, attempt]);

  const resetView = () => {
    const rt = runtime.current;
    if (!rt) return;
    rt.camera.position.set(2.6, rt.height * 0.82 + 0.55, 3.15);
    rt.controls.target.set(0, rt.height * 0.48, 0);
    rt.controls.update();
  };

  const model = models[active];

  return (
    <div className="panel overflow-hidden rounded-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-raised/40 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="size-1.5 rounded-full bg-accent" />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
            model.viewer
          </span>
          <span className="hidden font-mono text-[10px] text-faint sm:inline">
            / glTF 2.0 · Three.js
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((value) => !value)}
            aria-pressed={autoRotate}
            className="flex h-7 items-center gap-1.5 rounded-md border border-line px-2.5 font-mono text-[9px] uppercase tracking-[0.12em] text-dim transition-colors hover:border-bright hover:text-ink"
          >
            {autoRotate ? <PauseIcon className="size-2.5" /> : <PlayIcon className="size-2.5" />}
            spin
          </button>
          <button
            type="button"
            onClick={resetView}
            className="flex size-7 items-center justify-center rounded-md border border-line text-dim transition-colors hover:border-bright hover:text-ink"
            aria-label="Reset camera"
          >
            <ResetIcon className="size-3" />
          </button>
        </div>
      </div>

      <div className="flex overflow-x-auto border-b border-line">
        {models.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(index)}
              aria-pressed={selected}
              className={`group relative min-w-[110px] flex-1 border-r border-line px-4 py-3 text-left transition-colors last:border-r-0 ${
                selected ? "bg-panel" : "hover:bg-panel/50"
              }`}
            >
              <span
                className={`font-mono text-[9px] tracking-[0.18em] ${
                  selected ? "text-accent" : "text-faint"
                }`}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span
                className={`mt-1 block font-display text-sm tracking-tight transition-colors ${
                  selected ? "text-ink" : "text-dim group-hover:text-ink"
                }`}
              >
                {item.label}
              </span>
              <span className="mt-0.5 block truncate font-mono text-[9px] text-faint">
                {item.file}
              </span>
              {selected && (
                <span className="absolute inset-x-0 bottom-0 h-px bg-accent" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      <div className="relative">
        <div
          ref={hostRef}
          className="relative h-[360px] w-full touch-none bg-[radial-gradient(ellipse_at_50%_32%,#111917,#080a0b_72%)] sm:h-[460px]"
        />

        <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
          <span className="text-accent">◉</span>
          <span className="rounded bg-black/40 px-1.5 py-0.5 backdrop-blur-sm">
            {model.file}
          </span>
        </div>

        <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3">
          <p className="max-w-[65%] rounded bg-black/35 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-faint backdrop-blur-sm">
            drag to orbit · scroll to zoom
          </p>
          <p className="rounded bg-black/35 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-dim backdrop-blur-sm">
            {model.note}
          </p>
        </div>

        {loading && !failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-base/50 backdrop-blur-[2px] transition-opacity">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-dim">
              loading {model.label.toLowerCase()}
            </p>
            <div className="h-px w-40 overflow-hidden bg-line">
              <div
                className="h-full bg-accent transition-[width] duration-200"
                style={{ width: `${Math.max(6, progress * 100)}%` }}
              />
            </div>
            <p className="font-mono text-[9px] tabular-nums text-faint">
              {Math.round(progress * 100)}%
            </p>
          </div>
        )}

        {failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-base/80 px-6 text-center backdrop-blur-sm">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#ff9b9b]">
              model failed to load
            </p>
            <p className="max-w-xs font-mono text-[10px] leading-relaxed text-faint">
              WebGL may be unavailable, or the asset could not be fetched.
            </p>
            <button
              type="button"
              onClick={() => setAttempt((value) => value + 1)}
              className="btn btn-ghost"
            >
              retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
