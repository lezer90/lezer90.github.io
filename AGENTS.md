# AGENTS.md

Guidance for anyone (human or automated) editing this repository. Read this
before touching a file. It records the current design, the rules, and the
mistakes already made here.

---

## 1. What this is

A single-page portfolio for **Lezer90** (`lezer90yt`) built with React 19,
TypeScript, Vite 7, Tailwind CSS 4, React Router 7, and Three.js. Static,
client-routed, deployed to GitHub Pages via GitHub Actions.

**Live:** https://lezer90.github.io
**Repo:** https://github.com/lezer90/lezer90.github.io
**Deploys from:** pushes to `main` (`.github/workflows/deploy.yml`).

The design is terminal-first: a glass shell window centered over a full-viewport
wireframe terrain. It is deliberately sparse — no card grids, no marketing
sections.

Routes:

| Route        | Purpose                                                                           |
| ------------ | --------------------------------------------------------------------------------- |
| `/`          | Terminal: whoami, fastfetch, quick command pills, live Cairo → local time          |
| `/apps`      | **Aether** (Rust desktop file manager / semantic workspace) and **Sculk** (node studio) |
| `/minecraft` | **CoreSMP**, 0–10 Energy, Tier I/II, ten Soulbound Maces, 3D viewer, PvP pack     |

---

## 2. Non-negotiable rules

1. **No mentions of AI, LLMs, prompts, "vibe coding", ChatGPT, Copilot, or
   generative tooling** anywhere — copy, `<title>`, meta tags, comments, alt
   text, file names, or commit messages.
2. **Identity:** brand is **Lezer90**; handle/social is **`lezer90yt`**.
3. **Email:** `lezerio.90.anas@gmail.com` (in `src/data/site.ts`).
4. **Discord:** rendered as a copyable `lezer90yt` handle. **Never** link a
   CoreSMP invite URL.
5. **Linux presence** stays on the main page (the terminal `fastfetch` view and
   the hidden console line in `src/main.tsx`). Do not add a `/linux` route.
6. **Timezone widget:** converts **Cairo 12:00 AM (EET/EEST)** into the visitor's
   local zone inside the expanded `whoami` view. Keep that behaviour.
7. **`/apps` Aether copy:** native desktop file manager and semantic workspace
   built with **Rust + local indexing/embeddings**. **Never mention GTK4 or
   libadwaita.**
8. **`/minecraft`:** keep CoreSMP (40+ players), the **0–10 Energy System**,
   **Tier I / Tier II**, and exactly ten maces: **Thunder, Speed, Strength,
   Health, Wind, Inferno, Frost, Void, Wealth, Hunter**.
9. **3D viewer:** keep `public/models/Sword.glb`, `Mjolnir.glb`, and `Pizza.glb`
   wired up. The Mjolnir label must read cleanly as **Mjolnir**.
10. **PvP Resource Pack:** keep
    `https://modrinth.com/resourcepack/lezer90s-pvp-resourcepack` linked on
    `/minecraft` (and Modrinth in the footer).

Verify rule 1 before committing:

```bash
grep -rniE "\b(ai|llm|vibe|prompt|chatgpt|copilot|generative)\b" src index.html README.md .github
```

---

## 3. Commands

```bash
npm install          # deps
npm run dev          # Vite dev server
npm run typecheck    # tsc --noEmit
npm run build        # typecheck + vite build + scripts/postbuild.mjs
npm run preview      # serve dist/
```

`npm run build` MUST pass with zero TypeScript and bundler errors before any
commit.

**Postbuild routing:** `scripts/postbuild.mjs` copies `dist/index.html` into
`dist/apps/index.html`, `dist/minecraft/index.html`, and `dist/404.html`. This is
what makes direct visits and refreshes on GitHub Pages work. Do not remove it.

---

## 4. Directory map

