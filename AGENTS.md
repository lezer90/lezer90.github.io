# AGENTS.md

Guidance for anyone (human or automated agent) editing this repository.
Read this before touching a file. It documents the current state, the rules,
the architecture, and the traps that have already bitten past edits.

---

## 1. What this is

A single-page portfolio for **Lezer90** (`lezer90yt`) built with React 19,
TypeScript, Vite 7, Tailwind CSS 4, React Router 7, Lenis smooth scroll, and
Three.js. It is a static, client-routed site deployed to GitHub Pages via
GitHub Actions.

**Live:** https://lezer90.github.io
**Repo:** https://github.com/lezer90/lezer90.github.io
**Deploys from:** pushes to `main` (see `.github/workflows/deploy.yml`).

Routes:

| Route        | Purpose |
| ------------ | ------- |
| `/`          | Kinetic hero, identity/Arch story, build tracks, method, selected work, contact |
| `/apps`      | **Aether** (Rust desktop file manager / semantic workspace) and **Sculk** (visual node studio) |
| `/minecraft` | **CoreSMP** ops, ten Soulbound Maces (0–10 energy, Tier I/II), 3D viewer, PvP resource pack |

---

## 2. Non-negotiable rules

These are content/policy constraints, not preferences. Do not violate them.

1. **No mentions of AI, LLMs, prompts, "vibe coding", ChatGPT, Copilot, or
   generative tooling** anywhere — not in copy, `<title>`, meta tags, comments,
   alt text, or commit messages. This includes obvious paraphrases.
2. **Identity:** brand is **Lezer90**; handle/social is **`lezer90yt`**.
3. **Email:** `lezerio.90.anas@gmail.com` (also in `src/data/site.ts`).
4. **Discord:** render as a copyable `lezer90yt` handle. **Never** link a CoreSMP
   invite URL.
5. **Linux presence** stays on the main page (no separate `/linux` route), and
   the subtle **"I use Arch, btw"** Easter egg stays (hidden terminal + console
   line in `src/main.tsx` + `ArchTerminal.tsx`).
6. **Timezone widget:** converts **Cairo 12:00 AM (EET/EEST)** to the visitor's
   local zone. Keep this behaviour.
7. **`/apps` Aether copy:** describe it as a native desktop file manager and
   semantic workspace built with **Rust + local indexing/embeddings**. **Do not
   mention GTK4 or libadwaita** anywhere.
8. **`/minecraft`:** keep CoreSMP (40+ players), the **0–10 Energy System**,
   **Tier I / Tier II** progression, and exactly the ten maces: **Thunder,
   Speed, Strength, Health, Wind, Inferno, Frost, Void, Wealth, Hunter**.
9. **3D viewer:** keep `public/models/Sword.glb`, `Mjolnir.glb`, and `Pizza.glb`
   wired up. The Mjolnir label must read cleanly as **Mjolnir**.
10. **PvP Resource Pack:** keep `https://modrinth.com/resourcepack/lezer90s-pvp-resourcepack`
    linked on `/minecraft` (and Modrinth in the footer).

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
commit. The build runs `tsc --noEmit` first, so a type error fails the build.

**Postbuild routing:** `scripts/postbuild.mjs` copies `dist/index.html` to
`dist/apps/index.html`, `dist/minecraft/index.html`, and `dist/404.html`. This
is what makes direct visits and refreshes on `/apps` and `/minecraft` work on
GitHub Pages. Do not remove it.

---

## 4. Directory map

