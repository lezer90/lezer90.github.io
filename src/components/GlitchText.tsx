type GlitchTextProps = {
  text: string;
  className?: string;
  active?: boolean;
};

/** Chromatic-split text that glitches on hover via pseudo layers. */
export function GlitchText({ text, className = "", active = false }: GlitchTextProps) {
  return (
    <span
      className={`glitch ${active ? "is-active" : ""} ${className}`}
      data-text={text}
    >
      {text}
    </span>
  );
}
