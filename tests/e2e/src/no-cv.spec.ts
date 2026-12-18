import { test } from "@playwright/test";

// E2E tests for SITE-20 (specs/product/site.md): the home page with no CV.
// They run in the "chromium-no-cv" project, against the site built from
// src/fixtures/content-no-cv/, which has no cv.md (playwright.config.ts).

test.fixme("SITE-20: with no CV, the home page shows Articles in the main column and Projects in the sidebar, with no empty CV section", () => {
  // todo: implementation fills this in
});

test.fixme("SITE-20: with no CV, on a narrow screen (375 px wide) Projects and Articles are stacked in that order", () => {
  // todo: implementation fills this in
});
