const ITEMS = [
  "Rust",
  "TypeScript",
  "Arch Linux",
  "GTK4",
  "PaperMC",
  "React",
  "Wayland",
  "Three.js",
  "Java",
  "libadwaita",
  "Vite",
  "Neovim",
];

export function Marquee() {
  return (
    <div className="relative overflow-hidden border-y border-line bg-panel/30 py-4">
      <div className="marquee-track items-center gap-8 pr-8">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 items-center gap-8 pr-8"
          >
            {ITEMS.map((item) => (
              <span
                key={`${copy}-${item}`}
                className="flex items-center gap-8 font-mono text-[10px] uppercase tracking-[0.28em] text-faint"
              >
                {item}
                <span className="text-accent/40">◆</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-base to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-base to-transparent" />
    </div>
  );
}
