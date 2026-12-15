import { useEffect, useState } from "react";

const GLYPHS = "!<>-_\\/[]{}=+*^?#0123456789";

function scramble(text: string) {
  let out = "";
  for (const char of text) {
    out += char === " " ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  }
  return out;
}

export function Scramble({
  text,
  className,
  duration = 720,
}: {
  text: string;
  className?: string;
  duration?: number;
}) {
  const [out, setOut] = useState(() => scramble(text));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOut(text);
      return;
    }

    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      const reveal = Math.floor(progress * text.length);
      let next = "";

      for (let i = 0; i < text.length; i += 1) {
        if (i < reveal || text[i] === " ") {
          next += text[i];
        } else {
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      setOut(next);
      if (progress < 1) raf = requestAnimationFrame(tick);
      else setOut(text);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, duration]);

  return (
    <span className={className}>
      <span aria-hidden="true">{out}</span>
      <span className="visually-hidden-live">{text}</span>
    </span>
  );
}
