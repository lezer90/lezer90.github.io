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

The design is a real **Material 3 dark scheme** (tonal surface containers, shape
scale, state layers, spring/emphasized motion) wearing an editorial typographic
layer: a giant Archivo headline whose glyphs morph per character under the
cursor, a collapsing left rail, and translucent cells with oversized watermark
glyphs. A cyan/blue accent is used sparingly.

`/` is not a document — it is an **interactive tour** across a flat 2D world
(`src/components/World.tsx`) over a cyan grid that travels with the wheel. Four nodes sit at fixed coordinates and page scroll drives a camera that
pans between them, so scrolling curves left and then right instead of dropping
straight down: welcome → the `whoami` terminal (the tour waits there until the
command runs) → selected work → contact. Content assembles itself as the camera
closes in, and running `whoami` opens a sculk-style bloom inside the terminal.
The opening node is the welcome line, not the terminal.

Routes:

| Route        | Purpose                                                                           |
| ------------ | --------------------------------------------------------------------------------- |
| `/`          | World tour: welcome → boot terminal (`whoami`) → selected work → signal + contact  |
| `/apps`      | **Aether** (Rust desktop file manager / semantic workspace) and **Sculk** (node studio) |
| `/minecraft` | **CoreSMP** overview, ten Soulbound Maces, 3D viewer, PvP pack              |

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
8. **`/minecraft`:** keep CoreSMP (40+ players) and exactly ten maces:
   **Thunder, Speed, Strength, Health, Wind, Inferno, Frost, Void, Wealth,
   Hunter**. Present the maces and plugin as an **overview** — name, role and a
   one-line ability each, plus a short plugin summary. Do not reintroduce a
   power-level ladder, energy costs, or tier gating.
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
  App.tsx                 App shell: grid background, veil, rail, pointer FX, sound
  main.tsx                React root, Fontsource imports, hidden "I use Arch, btw" console line
  styles.css              Tailwind @theme M3 tokens + all component CSS
  data/site.ts            Identity, contact, bio, hobbies, nav
  lib/time.ts             Cairo midnight → local conversion helpers
  lib/viewport.ts         One-shot "element reached the viewport" watcher
  components/
    World.tsx             The 2D canvas: nodes at fixed coords + scroll-driven camera
    GridBG.tsx            2D grid canvas: cursor morph, scroll travel, tilt, ripples
    PointerFX.tsx         Cursor aura, press rings, per-card tilt variables
    Ambience.tsx          Generated room tone + its toggle
    Rail.tsx              Collapsing left rail: nav, live Cairo clock, GitHub
    HeroType.tsx          Per-character Archivo axis morph on cursor proximity
    Terminal.tsx          Terminal, views, contact bar, local time
    CommandLine.tsx       Fixed command dock on /apps and /minecraft
    Footer.tsx            Single-line footer for sub-routes
    Reveal.tsx            Scroll-triggered section entrance
    Counter.tsx           Count-up numerals for the CoreSMP stats
    Icons.tsx             Inline SVGs (GitHub, Modrinth, mail, discord, copy, glyphs…)
    ModelViewer.tsx       Three.js glTF viewer (orbit controls, retry state)
  pages/
    Home.tsx              Hero headline + terminal + bento
    Apps.tsx              Aether + Sculk
    Minecraft.tsx         CoreSMP overview + maces + viewer + pack gallery
