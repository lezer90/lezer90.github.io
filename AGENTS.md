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
scale, state layers, spring/emphasized motion) with an editorial typographic
layer and one live surface: a grid that bends around the cursor. A cyan/blue
accent is used sparingly.

`/` is not a document — it is an **interactive tour** across a flat 2D world
(`src/components/World.tsx`) over that grid. Four nodes sit at fixed coordinates
and page scroll drives a camera that pans between them, so scrolling curves left
and then right instead of dropping straight down:

1. **hello** — the headline, one masked line per phrase, centred.
2. **whoami** — a terminal window on its own. The command types itself in as the
   camera approaches, the tour holds there until it runs, and then the window
   breaks apart into a bento of six pieces (identity, an accent tile, roles, the
   statement, status, and the Cairo clock). There is no heading in it.
3. **selected work**
4. **signal** + contact

Content assembles itself as the camera closes in.

Routes:

| Route        | Purpose                                                                           |
| ------------ | --------------------------------------------------------------------------------- |
| `/`          | World tour: hello → terminal (`whoami`, holds here) → selected work → signal       |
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
5. **Linux presence** stays on the main page (the hidden console line in
   `src/main.tsx` and the Arch/Hyprland rows in the stack list). Do not add a
   `/linux` route.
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
9. **3D viewer:** keep `public/models/Sword.glb`, `Mjolnir.glb` and `Pizza.glb`
   wired up. They are hand-built assets — replace the files, do not regenerate
   them. The Mjolnir label must read cleanly as **Mjolnir**. The fourth tab is the
   Poseidon's Trident recording (`clip`), kept alongside them.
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
  App.tsx                 App shell: dot-field background, veil, rail, routes
  main.tsx                React root, Fontsource imports, hidden "I use Arch, btw" console line
  styles.css              Tailwind @theme M3 tokens + all component CSS
  data/site.ts            Identity, contact, bio, hobbies, nav, services
  lib/time.ts             Cairo midnight → local conversion helpers
  lib/viewport.ts         One-shot "element reached the viewport" watcher
  lib/camera.ts           Shared tour camera position, so the grid can follow the pan
  components/
    World.tsx             The 2D canvas: nodes at fixed coords + scroll-driven camera
    GridBG.tsx            Grid canvas: cursor bend, filled cells, scroll travel, pulse, sleeps at rest
    IntroTitle.tsx        The opening headline, bent glyph by glyph from the pointer
    Rail.tsx              Collapsing left rail: nav, live Cairo clock, GitHub
    Terminal.tsx          The whoami window, the profile cards, the contact bar
    CommandLine.tsx       Fixed command dock on /apps and /minecraft
    Footer.tsx            Single-line footer for sub-routes
    Reveal.tsx            Scroll-triggered section entrance
    Sparks.tsx            Press sparks on their own top layer (own canvas, z 70)
    Music.tsx             Synthesised ambient bed + the corner sound toggle
    Counter.tsx           Count-up numerals for the CoreSMP stats
    Icons.tsx             Inline SVGs (GitHub, Modrinth, mail, discord, copy, glyphs…)
    ModelViewer.tsx       Three.js glTF viewer (orbit controls, retry state)
  pages/
    Home.tsx              Tour nodes: hello, terminal, work (services strip), signal
    Apps.tsx              Aether + Sculk + web/software services
    Minecraft.tsx         CoreSMP overview + maces + commissions + viewer + pack
