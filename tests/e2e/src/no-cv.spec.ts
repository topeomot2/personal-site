import { test } from "@playwright/test";
import { expect, type Page } from "@playwright/test";
import {
  entryPaths,
  homeSections,
  lastEntryLinkAt,
  linksTo,
  mainContentEdges,
  mainLinks,
  type HomeSection,
} from "./testing/home.ts";

// E2E tests for SITE-24 (specs/product/site.md): the home page with no CV.
// They run in the "chromium-no-cv" project, against the site built from
// src/fixtures/content-no-cv/, which has no cv.md (playwright.config.ts).

/** The published entries in src/fixtures/content-no-cv/, newest first. */
const PROJECT = { path: "/projects/lone-project/", title: "Lone project" };
const ARTICLES = [
  { path: "/articles/lone-article/", title: "Lone article" },
  { path: "/articles/second-article/", title: "Second article" },
  { path: "/articles/third-article/", title: "Third article" },
] as const;
/** The two newest articles, which the home page shows (SITE-22). */
const NEWEST_ARTICLES = ARTICLES.slice(0, 2);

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
  await expect(page.getByRole("main")).toContainText(PROJECT.title);

  const sections = await homeSections(page);

  // Only Projects and Articles: no CV section, empty or not.
  expect(sections, "two sections in main").toHaveLength(2);
  const [projects, articles] = sections;
  if (projects === undefined || articles === undefined) {
    throw new Error("expected two sections");
  }
  expect(linksTo(projects, "projects")).toBe(true);
  expect(linksTo(projects, "articles")).toBe(false);
  expect(projects.headings.join(" ")).toMatch(/projects/i);
  expect(linksTo(articles, "articles")).toBe(true);
  expect(linksTo(articles, "projects")).toBe(false);
  expect(articles.headings.join(" ")).toMatch(/articles/i);
  return { projects, articles };
};

test("SITE-24: with no CV, the home page shows the latest projects then the latest articles, as in SITE-22, with no empty CV section", async ({
  page,
}) => {
  await projectsAndArticlesAt(page, 1280);

  const links = await mainLinks(page);

  expect(entryPaths(links, "projects")).toEqual([PROJECT.path]);
  expect(entryPaths(links, "articles")).toEqual(
    NEWEST_ARTICLES.map((article) => article.path),
  );
  const main = page.getByRole("main");
  for (const entry of [PROJECT, ...NEWEST_ARTICLES]) {
    await expect(
      main.getByRole("link", { name: entry.title, exact: true }),
      entry.title,
    ).toBeVisible();
  }
  await expect(main.getByText(ARTICLES[2].title)).toHaveCount(0);
  // The "All" links follow their lists, as in SITE-22.
  const lastProject = lastEntryLinkAt(links, "projects");
  const lastArticle = lastEntryLinkAt(links, "articles");
  expect(links[lastProject + 1]?.path, "after the projects").toBe("/projects/");
  expect(links[lastArticle + 1], "after the articles").toEqual({
    text: "All articles",
    path: "/articles/",
  });
  // Both stay on the site the visitor opened: same origin, not only path.
  const anchors = main.getByRole("link");
  for (const [index, path] of [
    [lastProject + 1, "/projects/"],
    [lastArticle + 1, "/articles/"],
  ] as const) {
    expect(
      await anchors
        .nth(index)
        .evaluate((anchor: HTMLAnchorElement) => anchor.href),
      `${path} on this site`,
    ).toBe(new URL(path, page.url()).href);
  }
});

test("SITE-24: with no CV, on wide screens (1280 px) the home page has no empty column", async ({
  page,
}) => {
  const { projects, articles } = await projectsAndArticlesAt(page, 1280);

  const edges = await mainContentEdges(page);

  // Between them the two sections reach both sides of the space main
  // gives its content, so no column of it is left empty.
  const left = Math.min(projects.box.left, articles.box.left);
  const right = Math.max(projects.box.right, articles.box.right);
  expect(left).toBeLessThanOrEqual(edges.left + 2);
  expect(right).toBeGreaterThanOrEqual(edges.right - 2);
  for (const box of [projects.box, articles.box]) {
    expect(box.width).toBeGreaterThan(0);
  }
  // Projects first, and the two never overlap: Articles starts at or
  // below the bottom of Projects.
  expect(
    articles.box.top,
    "Articles below Projects, not over it",
  ).toBeGreaterThanOrEqual(projects.box.bottom - 1);
});
