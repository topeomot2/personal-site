import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";

const isCI = Boolean(process.env["CI"]);
// The built site (apps/web), served locally.
const webURL = process.env["E2E_WEB_URL"] ?? "http://localhost:4321";
// The site is built from the tests' own entries, never the real content,
// and its full links use this address (specs/modules/content.md).
const contentDir = fileURLToPath(
  new URL("src/fixtures/content/", import.meta.url),
);
const siteURL = "https://example.com";
// The same site built from fixtures with no cv.md (SITE-20), into its own
// folder, served on its own port. Only no-cv.spec.ts runs against it.
const noCvURL = process.env["E2E_NO_CV_URL"] ?? "http://localhost:4322";
const noCvContentDir = fileURLToPath(
  new URL("src/fixtures/content-no-cv/", import.meta.url),
);
const noCvSpec = "**/no-cv.spec.ts";

/**
 * End-to-end tests: the product spec, checked against the built site.
 * They talk to the site only through its interface (HTTP, browser).
 */
export default defineConfig({
  testDir: "./src",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: webURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      testIgnore: noCvSpec,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "chromium-no-cv",
      testMatch: noCvSpec,
      use: { ...devices["Desktop Chrome"], baseURL: noCvURL },
    },
  ],
  // Builds the site from the fixtures, then serves it. Locally an
  // already-running server is reused; in CI each run starts fresh.
  // Playwright starts these one after the other, so the two builds never
  // run at the same time. Astro allows one preview server per project
  // unless the second ignores its lock file.
  webServer: [
    {
      command: "pnpm --filter @repo/web start",
      url: webURL,
      reuseExistingServer: !isCI,
      env: { CONTENT_DIR: contentDir, SITE_URL: siteURL },
    },
    {
      command:
        "pnpm --filter @repo/web exec astro build --outDir dist-no-cv && " +
        "pnpm --filter @repo/web exec astro preview --outDir dist-no-cv --port 4322 --ignore-lock",
      url: noCvURL,
      reuseExistingServer: !isCI,
      env: { CONTENT_DIR: noCvContentDir, SITE_URL: siteURL },
    },
  ],
});
