import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/** Kinetic diagonal wipe whenever the route changes (skipped on first paint). */
export function RouteTransition() {
  const { pathname } = useLocation();
  const overlayRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const overlay = overlayRef.current;
    if (!overlay) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    overlay.classList.remove("is-live");
    // Force reflow so the animation restarts on consecutive navigations.
    void overlay.offsetWidth;
    overlay.classList.add("is-live");

    window.dispatchEvent(
      new CustomEvent("site:burst", {
        detail: { x: window.innerWidth * 0.72, y: window.innerHeight * 0.4 },
      }),
    );
    const burstTimer = window.setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("site:burst", {
          detail: { x: window.innerWidth * 0.28, y: window.innerHeight * 0.62 },
        }),
      );
    }, 180);

    // Small content kick as the wipe crosses the viewport.
    document.documentElement.classList.add("route-kick");
    const timer = window.setTimeout(() => {
      document.documentElement.classList.remove("route-kick");
    }, 720);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(burstTimer);
    };
  }, [pathname]);

  return <div ref={overlayRef} className="route-flash" aria-hidden="true" />;
}