```
src/
  App.tsx                 App shell: terrain, veil, atmosphere, nav, lazy routes
  main.tsx                React root, fonts, hidden "I use Arch, btw" console line
  styles.css              Tailwind @theme tokens + all component CSS
  data/site.ts            Identity, contact, bio, hobbies, nav
  lib/time.ts             Cairo midnight → local conversion helpers
  lib/viewport.ts         One-shot "element reached the viewport" watcher
  components/
    Terrain.tsx           Three.js wireframe terrain (tiled, shader-driven)
    Terminal.tsx          Centerpiece terminal, views, contact bar, local time
    CommandLine.tsx       Fixed command dock on /apps and /minecraft
    Nav.tsx               Top navigation, live Cairo clock
    Footer.tsx            Single-line footer for sub-routes
    Atmosphere.tsx        CRT overlay, cursor spotlight, scroll bar, route wipe
    Reveal.tsx            Scroll-triggered section entrance
    Counter.tsx           Count-up numerals for the CoreSMP stats
    Ticker.tsx            Looping marquee strip
    Scramble.tsx          Glyph decode for short labels
    Icons.tsx             Inline SVGs (GitHub, Modrinth, mail, discord, copy…)
    ModelViewer.tsx       Three.js glTF viewer (orbit controls, retry state)
  pages/
    Home.tsx              Stage + terminal
    Apps.tsx              Aether + Sculk
    Minecraft.tsx         CoreSMP + maces + viewer + pack gallery
public/
  models/{Sword,Mjolnir,Pizza}.glb
  pack/*.webp
  favicon.svg, robots.txt, .nojekyll
scripts/postbuild.mjs     Copies index.html into route folders + 404
.github/workflows/deploy.yml
```

---

## 5. Palette & design tokens

Tokens live in the `@theme` block at the top of `src/styles.css`. Tailwind v4
generates utilities from them (`bg-panel`, `text-accent`, `border-line`, …).

| Token | Value | Use |
| ----- | ----- | --- |
| `--color-base` | `#05090f` | deep charcoal-navy page |
| `--color-panel` | `#0a121c` | glass panels |
| `--color-raised` | `#0e1b27` | hover surfaces |
| `--color-line` | `#16242f` | hairlines |
| `--color-bright` | `#24404f` | strong borders |
| `--color-ink` | `#e9f4f6` | primary text |
| `--color-dim` | `#9db1bd` | body text |
| `--color-faint` | `#69818f` | meta text (passes 4.5:1 on base/panel) |
| `--color-accent` | `#38e0c8` | teal primary accent |
| `--color-accent-soft` | `#a8fff2` | light accent |
| `--color-cyan` | `#4cc9f0` | cyan secondary |
| `--color-blue` | `#6b8cff` | deep-blue tertiary |

The palette is cyan / teal / deep blue on deep charcoal-navy. Terrain shader
colours are literals in `Terrain.tsx`; keep their channels in this family.

Fonts: `Space Grotesk Variable` (display), `Inter Variable` (sans),
`JetBrains Mono Variable` (mono), imported in `main.tsx`.

---

## 6. Terrain background (`Terrain.tsx`)

A fixed, full-viewport `<canvas>` behind every route.

- **Geometry:** one shared `LineSegments` grid built from `aGrid` attributes; the
  vertex shader computes X/Z positions and a periodic height field. Three tiles
  of the same geometry are spaced one depth-length apart along Z.
- **Scrolling:** tile anchors advance toward the camera. A tile is recycled only
  after it has fully passed the camera (`anchor - DEPTH > CAM_Z + 8`), then moved
  back by `DEPTH * TILES`. Initial anchors start at `CAM_Z + 6`, so the near
  foreground is covered from the first frame. Do not reset individual rows or
  snap an anchor early — that pops.
- **Seamless heights:** the height function is periodic in Z with period `DEPTH`
  (frequencies are multiples of `TAU / DEPTH`). Keep it periodic or the tiling
  will show seams.
- **Look:** additive blending, depth fade, fog uniforms, depthWrite off. Lines
  are 1px; colours transition deep blue → cyan → teal with height.
- **Input:** mouse pointer only (`pointerType === "mouse"`), damped camera offset
  and look target. Touch devices stay still.
- **Guards (do not remove):** DPR capped (1.25 mobile / 1.5 desktop), `dt`
  clamped to 0.05, pause on `visibilitychange`, static single frame under
  `prefers-reduced-motion` (with a live media-query listener), full disposal on
  unmount.

`Terrain` is lazy-loaded in `App.tsx` so the terminal paints before Three.js
finishes downloading. Keep the Suspense wrapper.

---

## 7. Terminal (`Terminal.tsx`)

A `section.terminal-shell` with a state machine: `home | whoami | fastfetch |
help`.

- **Expanded state** is driven by `data-expanded`. Width/height transitions use
  `steps()` in CSS for a stepped pixel resize. A keyed `.term-scanline` element
  replays a scan line per expansion, and views mount with a stepped clip
  (`.view-in`).
- **Commands:** `whoami` / `time` / `contact`, `fastfetch` / `neofetch` / `arch`,
  `apps`, `minecraft`, `home`, `help`, `clear`, `ls`. Unknown input sets a notice.
