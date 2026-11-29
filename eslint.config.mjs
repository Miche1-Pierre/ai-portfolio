import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  // vendored third-party code (pixelfx, MIT), kept as upstream wrote it; our own launch.js is linted
  { ignores: ["src/lib/pixelfx/core/**", "src/lib/pixelfx/fx/*/**"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
];

export default eslintConfig;
