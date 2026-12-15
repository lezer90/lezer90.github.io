# Lezer90 — Portfolio

A dark, editorially-typographic portfolio for **Lezer90**. It is built on a real
Material 3 dark scheme — tonal surface containers, a shape scale, state layers,
and spring/emphasized motion curves — rather than a costume of one.

The site is an interactive tour, not a page. `/` opens on a flat 2D world: four
nodes fixed at coordinates, with page scroll driving a camera that pans between
them. Because horizontal travel is eased while vertical travel tracks the wheel,
scrolling curves left and then right — you travel across the canvas rather than
down a document. It opens on a welcome line, waits at a terminal with `whoami`
already typed until you run it, then releases you into selected work and a
contact card; content fades and rises as the camera approaches.

Behind everything, a cyan grid answers the pointer: vertices lean away from the
cursor, the sheet **travels with your scroll**, tilts with your scroll speed,
sways on its own, and throws a wave from every press. Running `whoami` spreads a
sculk bloom inside the terminal shell, and the profile assembles out of it.

The whole page answers touches too — cards tilt toward the cursor and light up
under it, pills and links settle on springs, a soft aura trails the mouse, and a
press anywhere rings outward. A small toggle in the corner fades in a generated
room tone: five detuned voices through a swept lowpass, nothing downloaded.

The hero headline's Archivo glyphs respond to the cursor: each character's width
and weight axes are driven independently, so letters squash and thicken as the
pointer closes in.

Sub-routes carry a collapsing left rail with navigation, a live Cairo clock, and
outbound links; it opens on hover or focus and becomes a horizontal bar on small
screens. The home tour has no rail at all. Under `prefers-reduced-motion` the
tour still runs — it simply stops animating: the camera tracks the wheel
directly instead of easing toward it, and content never fades in or out.

## Routes

| Route        | Content                                                                          |
| ------------ | -------------------------------------------------------------------------------- |
| `/`          | World tour: welcome → boot terminal (`whoami`) → selected work → contact          |
| `/apps`      | **Aether** (native desktop, Rust, local index + embeddings) and **Sculk**        |
| `/minecraft` | **CoreSMP** overview, ten Soulbound Maces, glTF viewer, PvP pack                 |

Every route keeps the grid running. `/apps` and `/minecraft` add the rail and
a slim command dock (`home`, `apps`, `minecraft`, `help`, `clear`) pinned to the
bottom of the viewport.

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
- **World nodes and their copy** — `src/components/World.tsx` (camera, hold,
  proximity reveal) and `src/pages/Home.tsx` (node coordinates + content)
- **Terminal behaviour and views** — `src/components/Terminal.tsx`
- **Grid background** — `src/components/GridBG.tsx` (colours at the top)
- **Cursor aura, press rings, card tilt** — `src/components/PointerFX.tsx`
- **Room tone + its toggle** — `src/components/Ambience.tsx`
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
