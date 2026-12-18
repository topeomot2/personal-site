import { test } from "@playwright/test";

// E2E tests for SITE-24 (specs/product/site.md): the home page with no CV.
// They run in the "chromium-no-cv" project, against the site built from
// src/fixtures/content-no-cv/, which has no cv.md (playwright.config.ts).

test.fixme("SITE-24: with no CV, the home page shows the latest projects then the latest articles, as in SITE-22, with no empty CV section", () => {
  // todo: implementation fills this in
});

test.fixme("SITE-24: with no CV, on wide screens (1280 px) the home page has no empty column", () => {
  // todo: implementation fills this in
});
