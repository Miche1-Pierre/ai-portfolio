"use client";

import { useTheme } from "next-themes";
import { painterFor, resolveOptions } from "@/lib/pixelfx/core/index.js";
import * as waterfall from "@/lib/pixelfx/fx/water/waterfall.js";
import { drawGrove } from "@/lib/pixelfx/fx/grove.js";
import { PixelCanvas } from "@/components/fx/pixel-canvas";
import { drawModule } from "@/components/fx/draw-module";
import { cn } from "@/lib/utils";

// recoloured for the site, per theme: the DA's greens and shape colours on paper, deeper in the night
const LOOK = {
  light: {
    light: 0.6,
    water: ["#16357f", "#b7ccfb", "#9dbcff", "#3f78f0", "#2f6bf6", "#5f8ff9", "#a9c6ff", "#e8f0ff"],
    leaves: ["#2e5e3f", "#3f7a52", "#4f9a6a", "#6fbf8f", "#93d3aa", "#c2e8cf"],
    wood: ["#5e4d3a", "#7d6750", "#9c8466", "#bfa67f"],
    flowers: ["#f27aae", "#ffb81f", "#ef6a4c", "#5b8cff", "#b48cff"],
    fly: ["#0b1f5c", "#163a9e", "#1e4fc4", "#2f6bf6", "#5b8cff", "#9db8ff"],
  },
  dark: {
    light: 1,
    water: ["#0a1630", "#123063", "#1b4fb0", "#2f6bf6", "#5b8cff", "#8fb0ff", "#cddcff", "#ffffff"],
    leaves: ["#0f2a22", "#1b3f31", "#25563f", "#3f7a5c", "#5fa37b", "#8fcaa3"],
    wood: ["#3b3226", "#55473a", "#6f5d4b", "#8d7860"],
    flowers: ["#f99bc3", "#ffc94d", "#ef6a4c", "#a9c6ff", "#e2f78c"],
    fly: ["#2a3a10", "#5a7a1a", "#9ad02a", "#ffc94d", "#ffe9a8", "#ffffff"],
  },
} as const;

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