```
src/
  App.tsx                 App shell: mounts backdrop, motion layer, routes
  main.tsx                React root, font imports, Arch console Easter egg
  styles.css              Tailwind @theme tokens + all custom CSS
  data/site.ts            Identity, contact, nav, toolbox (single source of truth)
  lib/
    lenis.ts              Lenis smooth-scroll setup
    scroll.ts             scrollToId helper
    arch.ts               Arch terminal command data
  pages/
    Home.tsx              Hero + identity + build + method + work
    Apps.tsx              Aether + Sculk
    Minecraft.tsx         CoreSMP + maces + 3D viewer + pack
  components/
    Backdrop.tsx          Fixed reactive canvas (morph grid + particles)
    Kinetic.tsx            KineticRoot (single rAF) + <Kinetic> + <Perspective>
    Hud.tsx                Dossier spine: section index + live clocks + rail
    CommandDock.tsx        Global terminal prompt (help/ls/open/time/arch)
    DossierHead.tsx        Editorial section running head
    Diagrams.tsx           Bespoke line-art diagrams (Aether/Sculk/tick)
    CursorLayer.tsx       Custom cursor ring + dot
    RouteTransition.tsx   Diagonal route wipe + burst events
    SectionBursts.tsx     Burst when sections enter view
    TiltCard.tsx          3D pointer tilt surface
    Magnetic.tsx          Magnetic hover translation
    GlitchText.tsx        RGB-split heading glitch
    Telemetry.tsx         Counter + LiveStats
    TimezoneWidget.tsx    Cairo 12:00 AM → local converter + switcher
    Terminal.tsx          Inline hero terminal
    ArchTerminal.tsx      Fullscreen hidden terminal
    ModelViewer.tsx       Three.js glTF viewer (unchanged contract)
    Reveal.tsx            IntersectionObserver entrance
    SmoothScroll.tsx      Lenis lifecycle
    Nav.tsx, Footer.tsx, PageHeader.tsx, SectionHead.tsx,
    Marquee.tsx, NextPage.tsx, Icons.tsx, ScrollToTop.tsx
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
| `--color-base` | `#060b12` | deep charcoal-navy page |
| `--color-panel` | `#0a1018` | glass panels |
| `--color-raised` | `#0f1722` | hover surfaces |
| `--color-line` | `#16222f` | hairlines/borders |
| `--color-bright` | `#23404f` | strong borders |
| `--color-ink` | `#e6f0f3` | primary text |
| `--color-dim` | `#93a6b2` | body text |
| `--color-faint` | `#6c8494` | meta text |
| `--color-accent` | `#3fe0d0` | teal-cyan primary accent |
| `--color-accent-soft` | `#a2f7ee` | light accent |
| `--color-accent-deep` | `#128f8a` | deep accent |
| `--color-cyan` | `#4cc9f0` | cyan secondary |
| `--color-violet` | `#6ea8ff` | deep-blue tertiary |
| `--color-arch` | `#4cc9f0` | Arch/Linux blue |

**Colour rule of thumb:** the palette is cyan / teal / deep blue on deep dark
charcoal-navy. When adding a colour anywhere (including canvas `rgba(...)`
literals in `Backdrop.tsx`), match those channels. The canvas tone constants are:

```ts
const MINT = "63, 224, 208";   // teal primary
const BLUE = "76, 201, 240";   // cyan
const VIOLET = "110, 168, 255"; // deep blue
const GOLD = "255, 214, 140";  // rare warm highlight
```

Avoid reintroducing the old mint green (`140, 240, 176` / `#8cf0b0`).

Fonts: `Space Grotesk Variable` (display), `Inter Variable` (sans),
`JetBrains Mono Variable` (mono). Loaded via `@fontsource-variable/*` in
`main.tsx`.

---

## 6. Motion & background system

### Backdrop (`Backdrop.tsx`)
Fixed full-viewport `<canvas>` behind content. Draws, in order:
1. An **angled grid that warps toward the pointer** (vertex morph inside a
   rotated, pointer-panned coordinate space) plus sparse accent cells.
2. A pointer aura sprite.
3. A repelled **dust field** with pulsing sparkles.
4. **Linked nodes** (cached pair candidates, batched `Path2D`).
5. **Light streaks**, **sparks**, scroll-streamed embers, ambient embers.
6. Pointer **trail** and click/route **ripples**.
7. A scroll-reactive **scan band**.

Performance guards (do not remove):
- `dpr` capped at `1`.
- Draw throttled to ~40 ms (~25–30 fps) — atmospheric layers don't need 60.
- Pre-rendered glow/band/aura sprites; `Path2D` batching.
- Pauses when `document.visibilityState` is hidden.
- Skips all animation when `prefers-reduced-motion` and draws one static frame.
- Emits `site:telemetry` (`particles`, `velocity`) that the HUD reads.

