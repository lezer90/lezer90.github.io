# Lezer90 — Portfolio

A dark, terminal-adjacent personal portfolio for **Lezer90**: native Linux
software, web applications, Minecraft systems, 3D assets, and the PvP resource
pack.

Built with React, TypeScript, Vite, Tailwind CSS, Lenis, and Three.js. Static,
client-routed, and deployed to GitHub Pages with a small SPA fallback.

## Routes

| Route        | Content                                                                 |
| ------------ | ----------------------------------------------------------------------- |
| `/`          | Dossier masthead, identity, three-track index, method, manifest, contact |
| `/apps`      | Aether (Rust · local index · embeddings) and Sculk (React · TS · Vite · Tailwind) |
| `/minecraft` | CoreSMP operations, ten Soulbound Maces (0–10 energy, Tier I/II), 3D viewer, PvP pack |

Every route carries a fixed **command dock** at the bottom: a real shell
that runs `help`, `ls`, `open apps`, `open minecraft`, `time`, `whoami`,
`contact`, `arch`, and `clear`. It is optional — scrolling and links work the
same — but it is the site's signature.

The layout uses diagonal scroll-linked drifts rather than a flat vertical
stack. A fixed canvas renders an angled grid that warps toward the pointer,
layered with drifting nodes, dust, pointer trails, scroll streaks, and click
ripples. The palette is cyan / teal / deep blue on deep charcoal-navy surfaces;
a HUD reports scroll depth, UTC time, pointer position, velocity, and particle
count.


`dist/index.html` is copied into `dist/apps/index.html`, `dist/minecraft/index.html`,
and `dist/404.html` after the build. Direct visits and refreshes on `/apps` and
`/minecraft` therefore resolve to a static entry, and unknown paths still land
on the app's fallback route.

## Local development

```bash
npm install
npm run dev
```

```bash
npm run typecheck   # tsc --noEmit
npm run build       # typecheck + production bundle + 404 fallback
npm run preview     # serve the production build
```

## Editing content

- **Links, handle, email, navigation** — `src/data/site.ts`
- **Home copy and sections** — `src/pages/Home.tsx`
- **App projects** — `src/pages/Apps.tsx`
- **Minecraft sections** — `src/pages/Minecraft.tsx`
- **3D models** — add `.glb` files to `public/models/` and register them in the
  `models` array in `src/pages/Minecraft.tsx`
- **Pack screenshots** — add images to `public/pack/` and update the `gallery`
  array in `src/pages/Minecraft.tsx`
- **Design tokens and global styles** — `src/styles.css`

The handle and contact points live in `src/data/site.ts`. The contact address
is `lezerio.90.anas@gmail.com`. Discord is presented as a copyable `lezer90yt`
handle, not an invite link. The home hero carries a live timezone widget that
converts **Cairo 12:00 AM (EET/EEST)** into the visitor's local zone, with a
region switcher and a live `now` mode.

See `AGENTS.md` for the full architecture, motion system, palette tokens, and
rules an editor must respect before changing anything.


## The hidden terminal

Type `arch` anywhere on the site (or click the small `guest@arch ~ % arch`
line in the footer) to open the terminal. It supports a handful of commands
including `neofetch`, `pacman`, `uname -a`, and `exit`. The same terminal is
also embedded and interactive in the hero.

## 3D viewer

`ModelViewer` loads local glTF assets with `GLTFLoader`, fits each model to a
studio stage, and renders with ACES tone mapping, a soft shadow plane, a grid
floor, and damped orbit controls. Models can be switched with the tabs,
auto-rotation toggled, and the camera reset. WebGL failure and broken assets fall
back to a retry state instead of a blank canvas.

## Deployment

The workflow at `.github/workflows/deploy.yml` runs typecheck and build, then
publishes `dist/` to GitHub Pages on every push to `main`.

1. The repository is intended to live at `lezer90/lezer90.github.io`, which
   serves the site at `https://lezer90.github.io/` (hence `base: "/"` in
   `vite.config.ts`).
2. In the repository settings, set **Pages → Build and deployment → Source** to
   **GitHub Actions** if it is not selected automatically.
3. Push to `main` and watch the **Deploy to GitHub Pages** workflow.

If you deploy to a project repository instead (for example
`lezer90/portfolio`), change `base` in `vite.config.ts` to
`"/portfolio/"` and update `homepage` in `package.json`.

## License

Site source is provided as-is for Lezer90's portfolio. Minecraft assets,
resource-pack screenshots, and model files remain the property of their
respective creators.
