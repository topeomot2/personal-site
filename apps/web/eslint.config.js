import { createConfig } from "@tx-factory/config/eslint";
import globals from "globals";

// The shared rules, plus browser globals for the code that runs in the
// page. `.astro` files are checked by `astro check` (typecheck).
export default [
  ...createConfig({ rootDir: import.meta.dirname }),
  { ignores: [".astro/**"] },
  {
    files: ["src/**/*.ts"],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
];
