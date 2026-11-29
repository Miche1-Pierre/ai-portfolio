// The portfolio's launch: the rocket of the intro's last station lights up, shakes on the pad in a billow of
// smoke, then climbs on a jet of flame, leaving a trail. Built from pixelfx parts: the jet (a cone of flame in
// clean bands with shock diamonds, white-hot at the nozzle) is pixelfx's projectiles/rocket jet turned to point
// down, and the smoke is drawn with its cloud() (puffs merged into one volume, lit on top, warmed by the fire).
// pixelfx: MIT License, Copyright (c) 2026 Patch; its rocket jet and smoke adapt Sprite Fusion's open-source
// effects, MIT License, Copyright (c) 2026 Hugo Duprez. See ../LICENSE.
import { clamp, fit, mix, rand } from "../core/index.js";
import { beat, cloud, spark } from "./projectiles/_lib.js";

export const FIRE = ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"];

// the jet, pointing down from the nozzle at (x0, y0), s times the original's width: fr changes every frame so
// it flickers
function jet(p, F, x0, y0, J, wob, fr, s = 1) {
  const dia = [0, 1, 2, 3].map((i) => (3.6 + i * 4.3 + (rand(fr, i, 41) - 0.5) * 0.7) * s);
  p.shade(x0 - 7 * s, y0, x0 + 7 * s, y0 + J + 2, (x, y) => {
    const u = y - y0;
    if (u < 0) return;
    const q = u / J;
    if (q > 1.05) return;
    const adx = Math.abs(x - x0), qq = Math.min(q, 1), w = (2.6 + 2.4 * Math.pow(qq, 0.7)) * (1 - qq * qq) * wob * s;
    const m = w - adx + (rand(Math.floor(y) * 7 + Math.floor(x) * 131, fr) - 0.5) * 0.9 * Math.min(1, 0.25 + q * 2);
    if (m < -0.5) return;
    if (m < 0.5) return F[q < 0.45 ? 3 : 2];
    for (let i = 0; i < dia.length; i++) {
      if (dia[i] > J * 0.72) break;
      const d = Math.abs(u - dia[i]) / ((1.9 - i * 0.15) * s) + adx / ((1.7 - i * 0.25) * s);
      if (d < 1) return d < 0.55 && i < 3 ? F[8] : F[7];
    }
    if (u < 1.6 * s && adx < 1.6 * s) return F[8];
    const lvl = (1 - adx / Math.max(0.6, w)) * (1 - Math.pow(qq, 1.5));
    return lvl > 0.62 ? (u < 3 ? F[7] : F[5]) : lvl > 0.38 ? F[5] : lvl > 0.16 ? F[4] : F[3];
  });
}

/**
 * One frame of the launch, in frame pixels (y down), the pad's centre at (0, 0).
 * o: {
 *   power: 0..1, the engines (0 off, 1 full thrust),
 *   nozzle(age): [x, y] of the nozzle `age` seconds ago (the rocket climbs, so the trail is where it was),
 *   billow: 0..1, how much smoke has rolled out over the pad,
 *   padAt(age): 0..1, how much smoke the pad was making `age` seconds ago (optional, billow otherwise),
 *   smoke: a dark-to-bright ramp (7), fire: the flame ramp (9), size: the jet's width (1 is pixelfx's), seed,
 * }
 */
