import { createConfig } from "@tx-factory/config/eslint";
import globals from "globals";

// The shared rules, plus browser globals for the code that runs in the
// page. `.astro` files are checked by `astro check` (typecheck).
export default [
  ...createConfig({ rootDir: import.meta.dirname }),
  // dist-no-cv: the E2E build with no CV (tests/e2e/playwright.config.ts).
  { ignores: [".astro/**", "dist-no-cv/**"] },
  {
    files: ["src/**/*.ts"],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
];
