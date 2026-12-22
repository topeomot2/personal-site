import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import icon from "astro-icon";

// A static site: every page is HTML built from the Markdown entries at
// build time (specs/product/site.md). SITE_URL is the site's public
// address, used for full links; the E2E tests set their own. It can also
// come from apps/web/.env (see .env.example); a variable already set in
// the environment wins over the file.
const envFile = fileURLToPath(new URL(".env", import.meta.url));
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}
const site = process.env["SITE_URL"];

export default defineConfig({
  output: "static",
  trailingSlash: "always",
  integrations: [icon()],
  ...(site === undefined || site === "" ? {} : { site }),
});
