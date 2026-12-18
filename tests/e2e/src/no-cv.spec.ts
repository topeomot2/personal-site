import { test } from "@playwright/test";
import { expect, type Page } from "@playwright/test";
import {
  homeSections,
  linksTo,
  overlapHorizontally,
  type HomeSection,
} from "./testing/home.ts";

// E2E tests for SITE-20 (specs/product/site.md): the home page with no CV.
// They run in the "chromium-no-cv" project, against the site built from
// src/fixtures/content-no-cv/, which has no cv.md (playwright.config.ts).

/** The two fixture entries in src/fixtures/content-no-cv/. */
const LONE_ARTICLE = { path: "/articles/lone-article/", title: "Lone article" };
const LONE_PROJECT = { path: "/projects/lone-project/", title: "Lone project" };

/**
 * Opens the home page at `width` and returns its top-level sections,
 * which must be only Projects and Articles, in that reading order.
 */
const projectsAndArticlesAt = async (
  page: Page,
  width: number,
): Promise<{ projects: HomeSection; articles: HomeSection }> => {
  await page.setViewportSize({ width, height: 900 });
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("main")).toContainText(LONE_ARTICLE.title);

  const sections = await homeSections(page);

  // Only Projects and Articles: no CV section, empty or not.
  expect(sections, "two sections in main").toHaveLength(2);
  const [projects, articles] = sections;
  if (projects === undefined || articles === undefined) {
    throw new Error("expected two sections");
  }
  expect(linksTo(projects, "projects")).toBe(true);
  expect(linksTo(projects, "articles")).toBe(false);
  expect(projects.linkPaths).toContain(LONE_PROJECT.path);
  expect(projects.headings.join(" ")).toMatch(/projects/i);
  expect(linksTo(articles, "articles")).toBe(true);
  expect(linksTo(articles, "projects")).toBe(false);
  expect(articles.linkPaths).toContain(LONE_ARTICLE.path);
  expect(articles.headings.join(" ")).toMatch(/articles/i);
  return { projects, articles };
};

test("SITE-20: with no CV, the home page shows Articles in the main column and Projects in the sidebar, with no empty CV section", async ({
  page,
}) => {
  const { projects, articles } = await projectsAndArticlesAt(page, 1280);

  expect(overlapHorizontally(articles.box, projects.box)).toBe(false);
  expect(projects.box.width).toBeLessThan(articles.box.width);
});

test("SITE-20: with no CV, on a narrow screen (375 px wide) Projects and Articles are stacked in that order", async ({
  page,
}) => {
  const { projects, articles } = await projectsAndArticlesAt(page, 375);

  expect(articles.box.top).toBeGreaterThanOrEqual(projects.box.bottom - 1);
  expect(overlapHorizontally(projects.box, articles.box)).toBe(true);
  for (const box of [projects.box, articles.box]) {
    expect(box.left).toBeGreaterThanOrEqual(-1);
    expect(box.right).toBeLessThanOrEqual(375 + 1);
  }
});