- **Quick pills:** whoami, fastfetch, apps, minecraft, clear.
- **Input:** `#term-input`, Enter runs, ArrowUp/Down walk history, `/` focuses it
  from anywhere. Autofocus is intentionally avoided so mobile keyboards stay
  closed on load.
- **Whoami view:** avatar from `https://github.com/Lezer90.png` layered on a
  styled `L90` monogram, so a blocked/offline image still looks intentional. Bio,
  hobbies, timezone block, then the contact bar pinned to the bottom center.
- **Contact bar:** email (mailto + copy), Discord handle (copy only), GitHub and
  Modrinth links. Copy feedback is announced via a polite status region.
- **Expand click target:** clicking empty shell space focuses the input; clicks
  on links/buttons/inputs are ignored.

`CommandLine.tsx` is the fixed bottom dock on sub-routes. It accepts `home`,
`apps`, `minecraft`, `help`, and `clear`, and resets on route change.

---

## 8. Timezone (`lib/time.ts`, whoami view)

- Cairo is the anchor: `Africa/Cairo`.
- `zonedMidnight(now, CAIRO)` returns the UTC instant of the current Cairo
  calendar day's midnight; `formatTime` renders it in the visitor's zone
  (`Intl.DateTimeFormat().resolvedOptions().timeZone`).
- The block reads **"My 12:00 AM is your {local}"**, shows `Africa/Cairo · EET /
  EEST`, and a `prev day` / `next day` chip when the calendar date differs.
- A live row shows both clocks; it updates once a second inside its own
  component so the rest of the terminal does not re-render.

Verify with a pinned browser timezone if you change the logic:

```js
const ctx = await browser.newContext({ timezoneId: "America/New_York" });
// Cairo 12:00 AM should read 5:00 PM (prev day) in winter.
```

---

## 9. Content model

- **`src/data/site.ts`** — single source of truth for name, handle, email,
  GitHub, Modrinth, Discord, bio, hobbies, nav.
- **Maces** (`src/pages/Minecraft.tsx`) — `name`, `role`, `accent`, `tier` (`I` /
  `II`), `cost` (1–10), `ability`. The meter renders exactly `cost` lit cells of
  ten. Keep names and count exact.
- **Plugin block** (`02 / plugin`) — `energySteps` is the ladder: `0` broken, `1`
  shattered, `2–4` waking, `5` pristine (the filled baseline stop), `6–10`
  boosted. `abilityKeys` stays `rmb` / `⇧ rmb` / `f`, and `pluginFeatures` stays
  reroll, tier ii upgrade, withdraw energy, trust system, config-driven.
- **3D models** — `models` maps `{ id, label, file, note }`; `ModelViewer` loads
  from `public/models` through `GLTFLoader`, frames each asset, and offers a
  retry state on WebGL/asset failure.
- **Pack gallery** — `gallery` in `Minecraft.tsx` points at `public/pack/`; the
  CTA links to `site.modrinth`.

---

## 10. Build, routing & deployment

- `vite.config.ts` sets `base: "/"` (root Pages site).
- `package.json` `homepage` is `https://lezer90.github.io`.
- `scripts/postbuild.mjs` writes the static route entries + `404.html`.
- `public/.nojekyll` keeps underscore paths working.
- Pages source is **GitHub Actions**. The workflow typechecks, builds, uploads
  `dist/`, and deploys.

After pushing:

```bash
gh run list --workflow "Deploy to GitHub Pages" --limit 1
for p in "" apps minecraft; do curl -sL -o /dev/null -w "/$p -> %{http_code}\n" "https://lezer90.github.io/$p"; done
```

---

## 11. Known traps (learned the hard way)

- **`text-base` is a colour in this theme.** Tailwind v4 resolves `text-base`
  against `--color-base` and emits `color: var(--color-base)`. Use `text-[16px]`
  for size. Any `text-*` matching a `--color-*` token is a colour.
- **Scrollable `<pre>` / regions need `tabIndex={0}`** plus `role="region"` and
  an `aria-label`, or axe flags `scrollable-region-focusable`.
- **Touch targets:** pills, chips, and viewer buttons are at least ~2.1rem tall;
  keep them ≥ 24px, ideally 36px+.
- **Low-contrast small text:** `--color-faint` passes on base/panel; do not stack
  extra alpha below 0.8 on top of it. Placeholders use full-opacity
  `--color-faint`.
