import { useEffect, useRef, useState, type ReactNode } from "react";
import { clearCamera, reportApproach, reportCamera } from "../lib/camera";

export type WorldNode = {
  id: string;
  tag: string;
  /** Node centre, in viewport multiples relative to the opening node. */
  x: number;
  y: number;
  className?: string;
  content: ReactNode;
};

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

/**
 * Seconds the camera takes to lose most of its distance to a new target. Short
 * enough that the pan still feels tied to the wheel.
 */
const CAMERA_SETTLE = 0.1;

/**
 * Critically damped follow (SmoothDamp form): velocity carried across a step, no
 * overshoot, and frame-rate independent for steps up to about `CAMERA_SETTLE`.
 * Writes the new velocity back into `state[axis]`.
 */
function smoothDamp(
  current: number,
  target: number,
  state: { x: number; y: number },
  axis: "x" | "y",
  dt: number,
) {
  const omega = 2 / CAMERA_SETTLE;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = current - target;
  const temp = (state[axis] + omega * change) * dt;
  state[axis] = (state[axis] - omega * temp) * decay;
  return target + (change + temp) * decay;
}

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A flat 2D world the whole route lives in. Nodes are pinned at fixed
 * coordinates; page scroll drives a camera that pans between them, so vertical
 * scrolling also travels sideways — the sheet moves diagonally instead of
 * straight up. Horizontal travel is eased per leg (sine in/out), vertical travel
 * tracks scroll almost linearly so the page still feels attached to the wheel.
 *
 * The viewport is fixed and clipped; the scroll track below it supplies the
 * document height that the camera reads its progress from.
 *
 * `holdAt` pins the tour to one node until `holdOpen` flips — the terminal stop
 * waits for the visitor to run its command. Focus jumps are exempt so keyboard
 * users are never trapped.
 *
 * Proximity is published through `lib/camera.ts` on every change, so a node can
 * build itself out of the camera's arrival (the terminal types its command in
 * that way) without the tour re-rendering.
 */
