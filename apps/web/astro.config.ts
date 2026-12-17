import { defineConfig } from "astro/config";

// A static site: every page is HTML built from the Markdown entries at
// build time (specs/product/site.md). SITE_URL is the site's public
// address, used for full links; the E2E tests set their own.
const site = process.env["SITE_URL"];

export default defineConfig({
  output: "static",
  trailingSlash: "always",
  ...(site === undefined ? {} : { site }),
});