public/
  models/{Sword,Mjolnir,Pizza}.glb
  pack/*.webp
  favicon.svg, robots.txt, .nojekyll
scripts/postbuild.mjs     Copies index.html into route folders + 404
scripts/build-models.mjs  Regenerates the three GLB assets (vertex-coloured)
backups/models/           Original GLBs, kept as a reference
.github/workflows/deploy.yml
```

---

## 5. Palette & design tokens

Tokens live in the `@theme` block at the top of `src/styles.css`. Tailwind v4
generates utilities from them (`bg-panel`, `text-accent`, `border-line`, …).

The scheme is a Material 3 dark scheme seeded from cyan. Surface containers run
darkest → lightest; roles map to M3.

| Token | Value | Use |
| ----- | ----- | --- |
| `--color-surface-lowest` | `#04070c` | page background |
| `--color-surface-low` | `#070d14` | rail, code wells |
| `--color-surface` | `#0a131c` | glass cells |
| `--color-surface-high` | `#0f1b26` | raised surfaces |
| `--color-surface-highest` | `#172634` | pressed / avatar fallback |
| `--color-primary` | `#4fdcff` | cyan accent (text, hairlines) |
| `--color-primary-container` | `#19c2ea` | filled accent surfaces |
| `--color-on-primary-container` | `#001824` | text on accent fills |
| `--color-secondary` | `#9fb8ff` | periwinkle secondary |
| `--color-tertiary` | `#86e6d6` | aqua tertiary |
| `--color-error` | `#ffb4ab` | error |

Alias tokens still referenced by components map onto the scheme above:
`--color-base → surface-lowest`, `--color-panel → surface`, `--color-raised →
surface-high`, `--color-line → #182a38`, `--color-bright → #29465b`,
`--color-ink → #e6f1f7`, `--color-dim → #9fb4c3`, `--color-faint → #748b9c`,
`--color-accent → primary`, `--color-accent-soft → #b8f1ff`.

The palette is cyan/blue on near-black. Grid colours are literals at the top of
`GridBG.tsx` (`LINE`, `ACCENT`, `ACCENT_HOT`); keep them in the cyan family.

Shape scale: `--shape-xs 4 / sm 8 / md 12 / lg 16 / xl 28 / full 9999px`.
Motion: `--ease-emphasized / decelerate / accelerate / spring`, `--dur-short 160
/ medium 280 / long 460ms`. State layers: `--state-hover`, `--state-press`,
`--hairline`.

Fonts: `Archivo Variable` (display + sans, wdth & wght axes), `Instrument Serif`
(italic accent), `JetBrains Mono Variable` (mono), imported via Fontsource in
`main.tsx`.

---

## 6. Grid background (`GridBG.tsx`)

A fixed, oversized 2D `<canvas>` behind every route — a cyan grid, not a 3D
scene. No WebGL, no shader, no assets.

- **Geometry:** one canvas at 140vw × 140vh, pulled out by 20% on each side so
  the CSS tilt and mouse pan never expose an edge. Cell size is 54px, 44px
  under 700px wide.
- **Vertices first:** every frame resolves the visible vertex grid once (cursor
  push + live ripples), stores it in a reused `Float32Array`, then draws the
  filled cells and both line directions from that buffer. Do not go back to
  calling the morph per cell — that was 4× the work.
- **Cursor morph:** vertices within 220px lean away from the pointer by up to
  20px, with the force raised to 1.6 so the distortion is local and snappy.
- **Travel:** the grid origin chases `-scrollY * 0.55` (plus the world plane's
  `world:pan` and a slow ±22px sway), eased at 0.12 per frame — the sheet
  visibly moves with the page and never sits still.
- **Tilt:** scroll velocity feeds a damped rotation applied to the canvas as a
  CSS transform (`perspective(1100px) rotateX/rotateY scale(1.25)`), capped at
  14°. Keep it on the element, not in canvas space.
- **Filled cells:** a deterministic hash fills ~4% of cells; cells near the
  cursor get a hotter fill. The pointer also gets a soft radial halo.
- **Ripples:** `pointerdown` pushes `{x,y,born}` into a capped ring
  (`MAX_RIPPLES = 3`); each vertex within a 110px band of the expanding radius is
  pushed outward and the ring itself is stroked as it fades.
- **Guards (do not remove):** DPR capped at 1.5, pause on `visibilitychange`,
  full listener cleanup on unmount, and under `prefers-reduced-motion` the loop
  never starts — one static frame is drawn and re-drawn on scroll with no morph,
  halo, ripple or tilt.

`GridBG` is lazy-loaded in `App.tsx`. Keep the Suspense wrapper.

### Pointer & sound (`PointerFX.tsx`, `Ambience.tsx`)

- `PointerFX` owns the page-wide flourishes: a 460px cyan aura that trails the
  mouse (transform only, opacity gated on first real move), a ring thrown from
  every press, and the per-card `--rx`/`--ry`/`--mx`/`--my` variables that tilt
  `.cell` cards toward the cursor and place their spotlight. Mouse events only
  (`pointerType === "mouse"`), all of it silent under reduced motion.
- `Ambience` is a generated room tone — five detuned oscillators into a swept
  lowpass with a short feedback delay, built on the first click and faded in
  over 1.9s. Nothing is downloaded, nothing autoplays, and the toggle keeps
  `aria-pressed` honest. Do not add a `<audio>` tag or a hosted file.

### The world plane (`World.tsx`)

`/` renders `<World nodes={…} holdAt={1} holdOpen={…} />` instead of a scrolling
document.

- **Nodes** carry `x`/`y` in viewport multiples from the opening node
  (`welcome 0,0 → whoami 1.15,1.1 → work −1.2,2.25 → signal 1.4,3.4`) and are
  placed with `left/top: calc(50% + n * 100%)` inside an absolutely-filled
  `.world`. The zigzag is deliberate: the terminal drifts in from the right,
  work from the bottom-left, signal from the bottom-right.
- **Camera:** progress is `(scrollY - trackTop) / (trackHeight - innerHeight)`.
  Each leg eases `x` with a sine in/out and moves `y` almost linearly, which is
  what makes the travel curved rather than straight down. Targets are damped
  (`1 - e^(-9.5·dt)`, `dt` capped at 0.08) for the scrub feel; a `snap` flag
  skips the damp on the first frame and on focus jumps.
- **Proximity reveal:** each frame the loop writes `--enter` on every `.node`
  (1 at the centre, 0 one leg away, smoothstepped). `.node-in` reads it for
  opacity and a 26px rise, so content assembles itself instead of popping.
- **Hold:** `holdAt={1}` clamps the document to the terminal stop until
  `holdOpen` flips (the terminal reports it through `onRun`). The clamp is a
  soft `scrollTo` in the rAF, not `overflow: hidden`; a focus jump past the hold
  releases it so the keyboard is never trapped. While held the cue reads
  "run whoami to continue".
- **Structure:** `.world-viewport` is `position: fixed; inset: 0` and
  `overflow: hidden`; `.world-track` supplies the document height (460svh,
  400svh ≤620px). The route has no rail, so `.shell-body--bare` drops the rail
  gutter. Never put a transform or filter on `.route` — it would unpin the fixed
  viewport.
- **Focus:** tabbing into a node scrolls the document to that node, so keyboard
  focus is never left offscreen; nodes more than one step away are `inert`.
- **Reduced motion:** the tour still runs, but with no animated travel — the
  camera snaps to the scroll position each frame instead of damping, `--enter`
  is pinned at `1` for every node, the cue does not pulse and nothing fades or
  morphs. Never fall back to a plain stacked document: `--enter` is written by
  the camera loop, so a "static" branch that skips the loop leaves most nodes at
  opacity 0 and the page looks blank.
- **Grid coupling:** the loop dispatches `world:pan` (viewport units) which
  `GridBG.tsx` listens for and turns into extra horizontal travel, so the grid
  slides the other way as the camera moves.

---

## 7. Terminal (`Terminal.tsx`)

A `section.terminal-shell` with a state machine: `home | whoami | fastfetch |
help`.

- **Expanded state** is driven by `data-expanded`. The shell grows to its
  natural height; views mount with a short fade/rise (`.view-in`). There is no
  fixed-height step transition.
- **Commands:** `whoami` / `time` / `contact`, `fastfetch` / `neofetch` / `arch`,
  `apps`, `minecraft`, `home`, `help`, `clear`, `ls`. Unknown input sets a notice.
- **Quick pills:** whoami, fastfetch, apps, minecraft, clear.
- **Input:** `#term-input`, Enter runs, ArrowUp/Down walk history, `/` focuses it
  from anywhere. Autofocus is intentionally avoided so mobile keyboards stay
  closed on load.
- **Opening command:** `<Terminal boot="whoami" />` types that command into the
  real input on mount (instant under reduced motion), shows a "press enter or
  click to execute" button, and cancels on the first keystroke. It is only used
  by the world's terminal node. `onRun(command)` fires on every executed command
  so the tour can release its hold when `whoami` runs.
- **Sculk bloom:** entering the whoami view mounts `<span class="sculk-bloom">`
  inside the shell (clipped by its `overflow: hidden`) and replays it on every
  re-entry via a `burst` key. It is an absolutely-positioned radial + conic vein
  layer, `clip-path: circle()` from the middle outward, settling to a faint
  glow. Shell content sits at `z-index: 1` above it; do not let it reach the
  page background.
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
- **World nodes** (`src/pages/Home.tsx`) — a `useMemo` array of
  `{ id, tag, x, y, className, content }`. Keep the coordinates as they are:
  `welcome (0,0)`, `whoami (1.15,1.1)`, `work (−1.2,2.25)`, `signal (1.4,3.4)`.
  The array must stay referentially stable (only `handleRun` in its deps) — a
  fresh array restarts the camera and snaps the plane. The terminal keeps
  `boot="whoami"` and `onRun={handleRun}`; the signal node reuses `ContactBar`
  from `Terminal.tsx` so email/Discord copy behaviour stays in one place.
- **Maces** (`src/pages/Minecraft.tsx`) — `name`, `role`, `accent`, `ability`.
  Exactly ten, one card each in `.armory`. Keep names and count exact. This is an
  overview: no tier field, no energy cost, no meter.
- **Plugin block** (`02 / plugin`) — a short prose summary plus `pluginFeatures`
  (reroll, tier ii upgrade, withdraw energy, trust system, config-driven) as
  plain chips. Do not rebuild the old ladder / key table.
- **3D models** — `models` maps `{ id, label, file, note }`; `ModelViewer` loads
  from `public/models` through `GLTFLoader`, frames each asset, and offers a
  retry state on WebGL/asset failure. The assets are generated by
  `node scripts/build-models.mjs` (flat-shaded primitives, per-vertex `COLOR_0`,
  no textures). Originals live in `backups/models/`.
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
- **The grid canvas must stay oversized.** It is 140vw × 140vh at -20% offsets
  because it is scaled 1.25× and tilted up to 14°; shrinking it to the viewport
  exposes the page background at the corners while scrolling.
- **Canvas cleanup:** cancel the rAF, remove every window listener, and pause on
  `visibilitychange`. StrictMode mounts effects twice in development.
- **Do not wrap routed content in transforms/perspective.** It changes the
  containing block for fixed/sticky layers.
- **Route transitions animate `opacity` only.** A `transform` or `filter` on
  `.route` captures the fixed `CommandLine` dock inside it and unpins it.
- **Scroll reveals use `lib/viewport.ts`, not `IntersectionObserver`.** A jump
  to the bottom never renders the sections in between, so an observer can leave
  them hidden for good.
- **The world plane is fixed, the track is not.** `.world-viewport` is
  `position: fixed`; its document height comes only from `.world-track`. If the
  track is removed the page cannot scroll at all, and if a transform or filter
  lands on `.route` the viewport unpins and the canvas drifts with the page.
- **Inactive nodes are invisible, not dimmed.** `--enter` is written per frame
  and drives `.node-in` opacity, so nothing else should set node opacity. This
  bit me: a reduced-motion branch that skipped the camera left stale `--enter: 0`
  values behind and the home page looked empty while scrolling. The loop now
  always runs — reduced motion just pins `--enter` at `1` — and `reduced` is read
  synchronously at mount so the first frame never writes a fade.
- **The rail only exists on sub-routes.** `/` renders no rail and
  `.shell-body--bare` drops its gutter; `.world-viewport` is `inset: 0`. Do not
  reintroduce a `--rail` offset for the world viewport or a top-bar offset.
- **`scroll-behavior: smooth` is deliberately absent.** It fights the tour's
  hold clamp and focus jumps, which need instant positioning.
- **The hold is a clamp, not a trap.** `holdAt` scrolls back with `scrollTo` in
  the rAF, and a focus jump past it sets `escaped`, so keyboard users are never
  stuck at the terminal.
- **The expanded terminal can outgrow a short phone.** `.node--term` clamps the
  shell to `86svh` and `.term-body` scrolls inside it — keep its
  `role="region"`/`tabIndex={0}` so axe stays quiet. Over-tall work/signal nodes
  get the short-viewport scroll fallback (≤780px height, ≤700px wide).
- **Looping motion must stay on the compositor.** Animate `transform` /
  `opacity` (as the scroll cue and the cursor aura do), not `background-position`,
  `box-shadow` or filter on large surfaces.
- **Reduced motion is mandatory.** New motion must early-return or render
  statically under `(prefers-reduced-motion: reduce)`; CSS animations must be
  disabled by the existing media block. The tour is the exception in form only:
  it keeps its geometry and becomes instant, because swapping it for a stacked
  document is indistinguishable from a broken page.
- **Bundle:** Three.js is only used by `ModelViewer` now. Keep new 3D imports
  inside the lazy `ModelViewer` path so the terminal paints first.

---

## 12. Verification checklist before commit

1. `npm run typecheck` — zero errors.
2. `npm run build` — zero errors; `[postbuild] wrote /apps, /minecraft and 404.html`.
3. Preview and check `/`, `/apps`, `/minecraft`:
   - no console/page errors,
   - `scrollWidth === innerWidth` at 320 / 375 / 768 / 1024 / 1440 / 1920,
   - the grid canvas draws, leans away from the cursor, travels visibly with the
     wheel, and throws a ring on press,
   - `/` opens on the welcome line; scroll curves to the terminal with `whoami`
     typed, the tour holds there ("run whoami to continue"), and the hint runs it,
   - running it spreads the sculk bloom inside the shell (never past the shell
     edge) and releases the tour; work then arrives from the bottom-left and
     signal from the bottom-right, each landing dead-centre with content faded in,
   - with reduced motion forced, `/` still runs the tour: the same four stops
     land dead-centre, travel is instant rather than damped, no node fades and
     nothing sits at opacity 0,
   - no rail on `/`; rail present on `/apps` and `/minecraft`,
   - terminal pills and typed commands work; `/` focuses input; views fade in,
   - rail opens on hover/focus, highlights the active route, clock ticks, and
     collapses to a horizontal bar ≤900px,
   - avatar loads (or `L90` fallback shows), timezone conversion correct in a
     non-Cairo zone, copy actions work,
   - ten mace cards (names, roles, one-line abilities), a plugin summary with
     five feature chips, viewer canvas on all three tabs, and six pack images on
     `/minecraft` — no ladder, tiers, or energy meters,
   - `/apps` has no `GTK4`/`libadwaita` and keeps `embeddings`,
   - jumping straight to the bottom still reveals every section, and the command
     dock stays pinned to the viewport while scrolling.
4. Run the forbidden-term grep (section 2).
5. Commit with a clear message, push `main`, watch the workflow, verify the three
   live routes return `200`.

---

## 13. Change log (most recent first)

- **Grid background, expressive motion, Discord-first contact.** Replaced the
  Three.js terrain with `GridBG.tsx`: a 2D canvas grid (140vw × 140vh) whose
  vertices lean away from the cursor, that travels with the page at 0.55×, sways
  on its own, tilts with scroll velocity, fills ~4% of its cells, and throws a
  wave from every press. Added `PointerFX.tsx` (cursor aura, press rings,
  per-card tilt/spotlight variables) and `Ambience.tsx` (a generated room tone
  with an `aria-pressed` toggle; nothing is downloaded). Flattened the terminal:
  `--shape-md` shell, `--shape-sm` pills and chips, no traffic lights, one status
  line instead of three `[ ok ]` rows, four pills. Contact now leads with Discord
  as the primary copyable channel, with email/GitHub/Modrinth as secondary chips.
  Cards tilt toward the pointer and light up under it; pills, chips and the
  avatar sit on spring transitions. Reduced motion keeps every layout and drops
  all of the motion.

- **The tour.** `/` is now an interactive tour rather than a document that pans.
  The wireframe terrain consumes wheel distance directly (`scrollTravel` into the
  tile anchors) on top of a faster base drift, so scrolling visibly pushes the
  grid; `world:hold` stops it double-counting while the tour is pinned. Four
  nodes zigzag (`welcome 0,0 → whoami 1.15,1.1 → work −1.2,2.25 → signal
  1.4,3.4`): the welcome line opens the route, the terminal drifts in from the
  right, selected work from the bottom-left, contact from the bottom-right. The
  camera writes `--enter` per node so content fades and rises as it approaches.
  The tour holds at the terminal ("run whoami to continue") until the command
  runs; `Terminal.onRun` reports the executed command and releases it, and the
  whoami view now opens with a sculk bloom — a radial + conic vein layer clipped
  inside the shell — with the profile staggering in after it. `/` drops the rail
  entirely (`shell-body--bare`), `scroll-behavior: smooth` is gone so clamps and
  focus jumps are instant, and over-tall nodes scroll internally on short phones.

- **Reduced motion no longer disables the tour.** The old fallback stacked the
  nodes in flow and never ran the camera loop, which left `--enter: 0` on three
  of the four nodes — visitors with "reduce animations" on saw a page that
  scrolled past nothing. `reduced` is now read synchronously at mount, the loop
  always runs, travel is instant instead of damped, `--enter` is pinned at `1`,
  and CSS guarantees `.node-in` never sits hidden under the media query.

- **The world plane.** `/` is no longer a document. `World.tsx` pins four nodes
  at fixed 2D coordinates (`boot 0,0 → hello 1,1 → work 0,2 → signal 1.5,2.25`)
  inside a fixed, clipped viewport, and a scroll-driven camera pans between them
  — horizontal travel eased per leg, vertical travel linear — so the page moves
  diagonally as you scroll. Damped follow, dead-centre landings, a `world:pan`
  event that drifts and rolls the terrain camera, focus-driven camera jumps, and
  `inert` nodes beyond one step. The route now opens on the terminal: `whoami`
  types itself into the real input and a "press enter or click to execute" hint
  runs it, revealing the whoami view (timezone + contact bar intact). The hero
  and work bento became canvas nodes, and the contact node reuses `ContactBar`.
  Reduced motion stacks the nodes in plain document flow with no camera at all.
  The terminal shell clamps to `86svh` and scrolls its log internally so the
  expanded view fits a phone.

- **Cyan/blue re-theme, live terrain, remade models.** Re-seeded the M3 scheme
  from ember to cyan (`#4fdcff` primary) with charcoal-blue surface containers;
  veil, scrollbar, and `theme-color` moved with it. Terrain recoloured to
  deep blue → cyan → pale aqua and made genuinely interactive: window scroll
  feeds a decaying speed boost and a `uScroll` uniform, and `pointerdown`
  raycasts onto the ground plane to spawn capped, shader-driven ripples that
  lift and light the sheet. `/minecraft` reduced to an overview — ten mace cards
  (`name/role/ability`, no tiers, costs, or ladder) and a short plugin summary —
  in a two-column armory that staggers in. Rebuilt `Sword`, `Mjolnir`, and
  `Pizza` as flat-shaded, vertex-coloured low-poly assets via
  `scripts/build-models.mjs`; originals preserved in `backups/models/`.
  Widened the canvas (1720px max, 96svh hero), added smooth page-head stagger,
  stat stagger, glyph drift, and smooth scroll. Reduced-motion still forces a
  single static terrain frame and disables every animation.

- **Material 3 redesign.** Replaced the terminal-first shell with a real M3 dark
  scheme seeded from ember: tonal surface containers, a shape scale, state
  layers, and spring/emphasized easing defined as CSS custom properties. Added
  `Rail.tsx` (collapsing left rail, live Cairo clock, GitHub, horizontal bar
  ≤900px) and `HeroType.tsx` (per-character Archivo wdth/wght morph under the
  cursor). Home is now a centered hero + a 12-column bento of translucent cells
  with oversized watermark glyphs and one accent cell. `/apps` and `/minecraft`
  moved to the same bento. Removed the retro overlay layer (`Atmosphere`,
  `Scramble`, `Ticker`, `Nav`): no CRT scanlines, cursor spotlight,
  glitch/scramble, marquee, or gradient-title caret. Fonts switched to Archivo +
  Instrument Serif + JetBrains Mono via Fontsource. Verified zero console errors
  and no overflow 320–1920.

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
