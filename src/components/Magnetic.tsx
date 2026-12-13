import { useRef, type ReactNode } from "react";

type MagneticProps = {
  children: ReactNode;
  className?: string;
  strength?: number;
  scale?: number;
  disabled?: boolean;
};

/**
 * Springy pointer magnet. The wrapper drifts toward the cursor and eases back
 * on leave; it is inert on coarse pointers and with reduced motion.
 */
export function Magnetic({
  children,
  className = "",
  strength = 0.22,
  scale = 1.015,
  disabled = false,
}: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "translate3d(0, 0, 0) scale(1)";
    el.dataset.hot = "false";
  };

  return (
    <span
      ref={ref}
      className={`magnetic ${className}`}
      data-magnetic
      onPointerMove={(event) => {
        if (disabled || event.pointerType !== "mouse") return;
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) * strength;
        const dy = (event.clientY - (rect.top + rect.height / 2)) * strength;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale})`;
        el.dataset.hot = "true";
      }}
      onPointerLeave={reset}
      onBlur={reset}
    >
      {children}
    </span>
  );
}
