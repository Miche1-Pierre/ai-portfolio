# pixelfx (vendored)

Pixel-art effects from [pixelfx](https://github.com/patch-gg/pixelfx) by Patch, MIT License (see
[LICENSE](./LICENSE)), copied at commit `5294518` (2026-11-12). Parts of pixelfx adapt Sprite Fusion's
open-source pixel art VFX, MIT License, Copyright (c) 2026 Hugo Duprez; each file says so at its top.

Only what the portfolio uses is here:

- `core/`: math, color, painter, font, particles and fx, with a trimmed `index.js`. `fx.js` no longer imports
  the stock character (`actor.js`), which these effects never use.
- `fx/weather/fireflies.js` (+ `_lib.js`): the footer's meadow. Change: a `haze` option (default `true`, as
  upstream) so the night haze can be left out over the site's own background.
- `fx/water/waterfall.js` (+ `_lib.js`): the waterfalls at both ends of every section divider. Unchanged.
- `fx/projectiles/_lib.js`: the smoke `cloud()`, `beat()` and `spark()` used by the launch. Unchanged.

`fx/launch.js` and `fx/grove.js` are the portfolio's own effects, drawn with pixelfx's painter: the intro
rocket's flame, pad smoke (which stops once the rocket is up) and trail, built from pixelfx's rocket jet and
smoke helpers; and the section dividers' grove (moss, grass, flowers, vines, branches, falling leaves,
fireflies). The React side lives in `src/components/fx/` and in the intro's
`LaunchFx` (`src/components/intro/stations.tsx`).

`looks.js` holds the effects' colours per theme, shared by the site and by `scripts/gen-github-pixels.mjs`,
which renders the same grove (with `loop`, every rhythm rounded to whole cycles) and meadow as looping
animated WebP for the GitHub profile README (github.com/Miche1-Pierre/Miche1-Pierre, `assets/pixels/`).

The vendored files are left out of ESLint and SonarCloud (`eslint.config.mjs`, `.sonarcloud.properties`).