export function drawLaunch(p, t, o) {
  if (o.power <= 0 && o.billow <= 0) return;
  const F = fit(o.fire ?? FIRE, 9), SM = fit(o.smoke, 7), S = o.seed ?? 3;
  const WR = [mix(F[0], SM[0], 0.55), mix(F[1], SM[1], 0.5), mix(F[2], SM[2], 0.45), mix(F[3], SM[3], 0.3), mix(F[4], SM[4], 0.3), mix(F[6], SM[5], 0.3), F[7]];
  const fr = Math.floor(t * 30 + 1e-6), [nx, ny] = o.nozzle(0);
  const sz = o.size ?? 1, pw = o.power, J = (16 + 10 * pw) * sz * (0.84 + 0.32 * rand(fr, S, 1)), wob = (0.85 + 0.25 * pw) * (0.92 + 0.16 * rand(fr, S, 2));
  const list = [];

  // the pad: smoke rolls out along the ground both ways, swells, rises and thins
  if (o.billow > 0)
    beat(t, 3.2, 54, S + 1, (r) => r.range(2.2, 3.2), (age, life, r, i) => {
      // how much smoke the pad was making when this puff was born: none once the rocket is up, so the
      // last puffs drift off and thin away instead of rolling forever
      if (i / 54 > (o.padAt ? o.padAt(age) : o.billow)) return;
      const k = age / life, side = r.sign(), out = 1 - Math.exp(-age * r.range(0.9, 1.4));
      const x = side * (r.range(2, 8) + out * r.range(22, 48)), y = -r.range(0, 4) - k * r.range(10, 30) - out * r.range(0, 8);
      const rad = r.range(3.5, 5) + out * r.range(8, 15);
      const a = Math.min(1, age * 6) * Math.pow(1 - k, 1.4) * 0.8;
      list.push({ x, y, r: rad, a, b: clamp(0.95 - k * 0.5 + r.range(-0.08, 0.08)), w: pw * Math.exp(-age * 2.4) });
    });

  // the trail: puffs left where the nozzle was, drifting a little, swelling and thinning behind the climb
  if (pw > 0)
    beat(t, 2.4, 60, S + 2, (r) => r.range(1.6, 2.4), (age, life, r) => {
      const [bx, by] = o.nozzle(age);
      if (by > -6) return; // still on the pad: the pad smoke covers it
      const k = age / life, drift = Math.sin(age * 1.7 + r.range(0, 6.3)) * age * 2.2;
      const x = bx + r.range(-2, 2) + drift + r.sign() * age * r.range(1, 5), y = by + 10 + age * r.range(4, 10);
      const rad = r.range(2.5, 3.5) + (1 - Math.exp(-1.6 * age)) * r.range(6, 11);
      const a = Math.min(1, age * 10) * Math.pow(1 - k, 1.3) * 0.72;
      list.push({ x, y, r: rad, a, b: clamp(0.9 - k * 0.45), w: Math.exp(-age * 5) });
    });
  cloud(p, list, SM, WR, { dens: 2.2, lit: 1.5, max: 0.97 });

  if (pw <= 0) return;
  // sparks shed from the jet, falling away
  const SP = [F[7], F[6], F[4], F[3]];
  beat(t, 1.2, 14, S + 4, (r) => r.range(0.25, 0.5), (age, life, r) => {
    const vx = r.range(-60, 60), vy = r.range(40, 140), x = nx + vx * age, y = ny + 6 + vy * age + 90 * age * age;
    spark(p, x, y, vx, vy + 180 * age, 1 - age / life, SP, 0.4);
  });
  // tongues of flame torn off the tip, cooling as they drop behind
  beat(t, 1.2, 24, S + 3, (r) => r.range(0.08, 0.16), (age, life, r) => {
    const k = age / life, x = nx + r.range(-2, 2), y = ny + J * r.range(0.6, 0.9) + age * r.range(30, 80);
    const idx = 7 - Math.floor(Math.pow(k, 0.7) * 4), rad = r.range(1.2, 2.2) * (1 - k * 0.6) * (0.6 + 0.4 * pw);
    p.circle(x, y, rad, F[idx - 2]);
    p.circle(x - rad * 0.1, y - rad * 0.25, rad * 0.65, F[idx]);
    p.glow(x, y, rad * 2.4 + 2, F[idx], 0.2 * (1 - k));
  });
  // on the pad the flame hits the deck and spreads into the smoke: it grows to full length as it climbs
  jet(p, F, nx, ny, J * (0.55 + 0.45 * pw) * clamp(0.32 + -ny / 40), wob, fr + S * 31, sz);
  // light: the flame's own glow, a white-hot nozzle, and the smoke under it lit from inside
  p.glowLine(nx, ny + 2, nx, ny + J * 0.85, 10 * sz, F[4], 0.22 * pw);
  p.glow(nx, ny + 1, 7 * sz, F[7], 0.45 * pw);
  p.glow(nx, ny + J + 6, 22 * sz, F[4], 0.2 * pw);
}

