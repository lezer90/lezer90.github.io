# Lezer90 — Portfolio

A dark, editorially-typographic portfolio for **Lezer90**. It is built on a real
Material 3 dark scheme — tonal surface containers, a shape scale, state layers,
and spring/emphasized motion curves — rather than a costume of one.

The site is an interactive tour, not a page. `/` opens on a flat 2D world: four
nodes fixed at coordinates, with page scroll driving a camera that pans between
them. Because horizontal travel is eased while vertical travel tracks the wheel,
scrolling curves left and then right — you travel across the canvas rather than
down a document. It opens on a random greeting — "Hello wayfarer," today, one of
fifteen picked per visit, one masked line per
phrase, assembling itself — then curves to a terminal window that types `whoami`
in as you arrive and holds you there until you run it. The window then breaks
apart — the bar, the shell line and the body fly off — and the profile
lands in the space it gave up as a bento: identity, a round accent tile you can
click, roles, the statement, a filled status card and the Cairo clock. The tour
releases you into selected work and a contact card. Content fades and rises as
the camera approaches.

Behind everything, a grid answers the pointer and travels with the page. Geometry
is morphed directly from the cursor each frame, so the lattice bends exactly under
it, the lines inside its reach brighten through a soft radial pool with no hard
edge, and intersections swell and settle back as it moves on. Scrolling lifts the whole sheet and slides it sideways — on the
tour the sideways leg follows the camera, so the field swings one way toward the
terminal and back the other way toward selected work, chasing the wheel on an ease
so the background moves diagonally and continuously rather than stepping. A click
throws a short burst of sparks out of the pointer, on a layer above everything
else on the page. The sheet itself is never
wrapped or repeated — its lines carry a slow sheen and its filled cells keep their
place — so every scroll position looks different and the travel reads as depth
rather than wallpaper. The grid sleeps the moment nothing is moving.

The headline answers the pointer with the opposite force: each glyph near the
cursor leans toward it, swells like a lens passing over set type, and lifts toward
the accent, then settles back.

A quiet background bed can be switched on from the corner toggle, or from above
the command dock on sub-routes. It is a synthesised ambient pad rather than a
download, it starts only after a real press (browsers block audio before that),
and the choice is remembered between visits.

Sub-routes carry a collapsing left rail with navigation, a live Cairo clock, and
outbound links; it opens on hover or focus and becomes a horizontal bar on small
screens. The home tour has no rail at all. Under `prefers-reduced-motion` the
tour still runs — it simply stops animating: the camera tracks the wheel
directly instead of easing toward it, and content never fades in or out.

## Routes

| Route        | Content                                                                          |
| ------------ | -------------------------------------------------------------------------------- |
| `/`          | World tour: hello → terminal (`whoami`, holds here) → selected work → contact    |
| `/apps`      | **Aether** (native desktop, Rust, local index + embeddings), **Sculk**, services |
| `/minecraft` | **CoreSMP** overview, ten Soulbound Maces, commissions, glTF viewer, PvP pack    |

Every route keeps the grid running. `/apps` and `/minecraft` add the rail and
a slim command dock (`home`, `apps`, `minecraft`, `help`, `clear`) pinned to the
bottom of the viewport.

## The terminal

A window on its own stop, with a title bar and one bash shell line
(`guest@lezerium-arch:~$`).
There is no heading in it — the headline lives in the stop before. As the camera
approaches, `whoami` types itself in (and un-types if you scroll back); press
Enter or click the window to run it.
The profile flies out around the window as five cards — identity, role, about,
status, and a live conversion of **Cairo 12:00 AM** into the visitor's zone —
one ring crosses the background grid, and scrolling carries on to the next stop.
Each card shares one quiet accent for its hairline and label tick, so the ring
reads as a single sheet cut into five rather than five tinted boxes. There is
nothing to close. Contact details live in the final
stop, not the terminal.

`whoami` is the only command. Other routes are reached from the work cards on
the tour, and from the rail and command dock on the sub-routes.

## Contact

The last stop leads with Discord as a filled button — one click copies
`lezer90yt` — with email, GitHub and Modrinth as tonal tiles beside it. The email
tile wraps rather than truncating, and each channel is a single tap target.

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

- **Identity, contact, bio, hobbies, services** — `src/data/site.ts`
- **World nodes and their copy** — `src/components/World.tsx` (camera, hold,
  proximity reveal) and `src/pages/Home.tsx` (node coordinates + content)
- **Terminal behaviour and profile cards** — `src/components/Terminal.tsx`
- **Grid background** — `src/components/GridBG.tsx` (spacing, reach, bend,
  pulse constants and colour at the top)
- **Rail navigation** — `src/components/Rail.tsx`
- **Apps copy** — `src/pages/Apps.tsx`
- **Services copy** — the `services` array in `src/data/site.ts`; the home work
  stop indexes every entry, `/apps` shows the web ones and `/minecraft` the
  game ones
- **Minecraft copy, maces, gallery** — `src/pages/Minecraft.tsx`
- **3D models** — files in `public/models/`, registered in `src/pages/Minecraft.tsx`.
  These are hand-built assets: edit or replace them directly rather than
  regenerating them.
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
