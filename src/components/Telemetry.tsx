import { useEffect, useRef, useState } from "react";

const CELLS = [
  { key: "tps", label: "tick rate", base: 19.98, suffix: "", digits: 2 },
  { key: "ms", label: "tick time", base: 0.42, suffix: "ms", digits: 2 },
  { key: "players", label: "online", base: 41, suffix: "/64", digits: 0 },
  { key: "mem", label: "heap", base: 61, suffix: "%", digits: 0 },
];

/** Small live telemetry cluster with drifting values. */
export function LiveStats() {
  const reduce = useRef(false);
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(CELLS.map((cell) => [cell.key, cell.base])),
  );

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce.current) return;

    const timer = window.setInterval(() => {
      setValues((current) => {
        const next: Record<string, number> = {};
        for (const cell of CELLS) {
          const drift = cell.key === "players" ? 1 : cell.key === "mem" ? 3 : 0.08;
          const raw = current[cell.key] + (Math.random() - 0.5) * drift;
          next[cell.key] =
            cell.key === "players"
              ? Math.max(38, Math.min(48, Math.round(raw)))
              : cell.key === "mem"
                ? Math.max(48, Math.min(78, Math.round(raw)))
                : Math.max(19.9, Math.min(20, raw));
        }
        return next;
      });
    }, 1500);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="telemetry">
      {CELLS.map((cell) => (
        <div key={cell.key} className="telemetry-cell">
          <span className="telemetry-label">{cell.label}</span>
          <span className="telemetry-value">
            {cell.key === "players" || cell.key === "mem"
              ? Math.round(values[cell.key])
              : values[cell.key].toFixed(cell.digits)}
            <span className="text-accent/70">{cell.suffix}</span>
          </span>
          <span className="telemetry-bar">
            <span
              className="telemetry-bar-fill"
              style={{
                width: `${cell.key === "tps" ? 98 : cell.key === "ms" ? 34 : values[cell.key] > 50 ? 62 : 71}%`,
              }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

type CounterProps = {
  to: number;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
};

/** Counts up once when scrolled into view. */
export function Counter({
  to,
  suffix = "",
  decimals = 0,
  duration = 1400,
  className = "",
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(to);
      return;
    }

    let frame = 0;
    let started = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || started) return;
        started = true;
        const start = performance.now();
        const run = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setValue(to * eased);
          if (t < 1) frame = requestAnimationFrame(run);
        };
        frame = requestAnimationFrame(run);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={className}>
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}
