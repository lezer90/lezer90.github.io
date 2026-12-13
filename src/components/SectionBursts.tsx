import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Sends a small particle burst the first time each section enters view. */
export function SectionBursts() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new WeakSet<Element>();
    let frame = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || seen.has(entry.target)) continue;
          seen.add(entry.target);
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            window.dispatchEvent(
              new CustomEvent("site:burst", {
                detail: {
                  x: window.innerWidth * (0.2 + Math.random() * 0.6),
                  y: window.innerHeight * (0.3 + Math.random() * 0.35),
                  count: 14,
                },
              }),
            );
          });
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.34 },
    );

    const observe = () => {
      document.querySelectorAll("main section, main article").forEach((section) => {
        if (!seen.has(section)) observer.observe(section);
      });
    };

    observe();
    const mutation = new MutationObserver(observe);
    mutation.observe(document.querySelector("main") ?? document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mutation.disconnect();
    };
  }, [pathname]);

  return null;
}
