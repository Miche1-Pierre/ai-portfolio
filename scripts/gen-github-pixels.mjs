// The animated pictures of the GitHub profile (github.com/Miche1-Pierre/Miche1-Pierre): the portfolio's
// section dividers (a pixel grove with a waterfall off each end) and its footer meadow with fireflies, rendered
// with the same effects and colours as the site, as looping animated WebP (a light and a dark version, laid
// on GitHub's own page colours: a transparent WebP keeps its alpha lossless, which made each file 1.5 MB). A README cannot run code, so the motion is baked: every rhythm is rounded to
// whole cycles of the loop, so the pictures repeat without a seam.
//
//   node scripts/gen-github-pixels.mjs <out dir>
//
// Needs ffmpeg with libwebp on the PATH. Writes grove-<n>-<theme>.webp and meadow-<theme>.webp.
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { clearFrame, composite, createFrame, painterFor, resolveOptions } from "../src/lib/pixelfx/core/index.js";
import * as waterfall from "../src/lib/pixelfx/fx/water/waterfall.js";
import * as fireflies from "../src/lib/pixelfx/fx/weather/fireflies.js";
import { drawGrove } from "../src/lib/pixelfx/fx/grove.js";
import { GROVE_LOOK, MEADOW_LOOK } from "../src/lib/pixelfx/looks.js";

const OUT = process.argv[2] ?? "github-pixels";
const SCALE = 2; // screen pixels per art pixel: the README shows them 896 px wide
const QUALITY = Number(process.env.QUALITY ?? 60); // lossy WebP: the art pixels are 2x2 blocks, so 4:2:0 chroma keeps them clean
const FPS = Number(process.env.FPS ?? 12);
const W = 448; // art pixels
// GitHub's own colours: the page, and the border for the line the grove grows on
const PAGE = { light: [255, 255, 255], dark: [13, 17, 23] };
const LINE = { light: [208, 215, 222], dark: [48, 54, 61] };

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Renders `frames` frames of `draw(frame, t)` into one animated WebP, with the edges faded out. */
function encode(file, { w, h, fps, seconds, draw, fade, line, page }) {
  const frames = Math.round(fps * seconds);
  const frame = createFrame(w, h);
  const art = new Uint8ClampedArray(w * h * 4);
  const ow = w * SCALE, oh = h * SCALE;
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${ow}x${oh}`, "-framerate", String(fps), "-i", "-", "-c:v", "libwebp_anim", "-lossless", "0", "-quality", String(QUALITY), "-compression_level", "4", "-pix_fmt", "yuv420p", "-loop", "0", file], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((res, rej) => ff.on("close", (c) => (c === 0 ? res() : rej(new Error(`ffmpeg ${c}`)))));
  for (let i = 0; i < frames; i++) {
    clearFrame(frame);
    draw(frame, (i / frames) * seconds);
    composite(frame, art, null);
    const out = Buffer.alloc(ow * oh * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const j = (y * w + x) * 4;
        let [r, g, b, a] = [art[j], art[j + 1], art[j + 2], art[j + 3] / 255];
        // the line under everything, then the picture over it
        if (line && y === line.y) {
          const la = line.a * smooth(0, 0.08, x / w) * smooth(0, 0.08, 1 - x / w), na = a + la * (1 - a);
          if (na > 0) {
            r = (r * a + line.c[0] * la * (1 - a)) / na;
            g = (g * a + line.c[1] * la * (1 - a)) / na;
            b = (b * a + line.c[2] * la * (1 - a)) / na;
          }
          a = na;
        }
        // faded out at the edges, onto the page's colour
        a *= fade(x / w, y / h);
        r = r * a + page[0] * (1 - a);
        g = g * a + page[1] * (1 - a);
        b = b * a + page[2] * (1 - a);
        for (let sy = 0; sy < SCALE; sy++)
          for (let sx = 0; sx < SCALE; sx++) {
            const k = ((y * SCALE + sy) * ow + x * SCALE + sx) * 4;
            out[k] = r;
            out[k + 1] = g;
            out[k + 2] = b;
            out[k + 3] = 255;
          }
      }
    ff.stdin.write(out);
  }
  ff.stdin.end();
  return done.then(() => console.log(`${file}  ${(statSync(file).size / 1024).toFixed(0)} KB, ${frames} frames`));
}

const ABOVE = 22; // art pixels above the line
const FALL = 40;

function grove(theme, seed) {
  const L = GROVE_LOOK[theme];
  const xs = [Math.round(W * 0.06), Math.round(W * 0.94)];
  return {
    w: W,
    h: ABOVE + FALL + 22,
    fps: FPS,
    seconds: 8, // the waterfall repeats every 2 s, the grove is rounded to 8 s
    line: { y: ABOVE, c: LINE[theme], a: 1 },
    page: PAGE[theme],
    fade: (u, v) => smooth(0, 0.05, u) * smooth(0, 0.05, 1 - u) * smooth(0, 0.2, v) * smooth(0, 0.3, 1 - v),
    draw: (frame, t) => {
      for (const x of xs) {
        const p = painterFor(frame).place(x, ABOVE + FALL, false, 0);
        p.fade = 1;
        p.lightK = 1;
        const o = resolveOptions(waterfall.meta, { palette: L.water, height: FALL, width: 9, ledge: false, seed: 5 + seed + x });
        const tt = (t + x * 0.01) % waterfall.meta.duration;
        p.layer = "back";
        waterfall.drawBack(p, tt, o);
        p.layer = "front";
        waterfall.draw(p, tt, o);
      }
      const p = painterFor(frame).place(0, ABOVE, false, 0);
      p.fade = 1;
      p.lightK = L.light;
      drawGrove(p, t, xs[0] + 30, xs[1] - 30, { seed, leaves: L.leaves, wood: L.wood, flowers: L.flowers, fly: L.fly, loop: 8 });
    },
  };
}

function meadow(theme) {
  const L = MEADOW_LOOK[theme];
  const H = 64;
  return {
    w: W,
    h: H,
    fps: FPS,
    seconds: fireflies.meta.duration, // 12 s, the effect's own loop
    page: PAGE[theme],
    fade: (u, v) => smooth(0, 0.05, u) * smooth(0, 0.05, 1 - u) * smooth(0, 0.5, v),
    draw: (frame, t) => {
      for (let i = 0; i < 2; i++) {
        const p = painterFor(frame).place(i * 300 + 20, H - 8, i === 1, 0);
        p.fade = 1;
        p.lightK = theme === "dark" ? 1 : 0.35; // faint halos on white turn blotchy in lossy WebP
        const o = resolveOptions(fireflies.meta, { seed: 2 + i * 7, haze: false, ...L });
        const D = fireflies.meta.duration, tt = (t + i * D * 0.37) % D;
        p.layer = "back";
        fireflies.drawBack(p, tt, o);
        p.layer = "front";
        fireflies.draw(p, tt, o);
      }
    },
  };
}

mkdirSync(OUT, { recursive: true });
for (const theme of ["light", "dark"]) {
  for (const seed of [1, 2, 3]) await encode(join(OUT, `grove-${seed}-${theme}.webp`), grove(theme, seed));
  await encode(join(OUT, `meadow-${theme}.webp`), meadow(theme));
}
