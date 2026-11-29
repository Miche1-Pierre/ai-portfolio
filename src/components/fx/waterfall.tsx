"use client";

import { useTheme } from "next-themes";
import { resolveOptions } from "@/lib/pixelfx/core/index.js";
import * as waterfall from "@/lib/pixelfx/fx/water/waterfall.js";
import { PixelCanvas } from "@/components/fx/pixel-canvas";
import { drawModule } from "@/components/fx/draw-module";
import { cn } from "@/lib/utils";

// the water in the site's blues: a cobalt sheet over a pale pool on paper, deeper in the dark theme (the
// light ramp is lighter in its second and third steps, the pool's, so the pool stays a soft wash)
const WATER = {
  light: ["#16357f", "#b7ccfb", "#9dbcff", "#3f78f0", "#2f6bf6", "#5f8ff9", "#a9c6ff", "#e8f0ff"],
  dark: ["#0a1630", "#123063", "#1b4fb0", "#2f6bf6", "#5b8cff", "#8fb0ff", "#cddcff", "#ffffff"],
} as const;

const FALL = 64; // art pixels from the lip to the pool
const W = 150;
const H = FALL + 28;
const SCALE = 2;

/**
 * A small pixel waterfall (pixelfx, MIT) pouring over a section's hairline: the line is the ledge,
 * the water slides along it, falls, churns into a pool and throws a little mist. Place it with
 * absolute classes; its top edge sits 8 art pixels above the line.
 */
export function Waterfall({ className }: { className?: string }) {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "dark" : "light";
  return (
    <div aria-hidden className={cn("pointer-events-none absolute", className)} style={{ width: W * SCALE, top: -8 * SCALE }}>
      <PixelCanvas
        scale={SCALE}
        height={H}
        deps={[theme]}
        still={0.7}
        draw={(frame, t) => {
          const opts = resolveOptions(waterfall.meta, { palette: WATER[theme], height: FALL, width: 10, ledge: false, seed: 5 });
          drawModule(frame, waterfall, opts, W / 2, FALL + 8, t);
        }}
      />
    </div>
  );
}
