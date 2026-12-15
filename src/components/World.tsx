import { useEffect, useRef, useState, type ReactNode } from "react";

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
  const [reduced, setReduced] = useState(false);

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
    if (reduced) return;

    const view = viewRef.current;
    const world = worldRef.current;
    const track = trackRef.current;
    if (!view || !world || !track) return;

    const size = { w: view.clientWidth, h: view.clientHeight };
    const observer = new ResizeObserver(() => {
      size.w = view.clientWidth;
      size.h = view.clientHeight;
    });
    observer.observe(view);

    const cards = Array.from(world.querySelectorAll<HTMLElement>(".node"));
    const legs = Math.max(nodes.length - 1, 1);
    const current = { x: 0, y: 0 };
    let raf = 0;
    let live = true;
    let previous = performance.now();
    let shown = -1;
    let wired = 9;
    let snap = true;
    let escaped = false;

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

      const targetX = -(from.x + (to.x - from.x) * eased) * size.w;
      const targetY = -(from.y + (to.y - from.y) * leg) * size.h;

      if (snap) {
        current.x = targetX;
        current.y = targetY;
        snap = false;
      }

      const follow = 1 - Math.exp(-9.5 * dt);
      current.x += (targetX - current.x) * follow;
      current.y += (targetY - current.y) * follow;
      world.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`;

      // How present each node is: 1 at the centre, 0 one leg away. Content
      // assembles itself as the camera closes in.
      for (let i = 0; i < cards.length; i += 1) {
        const near = Math.max(0, 1 - Math.abs(i - scaled) * 1.15);
        const enter = near * near * (3 - 2 * near);
        cards[i].style.setProperty("--enter", enter.toFixed(3));
      }

      // Feed the terrain camera so the grid swings with the pan.
      const pan = size.w ? current.x / size.w : 0;
      if (Math.abs(pan - wired) > 0.012) {
        wired = pan;
        window.dispatchEvent(new CustomEvent<number>("world:pan", { detail: pan }));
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
    };
  }, [nodes, reduced, holdAt]);

  const holding = holdAt !== null && !holdOpen && stage >= holdAt;

  // Tell the terrain to stop consuming wheel travel while the tour is pinned —
  // otherwise the clamp's scroll-back would flick the grid twice per notch.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent<boolean>("world:hold", { detail: holding }));
  }, [holding]);

  return (
    <main id="main" className="world-main">
      <div className="world-viewport" ref={viewRef} data-static={reduced || undefined}>
        <div className="world" ref={worldRef} data-static={reduced || undefined}>
          {nodes.map((node, index) => (
            <section
              key={node.id}
              className={`node ${node.className ?? ""}`}
              data-node={index}
              data-active={!reduced && index === stage ? "true" : undefined}
              data-static={reduced || undefined}
              inert={!reduced && Math.abs(index - stage) > 1 ? true : undefined}
              style={
                reduced
                  ? undefined
                  : {
                      left: `calc(50% + ${node.x * 100}%)`,
                      top: `calc(50% + ${node.y * 100}%)`,
                    }
              }
              aria-label={node.tag}
            >
              <span className="node-tag hud" aria-hidden="true">
                {node.tag}
              </span>
              <div className="node-in">{node.content}</div>
            </section>
          ))}
        </div>

        {reduced ? null : (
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
        )}
      </div>

      {reduced ? null : <div className="world-track" ref={trackRef} aria-hidden="true" />}
    </main>
  );
}