public/
  models/{Sword,Mjolnir,Pizza}.glb
  models/Poseidon's Trident.gif       recorded turntable (fourth viewer tab)
  models/Poseidon's Trident-still.png  its frozen frame, used under reduced motion
  pack/*.webp
  favicon.svg, robots.txt, .nojekyll
scripts/postbuild.mjs     Copies index.html into route folders + 404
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

A fixed, viewport-sized 2D `<canvas>` behind every route: a lattice of lines, a
dot at each intersection, and a handful of filled cells. No WebGL, no shader, no
assets. The world tour is pinned above it.

The technique is muvex.dev's, rebuilt: geometry is **morphed directly from the
pointer** each frame rather than spring-integrated per intersection. It is one
pass over the points, so it stays cheap and the bend is exactly under the cursor
instead of lagging behind it.

- **Lattice:** 64px cells (46px under 700px wide), centred so margins match. One
  extra intersection past each edge so lines always bleed off. State is two
  reused `Float32Array`s (morphed position, pull weight), reallocated only on
  resize.
- **Travel:** the sheet climbs `0.32 × scrollY` and slides sideways, so the field
  travels diagonally instead of only on one axis. The climb chases the scroll;
  the sideways leg is `0.26 × the tour's camera pan` on `/` (see
  `src/lib/camera.ts`) and a slow `0.06 × scrollY` sweep elsewhere. Because the
  camera zigzags, so does the field: it slides right on the way to the terminal
  and left on the way back toward work, in the same direction as the content but
  slower, which is what makes it read as the far layer. Neither axis snaps to its
  target: both chase it on the same ease (`1 - e^(-20·dt)`), so sparse wheel
  events still produce a continuous frame-by-frame travel instead of one jump per
  event, and the loop keeps drawing until it arrives. **The travel is never folded
  back into whole cells.** A periodic lattice translated by exactly one cell is
  the same image, so wrapping made the travel invisible and popped every filled
  cell at each wrap; instead the sheet simply moves, and `resize` allocates enough
  rows and columns to keep covering the frame at the deepest scroll of every
  route.
- **The camera bridge:** `World` writes its current `translateX` into
  `cameraTrack` (`src/lib/camera.ts`) and fires one payload-free `world:camera`
  event per change; `GridBG` reads the value and eases toward it. Seeding the
  "last reported" value with `NaN` silently disables the whole thing —
  `Math.abs(x - NaN) > 0.4` is false for every `x` — so it starts at
  `-Infinity`. Column allocation is sized for the camera case unconditionally:
  the camera may or may not be active when `resize` runs first.
- **Non-periodic by construction:** horizontal lines are stroked one at a time
  with a slow, plane-locked sheen (alpha × `0.6…1.0`, a sine of the row index
  with a period far longer than the sheet) and the filled cells hash the cell's
  own place on the sheet. Both travel rigidly with the lattice, which is what
  makes the climb legible: a uniform grid sliding is a moving grating, a uniform
  grid that also wraps is a still image.
- **Press sparks are not part of the sheet.** Every press throws ~26 short-lived
  particles out of the pointer, but they live in `Sparks.tsx` — a separate
  transparent canvas fixed at `z-index: 70`, above the rail, the dock and the
  profile bento. They were drawn here once and sat under the content they were
  thrown over; sparks are the page answering your finger, so they belong on top.
  That layer listens on `window` for `pointerdown` and for `spark:burst`
  (`{ x, y, count }`, fired by the terminal as its window comes apart), runs only
  while particles are alive and never starts under reduced motion.
- **Bend:** the pointer is eased (`1 - e^(-22·dt)`, `dt` capped at 1/30 s). Inside
  240px each intersection moves outward up to 34px, with a `(1 - d/REACH)^1.6`
  falloff — strong at the cursor, local enough to read as a dimple.
- **Brightening:** the lines under the cursor are stroked again through a radial
  gradient (0.24 alpha at the pointer → 0 at the reach), and intersections swell
  gently and brighten with the pull. The gradient is the point: an earlier pass
  clipped a uniform-brightness disc, which painted a visible circle edge and read
  as a glow coin stuck to the pointer. A gradient takes each pixel's alpha from
  its own distance, so the pool has no boundary. It is still what makes the
  reaction obvious; without it a bend alone is easy to miss on a dark page.
- **Depth:** ~3.5% of cells are filled at 0.05 alpha (stable per-cell hash), and
  the whole sheet drifts up to a dozen pixels against the pointer.
- **Pulse:** `window` event `grid:pulse` with `{ x, y }` sends one ring outward
  (780px/s, 130px band, 26px push, 1.15s). The terminal fires it when `whoami`
  runs. It is also what keeps the loop awake while the ring crosses the screen.
- **Drawing:** filled cells first, then horizontal lines one at a time (each
  carries its own sheen) and vertical lines in one path, then the gradient hot
  pass over the lattice, then still dots in one path and pulled dots one by one.
  Only the part of the sheet that can reach the frame is projected and turned
  into segments (`view`, one cell of slack for the bend and the pulse push),
  because `resize` allocates for the deepest scroll of the whole document and
  most of that lattice is offscreen at any moment. The hot pass only builds the
  block under the pool.
- **The backing store is the frame cost.** The canvas is re-uploaded to the
  compositor whole on every frame it draws, so pixels-per-frame is the budget
  that matters: at a 2× store a 1440×900 window commits 5.2M px per frame, which
  measured 56 late frames out of 178 while scrolling against 8 with a 1× store.
  `resize` therefore picks the largest of 1 / 1.5 / 2 that fits ~1.8M device
  pixels, so small viewports keep the full DPR and large HiDPI ones drop until
  the upload fits a frame. The lattice is an 8.5%-alpha hairline grid; the
  softness is invisible, the dropped frames were not.
- **Sleeping:** the loop stops as soon as nothing is moving — pointer settled,
  presence decayed, no pulse, climb reached the scroll position — and restarts on
  the next pointer or scroll event. Do not turn it into a free-running loop.
- **Guards (do not remove):** DPR capped at 2 and budgeted by area, pause on
  `visibilitychange`, full listener cleanup on unmount, and under
  `prefers-reduced-motion` the loop never starts — one static frame is drawn, the
  pointer is ignored and the sheet does not travel. The pulse handler
  early-returns too.

`GridBG` is lazy-loaded in `App.tsx`. Keep the Suspense wrapper.

The grid colour is a literal (`RGB`) at the top of the file; keep it in the cyan
family. There is no cursor aura, press ring, card tilt or sound toggle. The only
pointer-driven effects are the field itself and the headline, which uses the same
bend-and-brighten on its glyphs.

### The world plane (`World.tsx`)

`/` renders `<World nodes={…} holdAt={1} holdOpen={…} />` instead of a scrolling
document.

- **Nodes** carry `x`/`y` in viewport multiples from the opening node
  (`intro 0,0 → whoami 1.15,1.1 → work −1.2,2.25 → signal 1.4,3.4`) and are
  placed with `left/top: calc(50% + n * 100%)` inside an absolutely-filled
  `.world`. The zigzag is deliberate: the terminal drifts in from the right,
  work from the bottom-left, signal from the bottom-right.
- **Camera:** progress is `(scrollY - trackTop) / (trackHeight - innerHeight)`.
  Each leg eases `x` with a sine in/out and moves `y` almost linearly, which is
  what makes the travel curved rather than straight down. Targets are followed
  with a **critically damped spring** (`smoothDamp`, `CAMERA_SETTLE = 0.1s`,
  `dt` capped at 0.08), not exponential smoothing: exponential smoothing throws
  away velocity and restarts it from zero on every wheel notch, which measured as
  a frame-to-frame speed swing of ~2.9× the mean and read as a stutter. The
  spring carries velocity across the step (`jerkRatio` ~0.09). A `snap` flag skips
  the damp on the first frame and on focus jumps.
- **Proximity reveal:** each frame the loop writes `--enter` on every `.node`
  (1 at the centre, 0.34 one leg away, smoothstepped). `.node-in` reads it for
  opacity and a 22px rise, the terminal adds a 46px rise and a 0.94 → 1 scale,
  and the work cells / signal rows each use it for their own staggered rise.
  Nothing else may set those nodes' opacity.
- **Approach feed:** whenever a node's value changes by more than 0.004 the loop
  calls `reportApproach(id, enter)` from `src/lib/camera.ts`, which stores it on
  `approachTrack` and fires one payload-free `world:approach` event. A consumer
  subscribes to that instead of being a prop, so the tour never re-renders to
  feed the terminal — there is no callback to keep stable any more.
- **Hold:** `holdAt={1}` clamps the document at the terminal stop until
  `holdOpen` flips (the terminal reports the run through `onRun`). The clamp is a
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

### The headline (`IntroTitle.tsx`)

The opening line answers the pointer with the opposite force of the field behind
it: the glyphs inside 260px lean toward the cursor (up to 14px, `(1 - d/REACH)
^1.8`), swell `1 → 1.18` and their colour lifts toward the accent, then
everything settles back. Pushing type away reads as being shoved; pulling it in
reads as a lens magnifying the line under the pointer, which is the intent.

- **One box per glyph.** Every character is a `.ch` inline-block that carries
  only `translate`, `scale`, `color` and `text-shadow` from `--ch-x`/`--ch-y`/
  `--ch-pull`, so the line can never reflow while it moves. The heading keeps its
  `aria-label`; the visual subtree is `aria-hidden`.
- **Measured per line, not per heading.** Offsets are relative to each
  `.intro-line > span`, because that span carries the entrance animation: a
  translated line takes its glyphs with it, so offsets stay correct even when the
  pointer arrives mid-entrance. Measuring against the `h1` would bake in a
  half-finished rise.
- **Cheap by construction.** One rect read per line per frame, writes only to
  glyphs inside the reach, reset to zero outside it. The loop sleeps when the
  pointer stops or the heading leaves the frame, and never starts under
  `prefers-reduced-motion` or for touch (`pointerType` is checked — a tap must not
  shove the line).

---

## 7. Terminal (`Terminal.tsx`)

A `section.term-stop` holding one window (`.terminal`) with a title bar and a
single bash prompt line (`guest@lezerium-arch:~$`; the tab reads
`guest@lezerium-arch:~` and the mode pill `bash`). There is no heading inside it
— the headline is the intro node above.

Running `whoami` **breaks the window apart**. The rect is measured first, then
the shell is taken out of the page and three `.term-shard` pieces sized to that
rect fly apart from it — the bar up, the prompt line sideways, the body down —
while the press layer throws its sparks from the same point and a `grid:pulse`
ring crosses the background. The profile then lands in the space the window gave
up: a bento of six pieces, not a ring around a hole, because the thing they came
out of is gone. Nothing needs closing; the tour simply scrolls on.
- **The bento:** `identity | accent tile | roles` on the top row, the statement
  across the first two columns under them with the filled status card beside it,
  and the timezone as a full-width strip at the bottom. Identity, the statement
  and the time strip are the pieces that carry type; the status card is the one
  filled `primary-container` surface, which is what makes it the loud cell. The
  tiles arrive on `cardIn` (`--fx`/`--fy`/`--r` are each one's start offset and
  tilt, `--i` its stagger) — small offsets only, because the shards do the
  explosion and the cards only have to land.
- **The accent tile** is a `button`: a `primary-container` circle with a glyph
  inside that turns slowly (`.tile-glyph`, 18s) and swaps to the next symbol on
  click or Enter (`TILE_GLYPHS` — asterisk, shapes, cube, blocks). It is the one
  playable thing in the profile, and it is why keyboard handling returns early
  once the profile is open — a focused button must not feed its keys into a
  prompt that no longer exists.
- **Commands:** `whoami` — nothing else. Unknown input sets a `command not
  found` notice, which only exists on the closed window. Route navigation is not
  a terminal command; it lives in the work cards, the rail and the sub-route
  dock. There are no pills, history or `help`.
- **Input:** there is no `<input>`. `.term-stop` is `tabIndex={0}` (and `-1` once
  open, since the prompt is gone) and handles keys itself — Enter runs
  `input || boot`, Backspace deletes, printable characters append (capped at 40).
  Clicking the window focuses it and runs `whoami` when nothing has been typed.
  Autofocus is avoided so mobile keyboards stay closed on load.
- **Proximity typing:** `<Terminal boot="whoami" />` subscribes to
  `world:approach` and renders
  `boot.slice(0, round(clamp01((approach - 0.5) / (0.97 - 0.5)) * boot.length))`
  as `.terminal-ghost`. It is a read-out of how close the stop is, not a one-shot
  animation: scrolling back un-types it, so the command is complete exactly when
  the window is centred. The listener only does work when the event fires, so an
  idle page has no frame work at all. Under reduced motion the ghost is full
  length at every scroll position. `onRun(command)` fires on every executed
  command so the tour can release its hold.
- **Shape:** the window is a `--shape-xl` container with a tonal title bar and a
  small tonal tab pill; the bento tiles are `--shape-lg` surfaces whose
  window-facing corner folds to `--shape-xs`, and the accent tile is
  `--shape-full`. Do not put a border and a fill and a shadow on the same tile —
  thin hairline, tonal fill, one corner notch.
- **Vibrancy, restrained:** the shell is one flat tonal surface with a thin
  neutral hairline, neutral title lights and mono tab text — no gradient bar, no
  tinted tab, no glow. Every tile shares `--card-accent` (primary) for its
  one-pixel top tick, label tick and hover hairline, on a flat `surface-high`
  fill; the status and accent tiles are the only filled ones. Do not give tiles
  their own hues — three accent washes on six pieces read as a themed desktop,
  not a portfolio.
- **Cards:** identity (avatar from `https://github.com/Lezer90.png` layered on a
  styled `L90` monogram, so a blocked/offline image still looks intentional,
  name, handle and an external arrow), roles as a stacked uppercase list, the
  statement (bio, with the word Rust set in the serif italic accent) plus the
  hobbies as pills, status (accent fill, live dot) and the Cairo-midnight
  timezone block. Role and status text live in `src/data/site.ts`; keep the hobby
  strings short, they render as pills. **No contact details in the terminal** —
  `ContactBar` (exported from `Terminal.tsx`) is used by the final tour stop only.

### Contact (`ContactBar`, signal node)

One tonal lead surface plus a row of tiles, all built from the same parts: an
icon bubble on a `--shape-md`/`--shape-sm` square with one corner notched to
`--shape-xs`, a mono uppercase label, and a value.

- **`.contact-lead`** is the Discord handle — a filled tonal button
  (`primary 9% → surface-high`) with a `primary-container` icon bubble and a copy
  affordance. It is the only channel with a filled bubble, which is what makes it
  read as primary.
- **`.contact-tiles`** is `auto-fit minmax(13rem, 1fr)`: email (link + its own copy
  button), GitHub and Modrinth (whole tile is the link). Values wrap
  (`overflow-wrap: anywhere`) rather than truncate — the address is long and must
  never be cut.
- Copy state, the `aria-live` announcement and the clipboard fallback all live in
  `ContactBar`; the signal node renders it and nothing else in the site may.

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
  GitHub, Modrinth, Discord, bio, hobbies, nav, and the `services` array.
- **Services** (`services` in `src/data/site.ts`) — six `{ id, title, tag,
  area, summary, deliverables }` entries, written once each. `area: "web"` feeds
  the `/apps` section and `"minecraft"` the `/minecraft` commissions block; the
  home work stop reads every title as a compact index. Keep the copy short, the
  deliverables plain chips and the six lanes as they are:
  websites & portfolios, Minecraft plugins, 3D models & items, PvP & resource
  packs, desktop & CLI tools, Discord bots & tooling.
- **World nodes** (`src/pages/Home.tsx`) — a `useMemo` array of
  `{ id, tag, x, y, className, content }`. Keep the coordinates as they are:
  `intro (0,0)`, `whoami (1.15,1.1)`, `work (−1.2,2.25)`, `signal (1.4,3.4)`.
  The array must stay referentially stable (only `handleRun` in its deps) — a
  fresh array restarts the camera and snaps the plane. The terminal keeps
  `boot="whoami"` and `onRun={handleRun}`; the signal node reuses `ContactBar`
  from `Terminal.tsx` so email/Discord copy behaviour stays in one place.
  Each node's `id` is also its DOM id. Home reads the hash: `/#signal` (fired by
  the commission CTAs on the sub-routes) releases the terminal hold *during
  render* and scrolls to the last leg — releasing after the first frame is too
  late, because the camera clamps to the terminal on that frame. `App`'s
  `ScrollToTop` retries an in-page hash for a few frames so the code-split route
  can mount before it scrolls. The work stop keeps its "What I build" strip
  inside the node (no extra stop): six muted chips, two links into
  `/apps#services` and `/minecraft#commissions`, and the copyable Discord handle
  plus `mailto:` email. `useCopy` is exported from `Terminal.tsx` for it.
- **Intro node** (`IntroTitle.tsx`) — an `h1.intro-title` with `aria-label`
  carrying the whole sentence, one `.intro-line > span` per phrase so each row
  masks and rises on its own, and every glyph in its own `.ch` box. The phrase
  split is Hello / {greeting}, / I'm `Lezer90`, where the greeting is drawn once
  per page load from the 15 words in `GREETINGS` (wayfarer, adventurer, wanderer,
  traveler, pilgrim, explorer, drifter, rambler, roamer, voyager, stargazer,
  dreamer, seeker, nomad, passerby) — pick at module scope, not per render, and
  keep every candidate ≤ 10 characters so the longest still fits the node at
  320px. The glyph boxes carry only
  `translate`, `scale` and colour, so the line never reflows while the pointer
  bends it; the copy is still plain text, so it stays selectable and the visual
  subtree is `aria-hidden` behind the labelled heading.
- **Maces** (`src/pages/Minecraft.tsx`) — `name`, `role`, `accent`, `ability`.
  Exactly ten, one card each in `.armory`. Keep names and count exact. This is an
  overview: no tier field, no energy cost, no meter.
- **Plugin block** (`02 / plugin`) — a short prose summary plus `pluginFeatures`
  (reroll, tier ii upgrade, withdraw energy, trust system, config-driven) as
  plain chips. Do not rebuild the old ladder / key table.
- **3D models** — `models` maps `{ id, label, file, note }` for the sword, mace
  and pizza slice, plus one `clip` entry; `ModelViewer` loads the GLBs from
  `public/models` through `GLTFLoader`, frames each asset by its bounding box,
  and offers a retry state on WebGL/asset failure. The GLBs are the authored
  assets, not generated output: editing one means editing or replacing the file
  itself.
- **Clip tabs** — a model that was never exported as a mesh ships as a recorded
  turntable instead. `clip: { src, still }` makes the tab render an `<img>` in
  the same frame, parks the WebGL canvas (`display: none`, render loop stopped)
  and hides the spin control, because there is nothing to orbit. `still` is a
  frozen frame of the same recording and is what reduced motion gets. Do not
  point a `clip` at a GLB or vice versa: `file` is only ever a label.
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
- **No backdrop blur over the canvas.** The dot field redraws while the pointer
  moves, and a `backdrop-filter` on any large surface above it is re-blurred
  every frame. Panels use a high-opacity background instead.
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
- **The expanded bento can outgrow a short phone.** Under 1100px the bento
  stacks into one column and `.node--term` still clamps to `88svh` and scrolls —
  keep that fallback so the clock strip at the bottom stays reachable. Over-tall
  work/signal nodes get the short-viewport scroll fallback (≤780px height, ≤700px
  wide).
- **The intro mask is padded past the glyphs.** `.intro-line` clips to animate
  each phrase rising, so it needs real padding with matching negative margins, or
  the mask shaves things. At `0.06em` the hovered serif `Lezer90` got sliced —
  a glyph pulled 14px and grown to `scale: 1.18` pokes far past its inline box.
  Use `padding-block: 0.95em 0.6em` (top ~1em because a magnified cap escapes the
  inline box; the bottom can be smaller because the baseline sits low in it) and
  `padding-inline: 2rem` for the pull plus the italic overhang. The `lineIn`
  keyframe translates to `130%`, which clears even the big paddings, so the rise
  still hides fully. Verify with a screenshot diff, not the boxes: toggling
  `overflow: visible` under a parked cursor must change zero pixels at 320/390/
  1440, with the grid hidden so the background cannot contaminate the diff.
- **A scroll container must start at its top.** At ≤1100px `.node--term` is
  `overflow-y: auto`; with the inherited `justify-content: center` the terminal
  itself was clipped off the top of the box, so that media query forces
  `justify-content: flex-start` plus `padding-block`. It must live *after* the
  base `.node` rule — it sat before it once and silently lost. The same applies
  to the short-viewport clamp on `.node--work` / `.node--signal`: a centred flex
  column that overflows its max-height puts half the stop above the box where
  nothing can scroll to it, which is exactly how the contact block went missing
  on a short window.
- **A fixed plane clips, it does not scroll.** `.world-viewport` is
  `overflow: hidden`, so any stop taller than the frame loses the rest of itself
  with no way back. Over-tall stops (`max-height: calc(100svh - 7.5rem)` under
  `max-height: 820px`) scroll internally instead, and the stop's vertical rhythm
  is tightened first so that clamp stays a fallback.
- **A periodic lattice cannot show travel.** A uniform grid translated by exactly
  one cell is pixel-identical to itself, so the original wrap (`drop` + remainder)
  made the scroll climb invisible and re-hashed the filled cells at every wrap,
  which read as the background not moving, then popping. Never fold the climb
  back into whole cells: translate the sheet rigidly, size `rows` from
  `documentElement.scrollHeight` (re-measured through the body `ResizeObserver`),
  and keep the per-row sheen and fills keyed to the sheet so a half-cell move is
  a different image. Verify with `diff` of the canvas at `scrollY` 0 and 200 —
  they must not match.
- **Proximity is an event, not a prop.** The tour reports a node's presence to
  `approachTrack` (`src/lib/camera.ts`) and fires `world:approach`; the terminal
  subscribes and sets its own state from it. Passing the value down as a prop
  re-renders the whole tour 60×/s, and a per-frame rAF that polls it burns frames
  even after the command is fully typed. Do not `getComputedStyle` the CSS
  variable per frame either.
- **The profile is pointer-events none, the tiles are auto.** `.profile` is the
  bento container, so a transparent gap between tiles would otherwise eat clicks
  meant for the window behind it (and the tour's own plane). Keep
  `.profile { pointer-events: none }` and `.profile-card { pointer-events: auto }`.
- **Measure the window before it leaves.** The shards are positioned from the
  window's own rect, and the same render takes it out of the page
  (`display: none`), so the rect has to be read *before* `setOpen(true)` — after
  the commit there is nothing to measure and the burst starts at 0,0. Same
  measurement is what centres the `grid:pulse` ring.
- **`--enter` is also a layout driver.** `.work-card` and `.node-signal > *`
  read it for staggered rises; if a new row is added, add its `nth-child` rule or
  it will arrive flat while its siblings rise.
- **Looping motion must stay on the compositor.** Animate `transform` /
  `opacity` (as the scroll cue does), not `background-position`,
  `box-shadow` or filter on large surfaces.
- **Reduced motion is mandatory.** New motion must early-return or render
  statically under `(prefers-reduced-motion: reduce)`; CSS animations must be
  disabled by the existing media block. The tour is the exception in form only:
  it keeps its geometry and becomes instant, because swapping it for a stacked
  document is indistinguishable from a broken page.
- **Bundle:** Three.js is only used by `ModelViewer` now. Keep new 3D imports
  inside the lazy `ModelViewer` path so the terminal paints first.
- **Audio waits for a gesture, and is torn down.** Browsers refuse to start an
  `AudioContext` before the visitor interacts, so `Music.tsx` creates the graph on
  the toggle press and, for a returning visitor who left it on, arms the first
  `pointerdown`/`keydown`. Never create the context during render — it throws
  `NotAllowedError` on some browsers and leaks a suspended graph on every mount
  under StrictMode. The choice lives in `localStorage` (`lezer90:music`), the
  context is suspended on `visibilitychange` and closed with its interval cleared
  on unmount, and the toggle is fixed at `z-index: 60` — above the dock, below the
  sparks. It is raised to `bottom: 4.7rem` on sub-routes so it never covers the
  command dock; on `/` there is no dock and it takes the corner.

---

## 12. Verification checklist before commit

1. `npm run typecheck` — zero errors.
2. `npm run build` — zero errors; `[postbuild] wrote /apps, /minecraft and 404.html`.
3. Preview and check `/`, `/apps`, `/minecraft`:
   - no console/page errors,
   - `scrollWidth === innerWidth` at 320 / 375 / 768 / 1024 / 1440 / 1920,
   - the grid draws, travels diagonally with the page as you scroll (shots 300px
     apart shift the lattice on both axes, and on `/` the sideways leg reverses
     when the camera pans back toward work), bends hard around the
     cursor with the lines brightening underneath it in a soft pool that has no
     visible circular edge, springs back, sends one
     ring when `whoami` runs, throws a short spark burst on every press, and goes
     quiet when nothing moves (no rAF activity
     in the performance panel); the climb must be continuous frame by frame, not
     one step per scroll event, and scrolling one cell's worth (50px of travel)
     must visibly change the field, not land on the same image,
   - `/` opens on the centred intro headline, one line per phrase, staggered in,
     with no letter sliced by its mask, and the glyphs nearest the cursor lean
     toward it, swell and brighten, then settle back to nothing; the greeting
     changes between reloads and the longest one still fits at 320px,
   - the tour holds at the bottom of the frame on a short window (1280×600):
     no stop is cut off and the contact block is fully reachable, either by
     fitting or by scrolling inside the stop from its top,
   - scroll curves to the terminal, the command types itself in as it approaches
     and un-types if you scroll back, the tour holds there ("run whoami to
     continue"),
   - clicking the window (or Enter when focused) breaks it into three shards that
     fly apart while sparks leave the same point — no tile clips its own text at
     any width, the status tile is the one accent fill, the circle cycles its
     glyph on click, the prompt reads `guest@lezerium-arch:~$` with a `bash` mode
     pill — leaves one ring through the grid, and releases the tour; work then
     arrives from the bottom-left and signal from the bottom-right, each landing
     dead-centre with its content assembling,
   - the signal stop shows one filled Discord card and three tiles; the email tile
     wraps instead of truncating, and every tile is at least ~40px tall,
   - with reduced motion forced, `/` still runs the tour: the same four stops
     land dead-centre, travel is instant rather than damped, the command is
     already typed, no node fades and nothing sits at opacity 0,
   - no rail on `/`; rail present on `/apps` and `/minecraft`,
   - typed commands work in the terminal (unknown input → `command not found`),
     Tabbing to the terminal focuses it; views fade in,
   - rail opens on hover/focus, highlights the active route, clock ticks, and
     collapses to a horizontal bar ≤900px,
   - avatar loads (or `L90` fallback shows), timezone conversion correct in a
     non-Cairo zone, copy actions work,
   - ten mace cards (names, roles, one-line abilities), a plugin summary with
     five feature chips, a live viewer canvas on the three glTF tabs and the
     recorded turntable on the fourth (letterboxed, whole model visible, no spin
     control, a single frozen frame under reduced motion), and six pack images on
     `/minecraft` — no ladder, tiers, or energy meters,
   - `/apps` has no `GTK4`/`libadwaita` and keeps `embeddings`,
   - `/apps` shows a `services · web & software` section with three cards and a
     `/#signal` CTA; `/minecraft` shows `04 / commissions` with three cards and
     the viewer/pack read `05`/`06`; the home work stop's "What I build" strip
     links into both sections and its Discord chip copies the handle,
   - jumping straight to the bottom still reveals every section, and the command
     dock stays pinned to the viewport while scrolling,
   - the corner sound toggle starts silent (no audio before a gesture), turns the
     ambient bed on with the label and `aria-pressed` flipping, remembers the
     choice across reloads, sits above the command dock on sub-routes and clears
     it at 375px, and switching routes does not restart or duplicate the bed.
4. Run the forbidden-term grep (section 2).
5. Commit with a clear message, push `main`, watch the workflow, verify the three
   live routes return `200`.

---

## 13. Change log (most recent first)

- **Type that magnifies, a grid with no glow coin, and a sound toggle.** The
  headline was doing what the grid does — pushing glyphs away from the cursor —
  which read as the line being shoved. It now leans each glyph *toward* the
  pointer (14px at the centre of a 260px reach) and scales it up to 1.18, so the
  cursor reads as a lens over set type instead of a repelling force. The grid's
  cursor pass had the opposite problem: a second stroke clipped to a disc painted
  one uniform brightness with a perfectly circular edge, which was the "glow
  coin". It is now a radial-gradient stroke, so every line pixel takes its alpha
  from its own distance and the pool fades to nothing with no boundary; pulled
  dots also swell less. Background music finally exists as `Music.tsx`: a quiet
  synthesised ambient bed (four detuned sines, slow Am→F→C→G movement, breathing
  low-pass) with a fixed corner toggle, persisted in `localStorage`, started only
  on a real gesture, suspended in hidden tabs and closed on unmount. It sits
  above the command dock on sub-routes and takes the corner on `/`, where there
  is no dock.

- **Services, written once and shown three ways.** Commissions were only implied
  by the projects, so `src/data/site.ts` now exports a typed `services` array —
  six lanes, each with a tag, a one-line pitch and four deliverables, and an
  `area` that decides which page carries the long form. `/` keeps four stops:
  the work node gained a compact "What I build" strip (six chips, links into
  `/apps#services` and `/minecraft#commissions`, and the copyable Discord handle
  plus email) rather than a fifth node. `/apps` gained a
  `services · web & software` section (websites, desktop/CLI, Discord tooling)
  built from the same `.cell` bento cards as Aether and Sculk; `/minecraft`
  gained `04 / commissions` between the arsenal and the viewer, so the viewer
  and pack renumbered to `05` and `06`. Both close on a filled CTA that targets
  `/#signal`; `Home` releases the tour hold during render for that hash and
  `ScrollToTop` retries the hash target while the lazy route mounts. New rules:
  `.c-4` for the three-up cards (two-up ≤1180px, one-up ≤620px), plus the
  `.work-services` / `.section-head` / `.services-cta` blocks. The work stop is
  taller now, so the over-tall scroll fallback also triggers at `max-width:
  700px` — a 390×844 phone otherwise put the strip past a clipped, fixed plane.

- **The window comes apart, and the pieces are a bento.** Running `whoami` used
  to leave the shell sitting in the middle of a ring of cards, which read as a
  window with five notes around it. Now the shell is measured, taken out of the
  page and replaced by three shards that fly out of the same rect — bar up,
  prompt line sideways, body down — and the profile lands in the space it gave
  up, styled after muvex.dev's about bento: identity, a round accent tile and the
  roles on the top row, the statement across two columns with the accent-filled
  status card beside it, and the Cairo clock as a full-width strip. The circle is
  a button: it turns slowly and swaps glyph on click. The identity name lost its
  gradient clip (plain ink, accent on hover, arrow on the handle) and the roles
  became a stacked uppercase list instead of chips.

- **Sparks moved above the page.** They were drawn by `GridBG`, which put them
  under every surface — the one effect that has to read as the page reacting to
  your finger was the only one that could be hidden by content. They have their
  own transparent canvas (`Sparks.tsx`) at `z-index: 70`, they throw from
  `pointerdown` anywhere, and the terminal fires `spark:burst` at its centre as
  it breaks apart. The grid kept the bend, the brightening and the pulse; it just
  stopped drawing particles.

- **A Trident tab that is a recording.** One model was never exported as a mesh,
  so `/minecraft` gained a `clip` entry: the viewer renders the supplied GIF in
  the same frame, parks the WebGL canvas (inline `display: block` from three.js,
  so the hide needs `!important`), drops the spin control and reads
  "recorded turntable" instead of "drag to orbit". Reduced motion gets a frozen
  frame of the same recording rather than an animation it cannot stop.

- **The frame budget was the canvas, not the code.** Scrolling dropped frames on
  a HiDPI viewport with every animation already on the compositor. Profiling the
  main thread showed the canvas commit — the whole backing store re-uploaded each
  frame it draws — costing ~16ms/frame at a 2× store on a 1440×900 window, i.e.
  the entire budget before any drawing happened. `resize` now picks the largest
  of 1 / 1.5 / 2 that fits ~1.8M device pixels, so phones keep 2× and large HiDPI
  windows drop: 56 late frames out of 178 became 8. Two secondary wins: only the
  part of the sheet that can reach the frame is projected and turned into path
  segments (the allocation covers the deepest scroll of the whole document, so
  most of it was offscreen), and the hot pass only builds the block under the
  cursor's circle instead of the whole lattice for the clip to throw away.

- **A camera that carries its velocity, a command that reads the distance.** The
  tour's pan was exponential smoothing (`1 - e^(-9.5·dt)`), which throws the
  velocity away and restarts it from zero on every wheel notch: measured, the
  frame-to-frame speed swung by up to 2.9× the mean and read as a stutter, even
  though frames themselves were all 16.7ms. `World` now follows the target with a
  critically damped spring (`smoothDamp`, `CAMERA_SETTLE = 0.1s`) that carries
  velocity across the step — the jerk ratio dropped from 0.26 to 0.09 and the
  worst spike from 2.9× to 2.25× the mean. Separately, the opening command is now
  a read-out of proximity rather than a one-shot animation: `World` publishes
  per-node `--enter` through `reportApproach` (`world:approach`, no payload) and
  the terminal types
  `clamp01((approach - 0.5) / (0.97 - 0.5))` of it, so it types itself in on the
  way and un-types if you scroll back — complete exactly when the window is
  centred. That removed the terminal's own rAF loop, the `approach` ref prop and
  the `onApproach` callback entirely. The prompt is `guest@lezerium-arch:~$`
  (tab `guest@lezerium-arch:~`, mode `bash`) instead of the fish `~>`.

- **A grid that follows the tour, instead of pulling one way.** The background's
  sideways travel was a fixed `0.18 × scrollY`, so the field only ever slid one
  way and read as a straight lift rather than a diagonal. `World` now publishes
  its camera `translateX` through `src/lib/camera.ts` (a plain object plus one
  payload-free `world:camera` event per change, so a 60×/s report allocates
  nothing) and `GridBG` slides `0.26 ×` that pan, which makes the field zigzag
  with the stops: right toward the terminal, left toward work. Sub-routes, which
  have no camera, keep a slow `0.06 × scrollY` sweep. Column allocation is sized
  for the camera case unconditionally, because the camera may activate either
  before or after the first `resize`. Two traps: seeding the "last reported" pan
  with `NaN` silently disables the feed (`Math.abs(x - NaN)` is never `> 0.4`),
  and a counter-moving sheet is the wrong sign for a far layer — it has to trail
  the content, not fight it.

- **Diagonal travel, click sparks, a quieter whoami, two new models.** The field
  now slides sideways (`0.18 × scrollY`) as well as climbing, so scrolling moves
  the lattice diagonally instead of on one axis — measured as a −54px column shift
  and a −96px row shift after 300px of scroll. A press throws a short burst of
  screen-space sparks from the pointer; they expire and the loop goes back to
  sleep. The whoami panel lost its themed-desktop look: no gradient title bar, no
  tri-colour lights, no tinted tab, no glow, no per-card hue washes and no
  bloom — one flat tonal shell with a neutral hairline and five cards that share
  a single accent for their tick and hover. The pizza was rebuilt as a real
  wedge (sector body, smooth arc crust, inset cheese) and the viewer briefly
  gained a generated **Trident** and **Pistol**.

- **Back to the hand-built models.** The viewer's Trident and Pistol, and the
  regenerated Sword / Mjolnir / Pizza, were all script-generated stand-ins. The
  three authored GLBs (`Sword`, `Mjolnir`, `Pizza`) are back in `public/models`
  and the tabs are back to three. `scripts/build-models.mjs` is gone: keeping a
  generator around that overwrites hand-built assets is a trap, so the GLBs are
  now the source of truth and are edited as files.

- **Travel you can actually see, a random greeting, a vivid whoami.** The grid's
  scroll climb was invisible: folding it into whole cells made every 200px of
  scroll land on a pixel-identical frame and re-hashed the filled cells at each
  wrap, so the background looked frozen and then popped. The sheet now translates
  rigidly (`rows` sized from the document height, re-measured on body resize),
  horizontal lines carry a slow plane-locked sheen, and filled cells hash their
  own place on the sheet — so the field moves continuously and no two scroll
  positions match. The opening line greets you with one of 15 words chosen per
  page load (wayfarer, adventurer, stargazer…), announced in its `aria-label`.
  The terminal is fish now (`guest@lezer90 ~>`, tab `guest@lezer90 ~`, mode
  `fish`), and whoami is louder: a cyan-glowing shell with a tonal gradient, a
  per-card `--card-accent` (primary/secondary/tertiary) driving each card's corner
  wash, hairline, label tick and chips, a gradient-clipped name, a periwinkle role
  card, an aqua about card, a brighter status dot and a tinted timezone block.

- **Headline that answers the pointer, a climb that follows the wheel.** The
  opening line is now `IntroTitle.tsx`: one box per glyph, pushed away from the
  cursor inside 280px, swelling to `1.07` and lifting toward the accent, then
  settling back — the grid's bend-and-brighten applied to type, measured per
  rising line so a mid-entrance hover still lands right. The sheet's travel went
  from `0.24 × scrollY` snapped per scroll event to `0.32 × scrollY` chased on
  an ease, so the background moves continuously with the wheel instead of
  stepping once per event. Fixed the contact block disappearing at the bottom of
  a short window: the over-tall stop clamp now applies at any width
  (`max-height: 820px`) and starts its scroll box at the top — centred overflow
  had put half the signal stop above a box nothing could scroll to — and the
  work/signal rhythm tightens first (two-column machine readout, smaller title,
  shorter cards) so the clamp is a fallback rather than the normal read.

- **Expressive contact and profile, grid that travels.** The signal stop is a
  filled Discord button plus three tonal tiles (icon bubble, mono label, value)
  instead of chips on the background, and the machine readout is a card. The
  whoami ring lost its borders-and-shadow look for tone-filled `--shape-xl` cards
  with the window-facing corner notched to `--shape-xs`; roles and hobbies are
  pills, status has a live dot, and the ring rows are `9rem auto 9rem` so the
  About card can never clip its own text again (it used to cut 42px). The intro
  mask is padded past the glyphs after it sliced the serif `Lezer90`, the terminal
  line wraps instead of overflowing, and the phone stack starts at the top of its
  scroll box. The grid now climbs `0.24 × scrollY` — folded into whole cells so it
  tiles forever — and wakes on scroll as well as pointer movement. Dropped
  `arch linux` from the intro meta line; the stack list and console line keep it.

- **Split hero and terminal, proximity typing, real grid.** `/` is four stops
  again: the "Hello stranger" headline is its own node, the terminal is a bare
  window with a title bar and one `guest@lezer90:~$` line, there is no hint
  button, and the command types itself in from the camera's `--enter` through a
  new `World.onApproach` feed (a ref, so the tour never re-renders). Running
  `whoami` throws five `.profile-card`s out of the window with a per-card
  stagger and tilt, fires a ring through the background grid
  (`grid:pulse`) plus a `.terminal-wave`, and releases the hold. `GridBG` was
  rewritten on muvex.dev's technique — a direct per-frame morph of the lattice
  from an eased pointer, a second brighter stroke clipped to the cursor, dot
  swelling, deterministic filled cells and a slow parallax drift — and it sleeps
  the moment the pointer settles. Removed the welcome copy, `HeroType.tsx`, and
  the `.hero-*` / `.stage` / `.burst` / `.term-input` CSS with it.

- **One stage, burst cards.** Merged the welcome node and the terminal into one
  opening stop modelled on muvex.dev: "Hello stranger" heading, bare prompt, and
  on `whoami` five cards (identity, role, about, status, time) burst out of the
  prompt around it. No contacts in the terminal, no Return/Esc — the tour just
  scrolls on, so it is now three stops (`holdAt={0}`). Added a small top bar
  (projects, GitHub) on `/`. Removed `HeroType` and the welcome copy. The grid
  loop now sleeps beside a stationary pointer instead of running forever.

- **Visible grid, muvex-style prompt.** The dot-only background was too faint
  under the veil to read as interactive, so `GridBG.tsx` now draws real grid
  lines with a dot at each intersection (still springs, still sleeps at rest) and
  the veil is lighter. The terminal is a bare prompt (`guest@lezer90:~$`,
  "Press [ENTER] or click to execute") that expands into the profile with
  Identity / Role / Status labels and a Return / Esc control; `help`, `clear`,
  the pills and the input box are gone.

- **Quieter, simpler.** Rebuilt `GridBG.tsx` as a fixed dot lattice of damped
  springs: dots part around the cursor and settle back with a small overshoot,
  and the loop sleeps when everything is at rest (the previous version drew a
  140vw canvas, tilted and shifted it with scroll, and threw ripples). Removed
  `PointerFX.tsx` (cursor aura, press rings, card tilt), `Ambience.tsx` (sound
  toggle), the sculk bloom and the `fastfetch` view; the terminal now answers
  `whoami`, `help` and `clear`. Panels over the canvas no longer use
  `backdrop-filter`, hover radius morphs and bounce easing are gone, and
  `--ease-spring` is now a non-overshooting curve. Dropped the unused `world:pan`
  event and the stale `commands` export in `site.ts`.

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
  `Pizza` as flat-shaded, vertex-coloured low-poly assets (originals kept in
  `backups/models/`).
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
