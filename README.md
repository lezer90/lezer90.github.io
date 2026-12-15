# Lezer90 — Portfolio

A dark, editorially-typographic portfolio for **Lezer90**. It is built on a real
Material 3 dark scheme — tonal surface containers, a shape scale, state layers,
and spring/emphasized motion curves — rather than a costume of one.

The site is a canvas, not a page. `/` is a flat 2D world: four nodes fixed at
coordinates, with page scroll driving a camera that pans between them. Because
horizontal travel is eased while vertical travel tracks the wheel, the plane
moves diagonally — you travel across the canvas rather than down a document.
It opens on a terminal with `whoami` already typed; running it reveals the
profile in place.

Behind everything, a GPU-driven Three.js terrain of cyan contour lines recedes
into fog: the sheet drifts on its own, surges with page scroll, leans into the
diagonal pan, and answers a click with an expanding ripple that lifts and lights
the grid. Content sits in translucent cells with oversized watermark glyphs and
a single cyan accent used with restraint.

The hero headline's Archivo glyphs respond to the cursor: each character's width
and weight axes are driven independently, so letters squash and thicken as the
pointer closes in.

A collapsing left rail carries navigation, a live Cairo clock, and outbound
links; it opens on hover or focus and becomes a horizontal bar on small screens.
Motion is skipped entirely under `prefers-reduced-motion` — the world serves the
same nodes as a plain stacked document.

## Routes

| Route        | Content                                                                          |
| ------------ | -------------------------------------------------------------------------------- |
| `/`          | World canvas: boot terminal (`whoami`) → hello → work → signal + contact          |
| `/apps`      | **Aether** (native desktop, Rust, local index + embeddings) and **Sculk**        |
| `/minecraft` | **CoreSMP** overview, ten Soulbound Maces, glTF viewer, PvP pack                 |

Every route keeps the terrain running and the rail available. `/apps` and
`/minecraft` also carry a slim command dock (`home`, `apps`, `minecraft`,
`help`, `clear`) pinned to the bottom of the viewport.

## The terminal

Type, or tap a pill:

- `whoami` — avatar, bio, hobbies, contact bar, and a live conversion of
  **Cairo 12:00 AM** into the visitor's zone
- `fastfetch` — Arch ASCII, dev environment, and a small Easter egg
- `apps`, `minecraft`, `home` — route navigation
- `help`, `clear`, `ls`

`/` focuses the input from anywhere on the page. Arrow keys walk command
history. Expanded views fade and rise into place.

## Stack

React 19, TypeScript, Vite 7, Tailwind CSS 4, Three.js, React Router 7. Static,
client-routed, deployed to GitHub Pages by GitHub Actions. Type is
**Archivo** (display), **Instrument Serif** (italic accent), and **JetBrains
Mono** (labels), all self-hosted through Fontsource.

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
- **World nodes and their copy** — `src/components/World.tsx` (camera) and
  `src/pages/Home.tsx` (`NODES` coordinates + node content)
- **Terminal behaviour and views** — `src/components/Terminal.tsx`
- **Terrain shader and tiling** — `src/components/Terrain.tsx`
- **Rail navigation** — `src/components/Rail.tsx`
- **Headline cursor engine** — `src/components/HeroType.tsx`
- **Apps copy** — `src/pages/Apps.tsx`
- **Minecraft copy, maces, gallery** — `src/pages/Minecraft.tsx`
- **3D models** — files in `public/models/`, registered in `src/pages/Minecraft.tsx`;
  regenerate with `node scripts/build-models.mjs` (originals in `backups/models/`)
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
