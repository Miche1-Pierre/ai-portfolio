// The portfolio's section dividers: a little grove growing along a line. Grass tufts and flowers stand on
// it, vines hang from it and sway, a few branches lie across it, leaves drift down, fireflies wander around.
// Everything is a pure function of time and a seed, so each divider grows its own way and loops forever.
// Drawn with pixelfx's painter (MIT License, Copyright (c) 2026 Patch, see ../LICENSE).
import { cycle, fit, mix, noise, rng, TAU, WHITE } from "../core/index.js";

// With o.loop set (seconds), every rhythm is rounded to a whole number of cycles in that time, so the
// grove repeats exactly: for animated pictures that loop without a seam (the GitHub profile). It is set
// for the duration of one drawGrove() call.
let LOOP = 0;
const tempo = (f) => (LOOP ? (Math.max(1, Math.round((f * LOOP) / TAU)) * TAU) / LOOP : f);
const wave = (t, f, ph) => Math.sin(t * tempo(f) + ph);

// a blade of grass from (x, 0) up h pixels, its tip swaying by s
function blade(p, x, h, s, G, tone) {
  for (let r = 0; r < h; r++) {
    const u = r / h;
    p.px(x + s * u * u, -1 - r, u > 0.72 ? G[Math.min(5, tone + 1)] : G[tone]);
  }
}

// a vine hanging from (x, 0), L pixels long, swaying; leaves along it, sometimes a bloom at its end
function vine(p, t, x, L, r, G, F) {
  const ph = r.range(0, TAU), amp = r.range(1.4, 2.8), bend = r.range(-3, 3), every = r.int(2, 3), bloom = r.chance(0.4) ? r.pick(F) : 0;
  let side = r.sign();
  const at = (j) => {
    const u = j / L;
    return x + bend * u * u + amp * Math.pow(u, 1.6) * wave(t, 1.1, ph) + 0.6 * u * u * wave(t, 2.3, ph * 1.7);
  };
  for (let j = 0; j <= L; j++) {
    const vx = at(j);
    p.px(vx, j, j < 2 ? G[1] : G[2]);
    if (j > 1 && j % every === 0 && j < L) {
      side = -side;
      p.px(vx + side, j, G[3]);
      p.px(vx + side * 2, j - 1, G[4]);
      p.px(vx + side, j - 1, j % (every * 2) === 0 ? G[4] : G[3]);
      if (j % (every * 3) === 0) p.px(vx + side * 2, j, G[2]);
    }
  }
  const tx = at(L);
  if (bloom) {
    p.px(tx, L + 1, bloom);
    p.px(tx - 1, L + 1, mix(bloom, G[2], 0.4));
    p.px(tx + 1, L + 1, mix(bloom, G[2], 0.4));
    p.px(tx, L + 2, bloom);
  } else p.px(tx + Math.sign(bend || 1), L + 1, G[3]);
}

// a small branch lying along the line, gently arched, with twigs and a pair of leaves at their ends
function branch(p, t, x, len, r, G, W) {
  const arch = r.range(0.8, 2.2), ph = r.range(0, TAU);
  for (let i = 0; i <= len; i++) {
    const u = i / len;
    p.px(x + i, -1 - Math.round(Math.sin(u * Math.PI) * arch), i % 5 === 0 ? W[1] : W[2]);
  }
  const twigs = r.int(2, 3);
  for (let k = 0; k < twigs; k++) {
    const u = r.range(0.2, 0.85), bx = x + Math.round(u * len), by = -1 - Math.round(Math.sin(u * Math.PI) * arch);
    const dir = r.sign(), h = r.int(3, 5), sway = 0.5 * wave(t, 1.4, ph + k);
    for (let j = 1; j <= h; j++) p.px(bx + dir * Math.round(j * 0.6) + sway * (j / h), by - j, W[3]);
    const ex = bx + dir * Math.round(h * 0.6) + sway, ey = by - h;
    p.px(ex + dir, ey - 1, G[4]);
    p.px(ex, ey - 1, G[3]);
    p.px(ex - dir, ey, G[3]);
  }
}

// a flower: a stem, a bloom of four petals round a bright heart; it nods in the breeze
function flower(p, t, x, h, c, r, G) {
  const ph = r.range(0, TAU), s = 0.7 * wave(t, 1.6, ph), big = r.chance(0.4);
  for (let j = 0; j < h; j++) p.px(x + s * (j / h) * (j / h), -1 - j, G[2]);
  if (h > 4) p.px(x + s * 0.25 + r.sign(), -3, G[3]);
  const bx = x + s, by = -1 - h;
  p.px(bx, by, r.chance(0.5) ? WHITE : mix(c, WHITE, 0.6));
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(bx + dx, by + dy, c);
  if (big) for (const [dx, dy] of [[1, -1], [-1, -1], [1, 1], [-1, 1]]) p.dot(bx + dx, by + dy, c, 0.5);
}