### Kinetic (`Kinetic.tsx`)
- `KineticRoot` is a single rAF loop. It finds `[data-kinetic]` nodes and applies
  `translate3d + rotate + skewY` based on each element's distance from the
  viewport center.
- It also computes scroll velocity and adds a shared horizontal **lean** on
  desktop (`>= 1024px`), clamped to ±14px — the "camera pan" feel.
- **Stability guards (do not remove):** velocity is damped and snapped to zero
  once the wheel settles; progress is lerped and transforms are only written
  when a quantised value (0.1px / 0.01deg) changes. This means an idle page
  performs **zero** transform writes — essential because Lenis keeps emitting
  sub-pixel scroll steps that would otherwise make the bottom of the page
  tremble. Rects are read in a batch first, then written, to avoid layout thrash.
- `<Kinetic x y rot skew>` sets `data-kx/ky/krot/kskew`. Use it to give sections
  a diagonal offset. Keep offsets modest for legibility. **Do not wrap the
  footer (`#contact`) in `<Kinetic>`** — the resting place at the end of the
  scroll must stay anchored.

### HUD (`Hud.tsx`)
Fixed dossier chrome. It collects every `[data-spine]` section on the current
route, shows them as a numbered index with a live active state, and lists the
local and Cairo clocks plus scroll %. Clocks are written straight to the DOM
(refs) so there is no React render per second.

The spine is a **left rail**: it is only shown at `>= 1280px`, where
`.route-layer` reserves a `180px` gutter on both sides (`padding-inline`). Below
that the rail is hidden and content runs full width. The footer keeps the same
gutter for its content but negates it for its surface so it bleeds edge to edge
(`margin-inline: -180px`). If you change one of those numbers, change all
three, or the spine will overlap the hero column and the footer will show a
slab seam.

### Other motion
- `CursorLayer`: additive ring + dot, "hot" state over interactive elements.
- `RouteTransition`: diagonal wipe + two `site:burst` events per navigation.
  Respects reduced motion.
- `SectionBursts`: fires a burst when each `main section`/`article` enters view.
- `TiltCard` / `Magnetic` / `GlitchText`: pointer polish. All are safe to use.

**Reduced motion is mandatory.** Every new motion component must early-return or
render statically under `(prefers-reduced-motion: reduce)`. New CSS animations
must be disabled inside the existing `@media (prefers-reduced-motion: reduce)`
blocks.

---

## 7. Content model

### `src/data/site.ts`
Single source of truth for `name`, `handle`, `email`, `github`, `modrinth`,
`discord`, and `nav`. Edit contact points here, not inline in components.

### Maces (`src/pages/Minecraft.tsx`)
`const maces` holds the ten entries: `name`, `role`, `accent`, `tier` (`I`/`II`),
`cost` (1–10), `ability`. The energy meter renders exactly `cost` lit cells out
of ten. Keep the names and count exact.

### 3D models (`src/pages/Minecraft.tsx` + `ModelViewer.tsx`)
`const models` maps `{ id, label, file, note }`. `ModelViewer` loads from
`public/models` via `GLTFLoader`, frames each asset, and falls back to a retry
state on WebGL/asset failure. The Mjolnir tab label is `Mjolnir`.

### Pack gallery (`src/pages/Minecraft.tsx` + `public/pack/`)
`packHighlights` drives the gallery; images live in `public/pack/`. Pack CTA
links to `site.modrinth`.

---

## 8. Timezone widget (`TimezoneWidget.tsx`)

- Cairo is the anchor: `Africa/Cairo`.
- Headline: **"My 12:00 AM is your {local}"**, converting Cairo's current-day
  midnight instant into the target zone via `zonedMidnight` + `offsetMs`.
- A `prev day` / `next day` chip appears when the target calendar date differs.
- Secondary live row shows both clocks ticking.
- A `<select>` (ids `#tz-zone`) switches the comparison zone (`device` default
  plus LA/NY/London/Berlin/Dubai/Tokyo/Sydney/UTC).
- A segmented control toggles the anchor between `12:00 AM` and `now`.
- Updates every second; `midnight` is memoized per Cairo calendar day.

If you change timezone logic, verify with a browser context pinned to a zone:

