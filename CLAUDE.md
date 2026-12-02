# CLAUDE.md — Pierre Michel's portfolio (v2)

Developer portfolio of Pierre Michel — **Full-Stack Software Engineer · Applied AI**.
Single-page Next.js app. **DA v3.3 (2026-09-24)**: it started from [dust.tt](https://dust.tt/home), then
Pierre found v3 too close to Dust ("copier-collé"), so it was made his own. The layout is
**square** (cards, panels, buttons, tags, inputs) and the **small details are round on purpose,
for contrast** (his call: the "PM" logo made of shapes, card-corner shapes, bullets, dots, chips).
Taskforce cobalt `#2F6BF6` is the one action colour; blueprint rules with plus marks and crop marks;
one accent word per statement in the accent colour (no highlight block, he rejected it); in the
hero, the whole pipeline as an isometric diorama (scope, build, ship, launch), without Pierre on it
and without tech diagrams (both his calls). No dark closing band and a colour logo in the footer:
those read as copied from Dust. Light theme by default, dark kept, switched with a circular
reveal. **Intro (2026-10-07)**: the home page opens on a 3D version of that diorama and a scroll
tour of how Pierre works as a forward deployed engineer (embed, scope, build, ship, launch), after
vectrfl.com. **All user-facing copy is in English.**

## Stack
Next.js 15 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · **shadcn/ui
(`base-nova` style on `@base-ui/react` — use the `render` prop, not `asChild`)** · `motion` 13
(`motion/react`) · `next-themes` (light by default) · `lucide-react` · `three` + React Three
Fiber (the home intro; the `/journey` prototype was deleted on 2026-12-02, recoverable from commit `e37a019`) · `next-sitemap` · Vercel Analytics. Fonts: **Geist** (`--font-sans`
+ headings, variable: titles 450, display 550), **Geist Mono** (`--font-mono`: labels, numbers,
datelines, the terminal card), both self-hosted via `next/font/google`.

## Where things live
- `src/content/*.ts` — **all content, typed** (site/metrics/nav, experience/education/certs,
  projects, skills). Source of truth = the CV in `C:\Users\pierr\OneDrive\Desktop\Candidature\CV`
  (extract with `pdftotext -layout`). Never invent facts.
- `src/components/site/*` — home sections in page order (numbered 01 to 07 by their tags):
  `navbar` (section links centred from `xl`, in the menu below: they do not fit beside the actions
  at 1024px), `hero` (+ `hero-iso`: the pipeline diorama, four square stage tags and, from `sm`,
  badges floating in its sky like clouds: Taskforce and Brain OS link to their case studies, "Next
  up: your project?" to the contact; he found the single card too stuck to the top), `trusted` (ruled grid of
  organisations: employer or client; a cell with a case study is a link as a whole, tinted blue with
  an arrow, his call: "les gens voient pas que c'est cliquable"), `work` + `project-card` (square
  pastel panel + a floating product window, identical for every project; the window takes the
  screenshot's own ratio, read at build by `src/lib/image-size.ts`, so a screen is never cropped), `about` (crop-marked statement card + portrait; every statement is stacked in one
  grid cell so the card never changes height), `approach` (one track through the three phases, `approach-track.tsx`: it fills as you scroll and
  each phase lights up and ticks its checklist; no cards, no grid paper, his verdict on the old boxes),
  `impact` (datasheet led by one big number per column, each column a link to its case study), `skills` (link chips to each official site
  + two rotating wheels of tech logos on the page's right edge, desktop only), `experience` (ruled
  log), `contact` (email, LinkedIn, GitHub; **no form**, his call), `footer` (paper, colour logo +
  Work / Portfolio / Connect columns over a pixel meadow with fireflies; no dark band, no
  "Elsewhere" column). Plus `command-menu` (⌘K) and `theme-toggle` (circular reveal via the View Transitions
  API, instant fallback). DA primitives: `shapes` (round and square shapes + the `Tone` maps:
  `toneShape/Fill/Tint/Ink`, `toneStrong` for pale tones), `logo` (the "PM" monogram made of
  shapes), `pill` (square tag, round dot, optional index), `marks` (`PlusMark`, `SectionRule`:
  the divider at the top of every home section, a hairline out to the page's edges with a pixel
  grove along it and a waterfall off each end on wide screens, `seed` = the section's number,
  `waterfalls={false}` on Skills; `CropMarks`), `cta` (square button styles for links). `project-hero` is the case-study hero.
  `src/components/motion/reveal.tsx` — scroll-reveal helpers (no `filter: blur`).
  `hash-links.tsx` (mounted in the root layout) handles every in-page anchor: a far section is
  reached with a jump to one screen before it, then a smooth glide, instead of a smooth scroll
  through the whole 1000vh intro; arriving on `/#section` from another page lands on it at once.
- **Pixel effects** (2026-11-29, his idea, from https://patch-gg.github.io/pixelfx/): pixelfx (MIT)
  is vendored in `src/lib/pixelfx/` (see its README: provenance, the two small changes, why it is
  left out of ESLint and Sonar), recoloured to the DA per theme. `src/components/fx/`:
  `pixel-canvas.tsx` (a crisp canvas, 30 fps only while on screen, one still frame under reduced
  motion), `meadow.tsx` (footer fireflies), `grove.tsx` (the section dividers: `fx/grove.js` +
  two waterfalls). Every pixel canvas fades into the page with a CSS mask (his call: no hard edge
  where the picture stops). The body has `overflow-x: clip` for the full-width dividers. The
  intro's rocket fire, pad smoke and trail are `src/lib/pixelfx/fx/launch.js`, drawn into a
  texture on a camera-facing plane (`LaunchFx` in `stations.tsx`); the pad stops smoking once
  the rocket is up (a per-frame history, `padAt`), so the last puffs drift off. Colours per theme
  live in `src/lib/pixelfx/looks.js`. `scripts/gen-github-pixels.mjs <dir>` (needs ffmpeg) renders
  the grove (plants on every line, a waterfall on the right only for the project sections, his
  call) and the meadow as looping animated WebP for his GitHub profile README (repo
  Miche1-Pierre/Miche1-Pierre, `assets/pixels/`, one light and one dark file each, on GitHub's
  page colours: a transparent WebP keeps its alpha lossless and weighed 1.5 MB a file).
- `src/components/intro/*` — the **home intro**: `intro.tsx` (a pinned 1000vh section, about 1.4
  screens of scroll per step so the words can be read: the hero text and badges over the 3D world,
  then the steps on the left or a card on phones, a "Skip the tour" link; reduced motion or no
  WebGL2 falls back to the 2D `Hero` + a static step list),
  `intro-scene.tsx` (orthographic R3F canvas, lazy-loaded, and the camera rig), `timeline.ts` (the
  scroll timeline shared by the HTML and the scene: hold on a station, travel to the next, the step
  text switches mid-travel), `look.ts` (the drawing-style shader: no lights, colour from the face
  normal, courses/ribs, palette per theme), `kit.tsx` (primitives), `stations.tsx` (offices,
  blueprint + the pencil that draws it, workshop, belt, dock + forklift, van, launch site with the
  rocket, tower, countdown, mission control), `props.tsx` (trees, pines, lamps, cars, pond, flag,
  clouds, walkers), `world.tsx` (trail, halos, floor, layout). Steps copy: `src/content/intro.ts`.
  Gotchas: use function transforms (`useTransform(p, v => ...)`) on the pinned scroll progress
  (range transforms got turned into a native ViewTimeline with the wrong range),
  `frustumCulled={false}` on geometry rewritten every frame, and **never animate `height: "auto"`
  with motion** on the home page: its measuring calls `window.scrollTo`, which cancels a smooth
  scroll (the nav links stopped one step into the tour); the step list opens with a CSS
  grid-rows transition instead.
- `src/content/skills.ts` — every skill has an `href` (official site, or a reference page for a
  concept) and a `logo` (brand SVG in `public/tech/`, from Simple Icons, CC0; the brands belong to
  their owners) or a generic `glyph`. Links were checked on 2026-09-24.
- `scripts/gen-hero-iso.py` — generates `public/illustrations/hero-iso.svg` (+ `-dark`): a blueprint
  and a pencil, a sawtooth workshop with gears and a chimney, a conveyor of crates to a loading dock
  and a van, a rocket on its pad; lit windows in the dark theme; prints the tag anchors and the
  aspect ratio to copy into `hero-iso.tsx`.
- `src/app/work/[slug]/page.tsx` — one **dedicated case-study page per project** (SSG via
  `generateStaticParams` + per-project `generateMetadata`). Hero = `ProjectHero`: back link, tone
  tag, display title, actions, then the product as a square window standing in a large
  crop-marked pastel panel of the project's `tone` (chrome bar hidden when `project.coverBare`).
  The v2 LaserFlow beam and the Aceternity/React Bits effects were removed with DA v3
  (recoverable from commit `10721ee`).
- **Tool pages** (2026-11-24): a project with a `tool` field in `src/content/projects.ts` (TaskForce,
  Career OS: the tools Pierre ships on the Microsoft Store, each with its own site) gets a product
  page in the tool's own design instead of the case study: `src/components/site/tool-page.tsx`
  composes one distinct device per section, never a row of cards (his verdict on v1: "que des
  cartes, ça va pas"; inspiration Relevance AI's section orchestration): the app tilting up under
  floating callouts, a without / with case, the steps scrolling past a sticky picture (a whole
  screenshot with a pulsing ring on the part the step is about, or a small drawn moment), one ruled
  grid with whole screens of the app (`AppShot`: never a zoomed crop, his verdict "les screens sont
  coupés"), a tabbed look inside,
  a map of where the data lives on the night band, the stack as a staircase of layers with the
  milestones, a closing band; the motion parts are in `tool-motion.tsx` (motion/react, all of
  them still under reduced motion). Themed by `.tool[data-tool="..."]` in globals.css with the tokens of the
  tool's own site (light and dark). A new tool = one `tool` entry + one token block. Assets in
  `public/images/projects/<tool>/`, films in `public/videos/` (re-encoded with ffmpeg, CRF 27,
  faststart, captions `.vtt`). `store.live: false` shows "Coming soon to the Microsoft Store"
  while a listing is in certification; flip it once the listing is public (TaskForce
  9PFC2ML6X5SF and Career OS 9NCQ7PFQVM2Q are both live). JSON-LD is a `SoftwareApplication`.
- `src/components/ui/*` — shadcn primitives. `Button` sets `nativeButton={false}` automatically when
  rendered as a link.
- `src/app/globals.css` — **single source of truth for the theme** (his rule): DA v3.1 tokens for
  light + dark. Every radius token is 0 (square DA, shadcn primitives included). shadcn semantics
  (`--primary` = Taskforce cobalt `#2F6BF6`, AA with white), `--paper-soft`, `--night` (dark band),
  `--rule` (blueprint hairlines), `--accent-word`, `--logo-plate` (the plate behind brand logos),
  and per tone (blue, red, green, lime, yellow, pink, sky) a vivid `--shape-*`, a pastel `--tint-*`
  and an AA text `--ink-*`. Type classes `.display`, `.title`, `.accent-word`, `.num`, `.pill`
  (+ `data-tone`); utilities `container-x`, `container-wide`, `eyebrow`, `glass`; the orbit
  animations of the tech wheels; the `::view-transition` rules of the theme switch.
  `src/app/opengraph-image.tsx` and `src/app/icon.svg` mirror the palette in hex (they cannot read
  CSS variables). The OG card shows the hero's pipeline scene (read from `public/illustrations/`),
  never a cluster of loose shapes: he found that one "copié-collé sur Dust".
- `next.config.ts` — `/about` → `/#about`, `/work` → `/#work` redirects (old URLs are indexed).
- `docs/` — the earlier "Space OS" exploration (01–08). **Superseded** by v2; kept as history.
- `blender/` — the **3D world workspace** (Blender sources, glTF exports, generator scripts, art
  direction + storytelling, in French). **Read `blender/CLAUDE.md` before touching anything 3D**;
  it carries the pipeline, conventions, budgets and Blender MCP gotchas.

## Rules
- **Client names are public** since 2026-09-04 (`site.showClientNames = true`, Pierre's explicit
  call: Safex Transport, Communauto, Groupe Laplante, Nancyclotep, SynapsIA). He may re-anonymise
  any client on request. Metrics from the CV are fine.
- No client-side API keys (the old OpenAI chatbot was removed for that reason).
- The CV PDF is **not** published (contains a phone number) unless Pierre asks.
- Respect `prefers-reduced-motion`; keep animations cheap (no blur filters, small aurora blobs).
- Commit only when asked; **never push/merge to `master` without explicit OK** (Vercel deploys it).

## Dev
- Work on a feature branch from `master`, PR into `master` (merge commit), merge only on Pierre's
  explicit OK. History: `feat/portfolio-v2` (2026-09-04), `feat/portfolio-v3` (DA v3, 2026-09-24),
  `feat/intro-journey` (the 3D intro, 2026-10-07).
- Dev server: `npm run dev -- -p 3010` → http://localhost:3010 (3000/3001 are taken on this machine).
- Checks: `npx tsc --noEmit`, `npx next lint`, `npm run build` (postbuild regenerates the sitemap).
- Git identity: `Miche1-Pierre <pierre.michel.work@gmail.com>`.
