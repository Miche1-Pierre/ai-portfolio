"use client";

import { useTheme } from "next-themes";
import { painterFor, resolveOptions } from "@/lib/pixelfx/core/index.js";
import * as waterfall from "@/lib/pixelfx/fx/water/waterfall.js";
import { drawGrove } from "@/lib/pixelfx/fx/grove.js";
import { GROVE_LOOK } from "@/lib/pixelfx/looks.js";
import { PixelCanvas } from "@/components/fx/pixel-canvas";
import { drawModule } from "@/components/fx/draw-module";
import { cn } from "@/lib/utils";

const LOOK = GROVE_LOOK;

const SCALE = 2;
/** art pixels above the line (flowers, fireflies, the water sliding to the edge) */
export const GROVE_ABOVE = 24;
const FALL = 44;
const H = GROVE_ABOVE + FALL + 28;
// the edges dissolve into the page instead of ending on a hard line
const FADE = {
  maskImage: "linear-gradient(to right, transparent, #000 5%, #000 95%, transparent), linear-gradient(to bottom, transparent, #000 22%, #000 68%, transparent)",
  WebkitMaskImage: "linear-gradient(to right, transparent, #000 5%, #000 95%, transparent), linear-gradient(to bottom, transparent, #000 22%, #000 68%, transparent)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
} as const;

/**
 * A section divider in pixel art (pixelfx, MIT): a little grove along the line (grass, moss, flowers,
 * vines and branches, falling leaves, fireflies) and, on wide screens, a waterfall pouring off each end.
 * Spans the page's width; its top sits GROVE_ABOVE art pixels above the line. `seed` makes each
 * divider grow its own way.
 */
export function Grove({ seed, waterfalls = true, className }: { seed: number; waterfalls?: boolean; className?: string }) {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "dark" : "light";
  const L = LOOK[theme];
  return (
    <div aria-hidden className={cn("pointer-events-none", className)} style={{ ...FADE, top: -GROVE_ABOVE * SCALE }}>
      <PixelCanvas
        scale={SCALE}
        height={H}
        deps={[theme, seed, waterfalls]}
        still={1.3}
        draw={(frame, t, w) => {
          // the waterfalls need room beside the content: from about 1000 px wide
          const falls = waterfalls && w >= 500;
          const xs = falls ? [Math.round(w * 0.055), Math.round(w * 0.945)] : [];
          for (const x of xs) {
            const opts = resolveOptions(waterfall.meta, { palette: L.water, height: FALL, width: 9, ledge: false, seed: 5 + seed + x });
            drawModule(frame, waterfall, opts, x, GROVE_ABOVE + FALL, t + x * 0.01);
          }
          const p = painterFor(frame).place(0, GROVE_ABOVE, false, 0);
          p.fade = 1;
          p.lightK = L.light;
          const [a, b] = falls ? [xs[0] + 34, xs[1] - 34] : [w * 0.04, w * 0.96];
          drawGrove(p, t, a, b, { seed, leaves: L.leaves, wood: L.wood, flowers: L.flowers, fly: L.fly, density: falls ? 1 : 0.8 });
        }}
      />
    </div>
  );
}