```js
const ctx = await browser.newContext({ timezoneId: "America/New_York" });
// Cairo 12:00 AM should read 5:00 PM (prev day) in winter.
```

---

## 9. Build, routing & deployment

- `vite.config.ts` sets `base: "/"` (root repo Pages site).
- `package.json` `homepage` is `https://lezer90.github.io`.
- `scripts/postbuild.mjs` writes the static route entries + `404.html`.
- `public/.nojekyll` keeps underscore paths working.
- Pages source is **GitHub Actions** (`build_type=workflow`). The workflow
  typechecks, builds, uploads `dist/`, and deploys.
- After pushing, confirm the run and the live routes:

```bash
gh run list --workflow "Deploy to GitHub Pages" --limit 1
for p in "" apps minecraft; do curl -sL -o /dev/null -w "/$p -> %{http_code}\n" "https://lezer90.github.io/$p"; done
```

---

## 10. Known traps (learned the hard way)

- **`text-base` is a colour, not a font size, in this theme.** Tailwind v4
  resolves `text-base` against `--color-base` and emits `color: var(--color-base)`
  — page-background text. It has already made a whole header lede invisible.
  Use `text-[16px]` for the size. Any `text-*` that matches a `--color-*` token
  has the same problem (`text-dim`, `text-ink`, … are intentional colours, but
  check before using one for type).
- **The spine needs its gutter.** `.spine` is fixed over the left rail; it only
  renders at `>= 1280px` and `.route-layer` reserves the space via
  `padding-inline: 180px`. Wrapping content in something that ignores that
  padding puts text under the rail.
- **Scrollable `<pre>` needs `tabIndex={0}`** (plus `role="region"` and an
  `aria-label`). axe flags `scrollable-region-focusable` otherwise, and keyboard
  users cannot reach the content.
- **Spine ticks must be >= 24px tall** (`min-height: 24px`). WCAG 2.2
  `target-size` fails on 17px rows at desktop widths.
- **Do not reference `React.CSSProperties`** without importing it. Import
  `type CSSProperties` from `react` (as `Kinetic.tsx` does) or avoid it.
- **Mobile horizontal overflow** on `/minecraft` came from grid children with
  large min-content (the `combat.rules` panel). Fix with `min-w-0` on the grid
  children and `overflow-x-auto`/`max-w-full` around wide `<pre>` blocks.
  Check `document.documentElement.scrollWidth === window.innerWidth` at
  320/375/390/768/1024/1440.
- **Canvas cost:** the animated grid is the heaviest layer. Keep `dpr <= 1`, the
  ~40 ms throttle, and sprite batching. If fps drops, reduce dust counts before
  removing entire layers.
- **Sticky + transforms:** `Home` uses `lg:sticky` for the identity aside. Do
  not add a page-wide `transform`/`perspective` wrapper around routed content;
  it changes the containing block and can break sticky/fixed behaviour.
- **Tailwind v4** reads `@theme` tokens; adding a token makes its utilities
  available. Don't hand-roll duplicate CSS variables elsewhere.
- Keep the `@media (prefers-reduced-motion: reduce)` overrides working; axe and
  the QA pass assume them.

---

## 11. Verification checklist before commit

1. `npm run typecheck` — zero errors.
2. `npm run build` — zero errors; `[postbuild] wrote /apps, /minecraft and 404.html`.
3. Preview and check `/`, `/apps`, `/minecraft`:
   - no console/page errors,
   - `scrollWidth === innerWidth` at 320 / 390 / 768 / 1024 / 1440,
   - backdrop canvas draws, HUD updates, kinetic transforms move on scroll,
   - timezone conversion correct in a non-Cairo timezone,
   - ten mace names present, energy/tiers present, 3D canvas mounts,
   - `/apps` has no `GTK4`/`libadwaita` and keeps `embeddings`.
4. Run the forbidden-term grep (section 2).
5. Accessibility: an axe WCAG A/AA pass should report **0 violations**.
6. Commit with a clear message, push `main`, watch the Pages workflow, and
   verify the three live routes return `200`.

---

## 12. Change log (most recent first)

