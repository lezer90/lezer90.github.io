/**
 * Line-art diagrams for the dossier. Hairline strokes + one accent, drawn to
 * stay legible at small sizes and inert under reduced motion.
 */

export function AetherDiagram({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 168"
      className={`diagram ${className}`}
      role="img"
      aria-label="Aether: a filesystem tree feeds a local index, which serves embeddings and search"
    >
      <g className="d-line">
        <path d="M14 26 H120 M14 26 V150 H120" />
        <path d="M34 54 H104 M34 54 V138 H104" />
        <path d="M54 80 H92 M54 80 V118 H92" />
        <path d="M34 96 H56" />
        <path d="M120 120 H176" />
        <path d="M176 40 V150" />
        <path d="M176 95 H214" />
      </g>

      <g className="d-accent">
        <path d="M214 84 H258" className="d-flow" />
        <path d="M270 44 v44 a18 8 0 0 0 36 0 v-44 a18 8 0 0 1 -36 0 z" />
        <path d="M270 44 a18 8 0 0 0 36 0" />
        <path d="M270 60 a18 8 0 0 0 36 0" />
      </g>

      <g className="d-line">
        <path d="M288 88 V108" />
        <path d="M288 108 H332" />
      </g>

      <g className="d-dots">
        {Array.from({ length: 24 }).map((_, i) => {
          const col = i % 6;
          const row = Math.floor(i / 6);
          return (
            <circle key={i} cx={236 + col * 17} cy={118 + row * 10} r={1.6} />
          );
        })}
      </g>

      <g className="d-text">
        <text x="14" y="18">~/projects</text>
        <text x="34" y="46">src/</text>
        <text x="54" y="72">main.rs</text>
        <text x="54" y="110">mod.rs</text>
        <text x="34" y="88">notes/</text>
        <text x="220" y="34">local index</text>
        <text x="214" y="120">embeddings</text>
        <text x="214" y="140" className="d-text-dim">
          search-ready, on disk
        </text>
      </g>
    </svg>
  );
}

export function SculkDiagram({ className = "" }: { className?: string }) {
  const nodes = [
    { x: 18, y: 22, w: 82, label: "palette" },
    { x: 18, y: 96, w: 82, label: "layout" },
    { x: 132, y: 58, w: 84, label: "logic" },
    { x: 246, y: 58, w: 96, label: "preview", accent: true },
  ];
  return (
    <svg
      viewBox="0 0 360 168"
      className={`diagram ${className}`}
      role="img"
      aria-label="Sculk: palette and layout nodes feed a logic graph that compiles into a sandboxed preview"
    >
      <g className="d-line">
        <path d="M100 44 C118 44 118 74 132 74" />
        <path d="M100 118 C118 118 118 90 132 90" />
        <path d="M216 84 H246" />
      </g>
      <g className="d-accent">
        <path d="M216 84 H246" className="d-flow" />
        <path d="M342 76 v18 h10 v-18 z" opacity="0.5" />
      </g>

      {nodes.map((node) => (
        <g
          key={node.label}
          className={node.accent ? "d-box d-box-accent" : "d-box"}
        >
          <rect x={node.x} y={node.y} width={node.w} height={30} rx={3} />
          <text x={node.x + 11} y={node.y + 19}>
            {node.label}
          </text>
        </g>
      ))}

      <g className="d-text">
        <text x="246" y="150" className="d-text-dim">
          sandboxed · typed · exported as source
        </text>
      </g>
    </svg>
  );
}

export function TickDiagram({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 96"
      className={`diagram ${className}`}
      role="img"
      aria-label="CoreSMP: a steady nineteen-to-twenty tick loop with occasional spikes absorbed by the budget"
    >
      <g className="d-line">
        <path d="M8 80 H352" />
        <path d="M8 80 V16 H352 V80" opacity="0.6" />
      </g>
      <g className="d-accent">
        <path
          className="d-flow"
          d="M8 62 H40 L48 44 L56 66 L64 60 H104 L112 50 L120 64 L128 60 H176 L184 42 L192 66 L200 60 H250 L258 52 L266 64 L274 60 H316 L324 48 L332 64 L340 60 H352"
        />
      </g>
      <g className="d-text">
        <text x="8" y="14">20 tps target</text>
        <text x="300" y="94" className="d-text-dim">
          one tick loop
        </text>
      </g>
    </svg>
  );
}
