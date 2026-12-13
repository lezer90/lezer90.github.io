const ITEMS = [
  "Rust",
  "TypeScript",
  "Arch Linux",
  "Local index",
  "PaperMC",
  "React",
  "Wayland",
  "Three.js",
  "Java",
  "Wayland",
  "Vite",
  "Neovim",
];

function Row({ reverse = false, hidden = false }: { reverse?: boolean; hidden?: boolean }) {
  return (
    <div
      className={`marquee-track ${reverse ? "reverse" : ""}`}
      aria-hidden={hidden || undefined}
    >
      {[0, 1].map((copy) => (
        <div
          key={copy}
          aria-hidden={copy === 1}
          className="flex shrink-0 items-center gap-8 pr-8"
        >
          {ITEMS.map((item) => (
            <span
              key={`${copy}-${item}-${reverse}`}
              className="flex items-center gap-8 font-mono text-[9.5px] uppercase tracking-[0.26em] text-faint"
            >
              {item}
              <span className={reverse ? "text-arch/60" : "text-accent/45"}>◆</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Marquee() {
  return (
    <div className="relative overflow-hidden py-10">
      <div className="diagonal-band marquee-wrap border-y border-line">
        <Row />
        <div className="border-t border-line/60">
          <Row reverse hidden />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-base to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-base to-transparent" />
    </div>
  );
}