- **Rail + polish pass.** Moved the dossier spine into a reserved left rail
  (visible `>= 1280px`, `.route-layer` gutter, full-bleed footer) so it stops
  overlapping the hero column. Fixed a Tailwind v4 collision where `sm:text-base`
  compiled to `color: var(--color-base)` and painted the `/apps` and
  `/minecraft` header ledes in the page background colour — now `text-[16px]`.
  Dropped the `guest@arch` persona from the inline terminal, footer and Arch
  session so every shell reads `lezer90@arch`. The hero caret is absolutely
  positioned inside the word so it can no longer wrap onto its own line at
  narrow desktop widths. Accessibility: spine ticks are 24px tall
  (`target-size`) and the scrollable `<pre>` blocks are focusable
  (`scrollable-region-focusable`) — axe is back to 0 violations at 1440 and 390
  on all three routes, with no overflow 320–1920. Added the site's one keyboard
  shortcut (`/` focuses the dock from anywhere) and lifted the dock to
  `z-index: 75` so its output sits above the HUD spine instead of under it.
- **Dossier + terminal-first pass (concept change, not a re-skin).** Rebuilt the
  home page as an editorial *system dossier*: a file-header masthead, section
  running heads (`DossierHead`), numbered track rows with bespoke line-art
  diagrams (`Diagrams.tsx`), a dotted-leader method spec, and a manifest-style
  work table — replacing the hero/cards/list template. Added a **global command
  dock** (`CommandDock.tsx`): a real prompt at the bottom of every route that
  runs `help`, `ls`, `open <apps|minecraft>`, `time` (Cairo 12:00 AM → local),
  `whoami`, `contact`, `arch`, `clear`. Typing is optional; normal scrolling and
  links still work. `Hud` became a fixed **section spine** with an active-index
  list and real local/Cairo clocks (no invented telemetry). Added `<Perspective>`
  planes (damped, per-block, reduced-motion aware) for depth while scrolling.
  Kept the footer anchored, idle transform writes at zero, 0 axe violations, and
  no overflow 320–1440.
- **Stability + voice pass.** Killed the bottom-of-page jitter: `KineticRoot`
  now damps scroll velocity and snaps it to zero when the wheel settles, lerps
  each element's progress, reads rects in a batch, and only writes quantised
  transforms (0.1px / 0.01deg) — so an idle page does **zero** transform writes.
  Removed the `<Kinetic>` wrapper from the footer (`#contact` is now anchored,
  `contain: paint`) and helped the fixed `hud-bottom` keep its own layer. The
  nav progress bar no longer re-renders React on every scroll tick (ref + rAF).
  The canvas scan band switched from a sawtooth modulo (which teleported from
  the bottom edge to the top) to a continuous triangle sweep with edge fade, and
  the pointer aura snaps to whole pixels to stop shimmer. Rewrote the home,
  footer, `/apps`, and `/minecraft` copy to be plainer and more personal
  (removed "sector 01 / lat-lon" filler, slogan headings, and templated method
  lines). Re-verified: 0 axe violations, no overflow 320–1440, footer drift
  0.000px while idle, footer 3D/timezone/maces intact.
- **Cyan/teal re-skin + spatial pass.** Shifted the whole palette from mint
  green to teal-cyan / cyan / deep blue on charcoal-navy. Rebuilt the backdrop
  grid as a pointer-warping angled grid with accent cells and parallax pan.
  Added a scroll-velocity lean to the kinetic layer and a diagonal scroll
  progress rail to the HUD. Rewrote `TimezoneWidget` to convert Cairo 12:00 AM
  into the visitor's zone with a region switcher and a `now` mode. Updated all
  hard-coded accent literals (canvas, terminal, 3D rim light, mace accents,
  footer glow) to the new palette. Added this file.
- **Densified particle system + timezone widget.** Layered dust, nodes, sparks,
  trails, ambient/scroll particles, and click/section/route bursts; added
  velocity and particle readouts; added the live dual-clock widget.
- **Overhaul motion, backdrop, and content.** Reactive canvas, scroll-linked
  diagonal kinetic wrappers, route wipes, magnetic/tilt/glitch polish, ten named
  maces with the 0–10 energy meter and Tier I/II cards, handle → `lezer90yt`,
  real email, and a clean Arch presence.
