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
 */
export function World({ nodes }: { nodes: WorldNode[] }) {
  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const [reduced, setReduced] = useState(false);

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

    const legs = Math.max(nodes.length - 1, 1);
    const current = { x: 0, y: 0 };
    let raf = 0;
    let live = true;
    let previous = performance.now();
    let shown = -1;
    let wired = 9;
    let snap = true;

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
    const onFocus = (event: FocusEvent) => {
      const holder = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-node]",
      );
      if (!holder) return;
      const index = Number(holder.getAttribute("data-node"));
      if (Number.isNaN(index)) return;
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
  }, [nodes, reduced]);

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
              {node.content}
            </section>
          ))}
        </div>

        {reduced ? null : (
          <span
            className="cue world-cue"
            data-end={stage >= nodes.length - 1 ? "true" : undefined}
            aria-hidden="true"
          >
            scroll to explore <b>[ 0{Math.min(stage + 1, nodes.length)} ]</b>
          </span>
        )}
      </div>

      {reduced ? null : <div className="world-track" ref={trackRef} aria-hidden="true" />}
    </main>
  );
}
