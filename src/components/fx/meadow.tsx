"use client";

import { useTheme } from "next-themes";
import { resolveOptions } from "@/lib/pixelfx/core/index.js";
import * as fireflies from "@/lib/pixelfx/fx/weather/fireflies.js";
import { MEADOW_LOOK } from "@/lib/pixelfx/looks.js";
import { PixelCanvas } from "@/components/fx/pixel-canvas";
import { drawModule } from "@/components/fx/draw-module";
import { cn } from "@/lib/utils";

const LOOK = MEADOW_LOOK;

const SPAN = 300; // art pixels between two meadows laid side by side (each is 324 wide)
const LOOP = fireflies.meta.duration;

/**
 * The footer's meadow (pixelfx fireflies, MIT): blades of grass swaying along the bottom, fireflies
 * wandering above them, glowing up and fading each on its own rhythm. Pure decoration.
 */
export function Meadow({ className }: { className?: string }) {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "dark" : "light";
  return (
    <PixelCanvas
      // the top dissolves into the footer instead of ending on a line
      className={cn("[mask-image:linear-gradient(to_bottom,transparent,#000_45%)]", className)}
      scale={3}
      height={120}
      deps={[theme]}
      still={4}
      draw={(frame, t, w, h) => {
        const n = Math.ceil(w / SPAN) + 1;
        for (let i = 0; i < n; i++) {
          const opts = resolveOptions(fireflies.meta, { seed: 2 + i * 7, haze: false, ...LOOK[theme] });
          // each meadow runs at its own point of the 12 s loop, so they never pulse together
          drawModule(frame, fireflies, opts, i * SPAN + 20, h - 10, t + i * LOOP * 0.37, i % 2 === 1, theme === "dark" ? 1 : 0.6);
        }
      }}
    />
  );
}
