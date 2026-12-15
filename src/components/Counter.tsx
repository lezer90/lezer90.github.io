import { useEffect, useRef, useState } from "react";
import { onNearViewport } from "../lib/viewport";

const PATTERN = /^(\d+(?:\.\d+)?)(.*)$/;

export function Counter({ value, duration = 1100 }: { value: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const match = PATTERN.exec(value);
  const target = match ? Number(match[1]) : null;
  const decimals = match && match[1].includes(".") ? match[1].split(".")[1].length : 0;
  const [shown, setShown] = useState(() => (target === null ? value : (0).toFixed(decimals)));

  useEffect(() => {
    const node = ref.current;
    if (!node || target === null) return;

    let raf = 0;
    const render = (progress: number) => {
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown((target * eased).toFixed(decimals));
    };

    const stop = onNearViewport(node, () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        render(1);
        return;
      }

      const begin = performance.now();
      const tick = (now: number) => {
        const progress = Math.max(0, Math.min(1, (now - begin) / duration));
        render(progress);
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });

    return () => {
      stop();
      cancelAnimationFrame(raf);
    };
  }, [target, duration, decimals]);

  return (
    <span ref={ref} className="tabular-nums">
      {match ? `${shown}${match[2]}` : value}
    </span>
  );
}
