import { painterFor } from "@/lib/pixelfx/core/index.js";
import type { PixelFrame } from "@/components/fx/pixel-canvas";

/** Draws a pixelfx effect module (drawBack, then draw) at (x, y), flipped or not, at time t; `light` scales its glow. */
export function drawModule(
  frame: PixelFrame,
  mod: { meta: { duration?: number; loop?: boolean }; draw: (...a: never[]) => void; drawBack?: (...a: never[]) => void },
  opts: Record<string, unknown>,
  x: number,
  y: number,
  t: number,
  flip = false,
  light = 1
) {
  const p = painterFor(frame);
  p.place(x, y, flip, 0);
  p.fade = 1;
  p.lightK = light;
  const D = mod.meta.duration ?? 1;
  const tt = mod.meta.loop ? ((t % D) + D) % D : Math.min(t, D);
  const call = (fn: unknown) => (fn as (p: unknown, t: number, o: unknown) => void)(p, tt, opts);
  if (mod.drawBack) {
    p.layer = "back";
    call(mod.drawBack);
  }
  p.layer = "front";
  call(mod.draw);
}
