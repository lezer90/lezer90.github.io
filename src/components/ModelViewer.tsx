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
  /**
   * A captured turntable instead of a `.glb`. The asset was modelled but never
   * exported, so the tab shows the recording in the same frame — no camera, no
   * orbit, and `still` is the frozen first frame used under reduced motion.
   */
  clip?: { src: string; still: string };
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
  const [reduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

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

    const rim = new THREE.DirectionalLight(0x38e0c8, 1.6);
    rim.position.set(-4, 2.5, -4);
    const fill = new THREE.DirectionalLight(0x3a7bd5, 0.9);
    fill.position.set(-2, 1.2, 3);
    scene.add(key, rim, fill, new THREE.HemisphereLight(0xdceff0, 0x080b0e, 1.1));

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.ShadowMaterial({ opacity: 0.32 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(16, 32, 0x1e4450, 0x10222b);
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

  // The render loop only runs while a `.glb` is on screen. A clip tab has nothing
  // to orbit, so the WebGL canvas sleeps and the recording is what you see.
  useEffect(() => {
    const rt = runtime.current;
    if (!rt || !ready) return;
    const clip = Boolean(models[active]?.clip);
    rt.renderer.setAnimationLoop(
      clip
        ? null
        : () => {
            rt.controls.update();
            rt.renderer.render(rt.scene, rt.camera);
          },
    );
    return () => rt.renderer.setAnimationLoop(null);
  }, [active, models, ready]);

  useEffect(() => {
    const rt = runtime.current;
    if (!rt || !ready) return;

    const source = models[active];
    if (source.clip) {
      // Nothing to fetch or frame: the tab shows the recording instead.
      clearGroup(rt.root);
      setLoading(false);
      setFailed(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setFailed(false);
    setProgress(0);

    const loader = new GLTFLoader();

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
  const clip = model.clip;
  const asset = (name: string) => `${import.meta.env.BASE_URL}models/${encodeURI(name)}`;

  return (
    <div className="viewer-panel">
      <div className="viewer-head">
        <div className="flex items-center gap-2.5">
          <span className="size-1.5 rounded-full bg-accent" />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
            model.viewer
          </span>
          <span className="hidden font-mono text-[10px] text-faint sm:inline">
            {clip ? "recorded turntable" : "glTF 2.0 · three.js"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {clip ? null : (
            <button
              type="button"
              onClick={() => setAutoRotate((value) => !value)}
              aria-pressed={autoRotate}
              className="viewer-btn"
            >
              {autoRotate ? <PauseIcon className="size-2.5" /> : <PlayIcon className="size-2.5" />}
              spin
            </button>
          )}
          <button
            type="button"
            onClick={resetView}
            disabled={Boolean(clip)}
            className="viewer-btn"
            aria-label="Reset camera"
          >
            <ResetIcon className="size-3" />
          </button>
        </div>
      </div>

      <div className="viewer-tabs">
        {models.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(index)}
              aria-pressed={selected}
              className="viewer-tab"
            >
              <span className="tab-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="tab-label">{item.label}</span>
              <span className="tab-file">{item.file}</span>
            </button>
          );
        })}
      </div>

      <div className={clip ? "viewer-canvas is-still" : "viewer-canvas"} ref={hostRef}>
        {clip ? (
          <img
            className="viewer-still"
            src={asset(reduced ? clip.still : clip.src)}
            alt={`${model.label} — turntable of the in-game model`}
            width={186}
            height={357}
            decoding="async"
          />
        ) : null}

        <div className="viewer-badge">
          <span className="dot" aria-hidden="true">
            ◉
          </span>
          <span>{model.file}</span>
        </div>

        <div className="viewer-foot">
          <span>{clip ? "recorded turntable" : "drag to orbit · scroll to zoom"}</span>
          <span>{model.note}</span>
        </div>

        {loading && !failed ? (
          <div className="viewer-overlay">
            <p>loading {model.label.toLowerCase()}</p>
            <div className="viewer-progress">
              <div style={{ width: `${Math.max(6, progress * 100)}%` }} />
            </div>
            <p className="tabular-nums">{Math.round(progress * 100)}%</p>
          </div>
        ) : null}

        {failed ? (
          <div className="viewer-overlay">
            <p>model failed to load</p>
            <p style={{ maxWidth: "18rem", lineHeight: 1.6 }}>
              WebGL may be unavailable, or the asset could not be fetched.
            </p>
            <button type="button" onClick={() => setAttempt((value) => value + 1)} className="viewer-btn">
              retry
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
