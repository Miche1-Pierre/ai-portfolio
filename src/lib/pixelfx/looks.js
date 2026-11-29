// The pixel effects' colours, per theme, shared by the site (src/components/fx) and the generator of the
// GitHub profile's animated pictures (scripts/gen-github-pixels.mjs).

/** The section dividers: the DA's greens and shape colours on paper, deeper in the night. */
export const GROVE_LOOK = {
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
};

/** The footer meadow: cobalt fireflies over green blades on paper, warm ones in the night. */
export const MEADOW_LOOK = {
  light: {
    palette: ["#0b1f5c", "#163a9e", "#1e4fc4", "#2f6bf6", "#5b8cff", "#9db8ff"],
    grass: ["#4f9a6a", "#5fae7a", "#6fbf8f", "#8fd0a5", "#b5e2c3", "#d8f0e0"],
  },
  dark: {
    palette: ["#2a3a10", "#5a7a1a", "#9ad02a", "#ffc94d", "#ffe9a8", "#ffffff"],
    grass: ["#0a1020", "#13233a", "#1b3346", "#24484f", "#2f5f58", "#3f7a63"],
  },
};