- **Mobile input zoom:** inputs use 16px at `max-width: 640px`.
- **Mobile horizontal overflow:** check
  `document.documentElement.scrollWidth === window.innerWidth` at 320/375/768/
  1024/1440/1920 on all routes. Wide ASCII and `<pre>` blocks must scroll inside
  their own box (`overflow-x: auto`, `max-width: 100%`).
- **Terrain near-edge gap:** initialize tile anchors at `CAM_Z + 6`. Starting at
  0 leaves the unit between the camera and the sheet unpainted, which empties the
  bottom of the frame.
- **Terrain periodicity:** height waves must be multiples of `TAU / DEPTH`, both
  for seamlessness and for recycling to be invisible.
- **Three.js cleanup:** effects must cancel rAF, disconnect observers, remove the
  canvas, dispose geometry/material/textures/renderer. StrictMode mounts twice in
  development.
- **Do not wrap routed content in transforms/perspective.** It changes the
  containing block for fixed/sticky layers.
- **Route transitions animate `opacity` only.** A `transform` or `filter` on
  `.route` captures the fixed `CommandLine` dock inside it and unpins it.
- **Scroll reveals use `lib/viewport.ts`, not `IntersectionObserver`.** A jump
  to the bottom never renders the sections in between, so an observer can leave
  them hidden for good.
- **Looping motion must stay on the compositor.** Animate `transform` /
  `opacity` (as `.term-sheen`, the ticker and the energy cells do), not
  `background-position`, `box-shadow` or filter on large surfaces.
- **Reduced motion is mandatory.** New motion must early-return or render
  statically under `(prefers-reduced-motion: reduce)`; CSS animations must be
  disabled by the existing media block.
- **Bundle:** Three.js is a separate lazy chunk. Keep new 3D imports inside the
  lazy `Terrain`/`ModelViewer` path so the terminal paints first.

---

## 12. Verification checklist before commit

1. `npm run typecheck` — zero errors.
2. `npm run build` — zero errors; `[postbuild] wrote /apps, /minecraft and 404.html`.
3. Preview and check `/`, `/apps`, `/minecraft`:
   - no console/page errors,
   - `scrollWidth === innerWidth` at 320 / 375 / 768 / 1024 / 1440 / 1920,
   - terrain canvas draws and recycles smoothly (no popping),
   - terminal pills and typed commands work; `/` focuses input; stepped expansion,
   - avatar loads (or `L90` fallback shows), timezone conversion correct in a
     non-Cairo zone, copy actions work,
   - ten mace names, energy meter, tiers, viewer canvas, and pack images on
     `/minecraft`,
   - `/apps` has no `GTK4`/`libadwaita` and keeps `embeddings`,
   - jumping straight to the bottom still reveals every section, and the command
     dock stays pinned to the viewport while scrolling.
4. Run the forbidden-term grep (section 2).
5. Commit with a clear message, push `main`, watch the workflow, verify the three
   live routes return `200`.

---

## 13. Change log (most recent first)

- **CoreSMP plugin block.** `/minecraft` now states the real plugin rules in one
  short section: a five-stop energy ladder (0 broken → 5 pristine → 10 boosted),
  the pedestal repair cost, tier one/II in a line each, the three activation
  keys, and the five feature chips. Shapes are expressive — asymmetric radii that
  morph on hover, spring easing, staggered pops — without leaving the palette.

- **Motion and atmosphere pass.** The shell now carries a CRT overlay (scanline
  flicker, slow sweep, vignette), a cursor spotlight, a scroll progress bar and a
  per-route scan wipe, with stars and a horizon glow layered into the veil. The
  terrain scrolls faster, sits farther out and uses fewer, dimmer lines with a
  travelling height drift. Pages gained scroll reveals, count-up stats, a marquee
  ticker, gradient title sweeps, staggered terminal/fastfetch rows, glitch and
  sheen hovers, pulsing energy cells and a hover-lit mace list. All of it stops
  under `prefers-reduced-motion`.

- **Terminal + wireframe terrain remake.** Replaced the dossier layout with a
  centered glass terminal over a shader-driven Three.js topographic grid. Added
  stepped pixel expansion, `whoami` with GitHub avatar + monogram fallback,
  Cairo-midnight timezone readout, centered contact bar, `fastfetch` Arch
  readout, and a fixed command dock for sub-routes. Reduced the palette to
  charcoal-navy with teal/cyan wireframes, lazy-loaded Three.js, and verified no
  overflow 320–1920 and zero console errors on all routes.
