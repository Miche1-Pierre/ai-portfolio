"use client";

import { useTheme } from "next-themes";
import { resolveOptions } from "@/lib/pixelfx/core/index.js";
import * as fireflies from "@/lib/pixelfx/fx/weather/fireflies.js";
import { PixelCanvas } from "@/components/fx/pixel-canvas";
import { drawModule } from "@/components/fx/draw-module";
import { cn } from "@/lib/utils";

// recoloured for the site: cobalt fireflies over green blades on paper, warm ones in the night footer
const LOOK = {
  light: {
    palette: ["#0b1f5c", "#163a9e", "#1e4fc4", "#2f6bf6", "#5b8cff", "#9db8ff"],
    grass: ["#4f9a6a", "#5fae7a", "#6fbf8f", "#8fd0a5", "#b5e2c3", "#d8f0e0"],
  },
  dark: {
    palette: ["#2a3a10", "#5a7a1a", "#9ad02a", "#ffc94d", "#ffe9a8", "#ffffff"],
    grass: ["#0a1020", "#13233a", "#1b3346", "#24484f", "#2f5f58", "#3f7a63"],
  },
} as const;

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