export function World({
  nodes,
  holdAt = null,
  holdOpen = false,
}: {
  nodes: WorldNode[];
  holdAt?: number | null;
  holdOpen?: boolean;
}) {
  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  // Read at mount: a fallback that only flips after the first frame leaves the
  // camera's `--enter` writes behind, which reads as a blank page.
  const [reduced, setReduced] = useState(prefersReduced);

  // Read by the animation loop without restarting it.
  const openRef = useRef(holdOpen);
  useEffect(() => {
    openRef.current = holdOpen;
  }, [holdOpen]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    const world = worldRef.current;
    const track = trackRef.current;
    if (!view || !world || !track) return;

    // Fall back to the window when the fixed viewport reports no width — a zero
    // here would silently kill all horizontal travel, leaving the tour vertical.
    const measure = () => ({
      w: view.clientWidth || document.documentElement.clientWidth || window.innerWidth,
      h: view.clientHeight || document.documentElement.clientHeight || window.innerHeight,
    });
    const size = measure();
    const observer = new ResizeObserver(() => {
      const next = measure();
      size.w = next.w;
      size.h = next.h;
    });
    observer.observe(view);

    const cards = Array.from(world.querySelectorAll<HTMLElement>(".node"));
    const legs = Math.max(nodes.length - 1, 1);
    const current = { x: 0, y: 0 };
    // Velocity per axis, carried between frames by the spring below.
    const velocity = { x: 0, y: 0 };
    const reported = nodes.map(() => -1);
    let raf = 0;
    let live = true;
    let previous = performance.now();
    let shown = -1;
    let snap = true;
    let escaped = false;
    // Infinity, not NaN: `Math.abs(x - NaN) > 0.4` is false for every x, so a
    // NaN seed silently never reports the first camera position and the field
    // never learns the pan happened.
    let reportedCamera = Number.NEGATIVE_INFINITY;

    const trackBox = () => {
      const box = track.getBoundingClientRect();
      // Document-space top, and the scrollable distance the track contributes.
      return { start: box.top + window.scrollY, span: Math.max(box.height - window.innerHeight, 1) };
    };

    const frame = (now: number) => {
      if (!live) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(Math.max((now - previous) / 1000, 0), 0.08);
      previous = now;

      const { start, span } = trackBox();

      // Wait at the terminal until its command has been run.
      if (holdAt !== null && !openRef.current && !escaped) {
        const pin = start + (span * holdAt) / legs;
        if (window.scrollY > pin + 1) {
          window.scrollTo({ top: pin, behavior: "auto" });
        }
      }

      const progress = clamp01((window.scrollY - start) / span);
      const scaled = progress * legs;
      const index = Math.min(Math.floor(scaled), legs - 1);
      const leg = Math.min(Math.max(scaled - index, 0), 1);
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * leg);
      const from = nodes[index];
      const to = nodes[index + 1] ?? from;

      const targetX = -(from.x + (to.x - from.x) * eased) * (size.w || window.innerWidth);
      const targetY = -(from.y + (to.y - from.y) * leg) * (size.h || window.innerHeight);

      if (snap) {
        current.x = targetX;
        current.y = targetY;
        velocity.x = 0;
        velocity.y = 0;
        snap = false;
      }

      if (reduced) {
        current.x = targetX;
        current.y = targetY;
        velocity.x = 0;
        velocity.y = 0;
      } else {
        // Critically damped follow rather than exponential smoothing. Exponential
        // smoothing jumps the velocity the instant the target steps, so every
        // wheel notch lands as a surge followed by a decay — measurable as a
        // frame-to-frame speed swing of ~2.9× the mean. A critically damped
        // spring carries velocity across the step instead, which is what reads
        // as smooth.
        current.x = smoothDamp(current.x, targetX, velocity, "x", dt);
        current.y = smoothDamp(current.y, targetY, velocity, "y", dt);
      }
      world.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`;

      // Feed the background the same pan, so the lattice drifts right on the way
      // to the terminal and left on the way to work instead of one fixed way.
      if (Math.abs(current.x - reportedCamera) > 0.4) {
        reportedCamera = current.x;
        reportCamera(reportedCamera);
      }

      // How present each node is: full at the centre, never fully gone while it
      // is anywhere near the frame — an empty screen mid-scroll reads as broken.
      // Reduced motion skips the fade entirely; nothing may ever sit at zero.
      for (let i = 0; i < cards.length; i += 1) {
        let enter = 1;
        if (!reduced) {
          const near = clamp01(1 - Math.abs(i - scaled) / 0.72);
          enter = 0.34 + 0.66 * near * near * (3 - 2 * near);
        }
        cards[i].style.setProperty("--enter", enter.toFixed(3));

        if (Math.abs(enter - reported[i]) > 0.004) {
          reported[i] = enter;
          reportApproach(nodes[i].id, enter);
        }
      }

      const next = Math.round(scaled);
      if (next !== shown) {
        shown = next;
        setStage(next);
      }
    };

    raf = requestAnimationFrame(frame);

    // Tabbing into a node parks the camera on it, so focus is never offscreen.
    // Jumping past the hold releases it — a held tour must not trap the keyboard.
    const onFocus = (event: FocusEvent) => {
      const holder = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-node]",
      );
      if (!holder) return;
      const index = Number(holder.getAttribute("data-node"));
      if (Number.isNaN(index)) return;
      if (holdAt !== null && index > holdAt) escaped = true;
      const { start, span } = trackBox();
      const top = start + (span * index) / legs;
      if (Math.abs(window.scrollY - top) > 12) {
        snap = true;
        window.scrollTo({ top, behavior: "auto" });
      }
    };
    view.addEventListener("focusin", onFocus);

    return () => {
      live = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      view.removeEventListener("focusin", onFocus);
      clearCamera();
    };
  }, [nodes, reduced, holdAt]);

  const holding = holdAt !== null && !holdOpen && stage >= holdAt;

  return (
    <main id="main" className="world-main">
      <div className="world-viewport" ref={viewRef}>
        <div className="world" ref={worldRef}>
          {nodes.map((node, index) => (
            <section
              key={node.id}
              id={node.id}
              className={`node ${node.className ?? ""}`}
              data-node={index}
              data-active={index === stage ? "true" : undefined}
              inert={Math.abs(index - stage) > 1 ? true : undefined}
              style={{
                left: `calc(50% + ${node.x * 100}%)`,
                top: `calc(50% + ${node.y * 100}%)`,
              }}
              aria-label={node.tag}
            >
              <span className="node-tag hud" aria-hidden="true">
                {node.tag}
              </span>
              <div className="node-in">{node.content}</div>
            </section>
          ))}
        </div>

        <span
          className="cue world-cue"
          data-end={!holding && stage >= nodes.length - 1 ? "true" : undefined}
          data-hold={holding ? "true" : undefined}
          aria-hidden="true"
        >
          {holding ? (
            <>
              run <b>whoami</b> to continue
            </>
          ) : (
            <>
              scroll to explore <b>[ 0{Math.min(stage + 1, nodes.length)} ]</b>
            </>
          )}
        </span>
      </div>

      <div className="world-track" ref={trackRef} aria-hidden="true" />
    </main>
  );
}
