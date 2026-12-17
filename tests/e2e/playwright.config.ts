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
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Builds the site from the fixtures, then serves it. Locally an
  // already-running server is reused; in CI each run starts fresh.
  webServer: {
    command: "pnpm --filter @repo/web start",
    url: webURL,
    reuseExistingServer: !isCI,
    env: { CONTENT_DIR: contentDir, SITE_URL: siteURL },
  },
});
