# Lezer90 — Terminal Portfolio

A small, dark portfolio for **Lezer90** built around one idea: a working shell
window sitting in the middle of a scrolling topographic wireframe. No marketing
grids, no card walls.

The background is a GPU-driven Three.js terrain — cyan, teal, and deep-blue
contour lines receding into fog, scrolling continuously toward the camera with a
damped mouse-look tilt and a slow travelling swell. The foreground is a glass
terminal that expands in crisp, stepped increments when a command runs.

The whole shell leans into the instrument-panel look: a CRT scanline overlay,
a cursor spotlight, a scroll rail, a scan wipe between routes, glyph-decode
labels, a marquee strip of system notes, and sections that rise as they enter
the viewport. Motion is skipped entirely under `prefers-reduced-motion`.

## Routes

| Route        | Content                                                                         |
| ------------ | ------------------------------------------------------------------------------- |
| `/`          | Centered terminal: `whoami`, `fastfetch`, quick pills, live Cairo → local clock |
| `/apps`      | **Aether** (native desktop, Rust, local index + embeddings) and **Sculk**       |
| `/minecraft` | **CoreSMP**, 0–10 energy, Tier I/II, ten Soulbound Maces, glTF viewer, PvP pack |

Every route keeps the terrain running. Top navigation is always available, and
`/apps` and `/minecraft` carry a slim command dock (`home`, `apps`, `minecraft`,
`help`, `clear`) pinned to the bottom of the viewport.

## The terminal

Type, or tap a pill:

- `whoami` — avatar, bio, hobbies, contact bar, and a live conversion of
  **Cairo 12:00 AM** into the visitor's zone
- `fastfetch` — Arch ASCII, dev environment, and a small Easter egg
- `apps`, `minecraft`, `home` — route navigation
- `help`, `clear`, `ls`

`/` focuses the input from anywhere on the page. Arrow keys walk command
history. The expanded views resize with a stepped pixel transition, and content
reveals with a stepped clip.

## Stack

React 19, TypeScript, Vite 7, Tailwind CSS 4, Three.js, React Router 7. Static,
client-routed, deployed to GitHub Pages by GitHub Actions.

## Local development

```bash
npm install
npm run dev
```

```bash
npm run typecheck   # tsc --noEmit
npm run build       # typecheck + Vite build + postbuild route copies
npm run preview     # serve dist/
```

`npm run build` writes `dist/index.html` into `dist/apps/index.html`,
`dist/minecraft/index.html`, and `dist/404.html`, so direct visits and refreshes
on `/apps` and `/minecraft` work on GitHub Pages.

## Editing content

- **Identity, contact, bio, hobbies** — `src/data/site.ts`
- **Terminal behaviour and views** — `src/components/Terminal.tsx`
- **Terrain shader and tiling** — `src/components/Terrain.tsx`
- **Apps copy** — `src/pages/Apps.tsx`
- **Minecraft copy, maces, gallery** — `src/pages/Minecraft.tsx`
- **3D models** — files in `public/models/`, registered in `src/pages/Minecraft.tsx`
- **Design tokens and component styles** — `src/styles.css`

Contact details live in one place: `lezerio.90.anas@gmail.com`, GitHub
`Lezer90`, Modrinth pack, and Discord `lezer90yt` as a copyable handle (never an
invite link).

## Deployment

`.github/workflows/deploy.yml` typechecks, builds, uploads `dist/`, and deploys
to Pages on every push to `main`. The repository is served at
`https://lezer90.github.io/`, so `vite.config.ts` keeps `base: "/"`.

## License

Site source is provided as-is for Lezer90's portfolio. Minecraft assets,
resource-pack screenshots, and model files remain the property of their
respective creators.