// a firefly: wanders round its home, glows up, holds, fades, dark for a while
function firefly(p, t, hx, hy, r, C) {
  const f = r.range(0.7, 1.3), ph = r.range(0, TAU), off0 = r.range(0, 1);
  let per = r.range(3.5, 6.5);
  if (LOOP) per = LOOP / Math.max(1, Math.round(LOOP / per));
  const off = off0 * per;
  const x = hx + 12 * wave(t, 0.37 * f, ph) + 4 * wave(t, 0.9 * f, ph * 2.1);
  const y = hy + 6 * wave(t, 0.49 * f, ph * 1.3) + 2 * wave(t, 1.3 * f, ph * 0.7);
  const u = ((t + off) % per) / per;
  const g = u < 0.08 ? u / 0.08 : u < 0.2 ? 1 : u < 0.45 ? 1 - (u - 0.2) / 0.25 : 0;
  if (g < 0.05) return;
  p.dot(x, y, g > 0.5 ? C[5] : C[3], Math.min(1, 0.3 + g));
  p.glow(x, y, 7, C[2], 0.45 * g);
  p.glow(x, y, 2.5, C[4], 0.5 * g);
}

/**
 * The grove along a line from (x0, 0) to (x1, 0) of the painter's space (y down, the line at y = 0).
 * o: { seed, leaves: greens dark to bright (6), wood: browns (4), flowers: bloom colours, fly: firefly
 *      ramp dark to bright (6), density: 1 by default, loop: seconds after which it repeats exactly
 *      (optional) }
 */
export function drawGrove(p, t, x0, x1, o) {
  LOOP = o.loop ?? 0;
  const G = fit(o.leaves, 6), W = fit(o.wood, 4), C = fit(o.fly, 6), F = o.flowers.map((c) => fit([c], 1)[0]);
  const S = o.seed ?? 1, len = x1 - x0, n = Math.max(2, Math.round((len / 30) * (o.density ?? 1)));
  const homes = [];
  // moss along the line, in patches, so the grove reads as one strip
  for (let x = Math.ceil(x0); x <= x1; x++) {
    const m = noise(x * 0.06, S * 13) + 0.5 * noise(x * 0.21, S * 13 + 1);
    if (m < 0.05) continue;
    p.px(x, -1, m > 0.45 ? G[3] : G[2]);
    if (m > 0.35) p.px(x, -2, m > 0.6 ? G[4] : G[3]);
    if (m > 0.75 && (x * 7 + S) % 5 === 0) p.px(x, -3, G[5]);
  }
  for (let k = 0; k < n; k++) {
    const r = rng(S, k, 17), cx = x0 + (k + 0.15 + 0.7 * r.next()) * (len / n);
    homes.push(cx);
    // a branch across the line, now and then, under the rest
    if (r.chance(0.28)) branch(p, t, cx - r.range(6, 14), r.int(14, 26), r, G, W);
    // vines hang from most clusters
    const vines = r.chance(0.72) ? r.int(1, 3) : 0;
    for (let v = 0; v < vines; v++) vine(p, t, Math.round(cx + r.range(-7, 7)), r.int(7, 34), rng(S, k, 31 + v), G, F);
    // a tuft of grass
    const blades = r.int(4, 11), ph = r.range(0, TAU);
    for (let b = 0; b < blades; b++) {
      const bx = Math.round(cx + r.range(-6, 6)), h = r.int(3, 9) + (r.chance(0.15) ? 4 : 0);
      blade(p, bx, h, (1 + r.next()) * 0.8 * wave(t, 1.6, ph + bx * 0.15) + 0.4 * wave(t, 3.1, bx * 0.3), G, r.int(2, 3));
    }
    // flowers in some of them
    const blooms = r.chance(0.6) ? r.int(1, 3) : 0;
    for (let f = 0; f < blooms; f++) flower(p, t, Math.round(cx + r.range(-6, 6)), r.int(4, 8), r.pick(F), rng(S, k, 51 + f), G);
  }
  // leaves let go of the vines and drift down, turning over as they fall
  cycle(t, LOOP || 9, Math.max(2, Math.round(n / 4)), S + 70, (g) => g.range(3, 4.5), (age, life, r) => {
    const k = age / life, x = r.pick(homes) + r.range(-6, 6) + 6 * wave(age, 1.8, r.range(0, TAU)) + age * r.range(-3, 3), y = 2 + age * r.range(9, 14);
    const flip = Math.floor(age * 4) % 2, c = k > 0.6 ? G[2] : G[4];
    const a = k > 0.75 ? 1 - (k - 0.75) * 4 : 1;
    p.dot(x, y, c, a);
    p.dot(x + (flip ? 1 : -1), y - 1, G[3], a);
  });
  // fireflies round the grove
  const flies = Math.max(2, Math.round(len / 90));
  for (let i = 0; i < flies; i++) {
    const r = rng(S, i, 97);
    firefly(p, t, x0 + (i + r.next()) * (len / flies), r.range(-12, 18), r, C);
  }
}
