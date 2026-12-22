import { test } from "@playwright/test";
import { expect, type APIRequestContext, type Page } from "@playwright/test";
import type { Locator } from "@playwright/test";
import {
  blocksFor,
  entryPaths,
  homeSections,
  lastEntryLinkAt,
  mainLinks,
  linksTo,
  listsIn,
  listsUnderLabels,
  overlapHorizontally,
  type Block,
  type HomeSection,
} from "./testing/home.ts";

// E2E tests for specs/product/site.md, against the site built from the
// fixture entries in src/fixtures/content/ with SITE_URL
// https://example.com (playwright.config.ts). SITE-1 is the tracer
// bullet: the one happy path implementation makes work first.

/** The site address the fixtures are built with (playwright.config.ts). */
const SITE_URL = "https://example.com";

/** A published fixture entry in src/fixtures/content/. */
interface FixtureEntry {
  slug: string;
  title: string;
  /** The date in the front matter. */
  date: string;
  /** The same date, written as SITE-1 shows it. */
  shownDate: string;
  summary: string;
}

const HELLO_WORLD: FixtureEntry = {
  slug: "hello-world",
  title: "Hello world",
  date: "2026-12-01",
  shownDate: "1 December 2026",
  summary: "The first article, saying hello.",
};
const TYPED_CODE_BLOCKS: FixtureEntry = {
  slug: "typed-code-blocks",
  title: "Typed code blocks",
  date: "2026-11-24",
  shownDate: "24 November 2026",
  summary: "An article with a highlighted code sample.",
};
const PLAIN_NOTES: FixtureEntry = {
  slug: "plain-notes",
  title: "Plain notes",
  date: "2026-11-17",
  shownDate: "17 November 2026",
  summary: "An article with no tags at all.",
};
const TX_FACTORY: FixtureEntry = {
  slug: "tx-factory",
  title: "tx-factory: specs & tests",
  date: "2026-12-05",
  shownDate: "5 December 2026",
  summary: "A factory that turns approved specs into tested code.",
};

/** Every published fixture article, newest first. */
const ARTICLES: readonly FixtureEntry[] = [
  HELLO_WORLD,
  TYPED_CODE_BLOCKS,
  PLAIN_NOTES,
  {
    slug: "testing-in-small-steps",
    title: "Testing in small steps",
    date: "2026-11-10",
    shownDate: "10 November 2026",
    summary: "Why small steps make tests easier.",
  },
  {
    slug: "reading-specs-closely",
    title: "Reading specs closely",
    date: "2026-11-03",
    shownDate: "3 November 2026",
    summary: "How to read a spec before writing code.",
  },
  {
    slug: "writing-for-one-reader",
    title: "Writing for one reader",
    date: "2026-10-27",
    shownDate: "27 October 2026",
    summary: "Picture one reader when you write.",
  },
  {
    slug: "old-habits",
    title: "Old habits",
    date: "2026-10-20",
    shownDate: "20 October 2026",
    summary: "The oldest published article.",
  },
  // Characters XML must escape, so a feed that skips escaping breaks.
  {
    slug: "research-and-development",
    title: "Research & Development <notes>",
    date: "2026-10-13",
    shownDate: "13 October 2026",
    summary: 'Ampersands & angle brackets <in> "quoted" text.',
  },
];

/** Every published fixture project, newest first. */
const PROJECTS: readonly FixtureEntry[] = [
  TX_FACTORY,
  {
    slug: "site-builder",
    title: "Site builder",
    date: "2026-11-28",
    shownDate: "28 November 2026",
    summary: "A small static site builder.",
  },
  {
    slug: "cli-notes",
    title: "CLI notes",
    date: "2026-11-21",
    shownDate: "21 November 2026",
    summary: "A command line tool for quick notes.",
  },
  {
    slug: "data-pipeline",
    title: "Data pipeline",
    date: "2026-11-14",
    shownDate: "14 November 2026",
    summary: "Moves data from one place to another.",
  },
  {
    slug: "garden-planner",
    title: "Garden planner",
    date: "2026-11-07",
    shownDate: "7 November 2026",
    summary: "Plans what to plant and when.",
  },
  {
    slug: "recipe-box",
    title: "Recipe box",
    date: "2026-10-31",
    shownDate: "31 October 2026",
    summary: "Keeps family recipes in one place.",
  },
  {
    slug: "old-prototype",
    title: "Old prototype",
    date: "2026-10-24",
    shownDate: "24 October 2026",
    summary: "The oldest published project.",
  },
];

/**
 * The draft fixtures. They are newer than every published entry, so a
 * leak would put them first in every list.
 */
const DRAFTS = [
  {
    slug: "unfinished-article",
    path: "/articles/unfinished-article/",
    title: "Unfinished article draft",
  },
  {
    slug: "unfinished-project",
    path: "/projects/unfinished-project/",
    title: "Unfinished project draft",
  },
];

/** The code block in typed-code-blocks.md. */
const TYPED_CODE = [
  'const greeting: string = "hello";',
  "export function greet(): string {",
  "  return greeting;",
  "}",
].join("\n");

const articlePath = (entry: FixtureEntry): string => `/articles/${entry.slug}/`;
const projectPath = (entry: FixtureEntry): string => `/projects/${entry.slug}/`;
const fullAddress = (path: string): string => `${SITE_URL}${path}`;

/** The path a link points to, whether its href is relative or full. */
const pathOf = (href: string | null): string =>
  new URL(href ?? "", SITE_URL).pathname;

/**
 * The paths of the links in `main` to entry pages of one kind, in page
 * order. A second link to the same page right after the first (a title
 * and a "read more", say) counts once.
 */
const entryLinkPaths = async (
  page: Page,
  kind: "articles" | "projects",
): Promise<string[]> => {
  const hrefs = await page
    .getByRole("main")
    .getByRole("link")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  const entryPage = new RegExp(`^/${kind}/[^/]+/$`);
  return hrefs
    .map(pathOf)
    .filter((path) => entryPage.test(path))
    .filter((path, index, paths) => paths[index - 1] !== path);
};

/** Checks an entry page shows its title, date and rendered body. */
const expectEntryPage = async (
  page: Page,
  path: string,
  entry: FixtureEntry,
  body: { heading: string; paragraph: string },
): Promise<void> => {
  const response = await page.goto(path);

  expect(response?.status()).toBe(200);
  const main = page.getByRole("main");
  await expect(
    main.getByRole("heading", { level: 1, name: entry.title }),
  ).toBeVisible();
  await expect(main.getByText(entry.shownDate).first()).toBeVisible();
  await expect(
    main.getByRole("heading", { name: body.heading, exact: true }),
  ).toBeVisible();
  await expect(
    main.locator("p").filter({ hasText: body.paragraph }),
  ).toBeVisible();
};

/** Checks a list page shows exactly `entries`, newest first, and no `others`. */
const expectListPage = async (
  page: Page,
  kind: "articles" | "projects",
  entries: readonly FixtureEntry[],
  others: readonly FixtureEntry[],
): Promise<void> => {
  const pathFor = kind === "articles" ? articlePath : projectPath;
  const otherKind = kind === "articles" ? "projects" : "articles";

  const response = await page.goto(`/${kind}/`);

  expect(response?.status()).toBe(200);
  expect(await entryLinkPaths(page, kind)).toEqual(entries.map(pathFor));
  const main = page.getByRole("main");
  for (const entry of entries) {
    const link = main.getByRole("link", { name: entry.title }).first();
    await expect(link).toBeVisible();
    expect(pathOf(await link.getAttribute("href"))).toBe(pathFor(entry));
    // Where the browser itself would go, so a relative href fails.
    expect(
      await link.evaluate((anchor: HTMLAnchorElement) => anchor.href),
    ).toBe(new URL(pathFor(entry), page.url()).href);
    await expect(main.getByText(entry.shownDate).first()).toBeVisible();
    await expect(main.getByText(entry.summary).first()).toBeVisible();
    // The date and summary belong to this entry's own list item.
    const item = main.getByRole("listitem").filter({
      has: page.getByRole("link", { name: entry.title, exact: true }),
    });
    await expect(item).toHaveCount(1);
    await expect(item).toContainText(entry.shownDate);
    await expect(item).toContainText(entry.summary);
  }
  expect(await entryLinkPaths(page, otherKind)).toEqual([]);
  for (const other of others) {
    await expect(main.getByText(other.title)).toHaveCount(0);
  }
};

/** The share services of SITE-10, in order, and their share address. */
const SHARE_SERVICES = [
  {
    name: "LinkedIn",
    address: "https://www.linkedin.com/sharing/share-offsite/",
  },
  { name: "X", address: "https://x.com/intent/post" },
  { name: "Bluesky", address: "https://bsky.app/intent/compose" },
  { name: "Hacker News", address: "https://news.ycombinator.com/submitlink" },
  { name: "Reddit", address: "https://www.reddit.com/submit" },
  { name: "Email", address: "mailto:" },
] as const;

type ShareServiceName = (typeof SHARE_SERVICES)[number]["name"];

interface ShareLink {
  service: ShareServiceName;
  url: URL;
  target: string | null;
}

/** The address a share link points to, less its query. */
const addressOf = (url: URL): string =>
  url.protocol === "mailto:" ? "mailto:" : `${url.origin}${url.pathname}`;

/** The links on the page to a share service, in page order. */
const shareLinks = async (page: Page): Promise<ShareLink[]> => {
  const anchors = await page.locator("a[href]").evaluateAll((links) =>
    links.map((link) => ({
      href: link.getAttribute("href") ?? "",
      target: link.getAttribute("target"),
    })),
  );
  return anchors.flatMap(({ href, target }) => {
    if (!URL.canParse(href)) return [];
    const url = new URL(href);
    const service = SHARE_SERVICES.find(
      ({ address }) => address === addressOf(url),
    );
    return service === undefined
      ? []
      : [{ service: service.name, url, target }];
  });
};

/** Checks the share links of SITE-10 on one entry page. */
const expectShareLinks = async (
  page: Page,
  path: string,
  title: string,
): Promise<void> => {
  const url = fullAddress(path);
  await page.goto(path);
  await expect(
    page.getByRole("heading", { level: 1, name: title }),
  ).toBeVisible();

  const links = await shareLinks(page);

  expect(links.map((link) => link.service)).toEqual(
    SHARE_SERVICES.map((service) => service.name),
  );
  const query = (service: ShareServiceName): Record<string, string> =>
    Object.fromEntries(
      links.find((link) => link.service === service)?.url.searchParams ?? [],
    );
  expect(query("LinkedIn")).toEqual({ url });
  expect(query("X")).toEqual({ url, text: title });
  expect(query("Bluesky")).toEqual({ text: `${title} ${url}` });
  expect(query("Hacker News")).toEqual({ u: url, t: title });
  expect(query("Reddit")).toEqual({ url, title });
  expect(query("Email")).toEqual({ subject: title, body: url });
  for (const link of links) {
    const newTab = link.service !== "Email";
    expect(link.target === "_blank", `${link.service} opens a new tab`).toBe(
      newTab,
    );
  }
};

/** Gets a page that must exist and returns its text. */
const textOf = async (
  request: APIRequestContext,
  path: string,
): Promise<string> => {
  const response = await request.get(path);
  expect(response.status(), path).toBe(200);
  return response.text();
};

test("SITE-1: an article has its own page", async ({ page }) => {
  const path = articlePath(HELLO_WORLD);

  await expectEntryPage(page, path, HELLO_WORLD, {
    heading: "A first heading",
    paragraph: "This is the first paragraph.",
  });
});

test("SITE-2: a project has its own page", async ({ page }) => {
  const path = projectPath(TX_FACTORY);

  await expectEntryPage(page, path, TX_FACTORY, {
    heading: "How it works",
    paragraph: "Specs first, then tests, then code.",
  });
});

test("SITE-3: the articles page lists published articles, newest first", async ({
  page,
}) => {
  await expectListPage(page, "articles", ARTICLES, PROJECTS);
});

test("SITE-4: the projects page lists published projects, newest first", async ({
  page,
}) => {
  await expectListPage(page, "projects", PROJECTS, ARTICLES);
});

test("SITE-22: the home page shows the five newest projects and the two newest articles, newest first, each linked to its page", async ({
  page,
}) => {
  const newestProjects = PROJECTS.slice(0, 5);
  const newestArticles = ARTICLES.slice(0, 2);

  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  const links = await mainLinks(page);
  expect(entryPaths(links, "projects")).toEqual(
    newestProjects.map(projectPath),
  );
  expect(entryPaths(links, "articles")).toEqual(
    newestArticles.map(articlePath),
  );
  const main = page.getByRole("main");
  for (const [entry, path] of [
    ...newestProjects.map((entry) => [entry, projectPath(entry)] as const),
    ...newestArticles.map((entry) => [entry, articlePath(entry)] as const),
  ]) {
    const link = main.getByRole("link", { name: entry.title, exact: true });
    await expect(link, entry.title).toHaveCount(1);
    await expect(link, entry.title).toBeVisible();
    expect(
      await link.evaluate((anchor: HTMLAnchorElement) => anchor.href),
      entry.title,
    ).toBe(new URL(path, page.url()).href);
  }
  for (const older of [...PROJECTS.slice(5), ...ARTICLES.slice(2)]) {
    await expect(main.getByText(older.title), older.title).toHaveCount(0);
  }
});

test('SITE-22: the home page has a link to /projects/ after the projects and an "All articles" link to /articles/ after the articles', async ({
  page,
}) => {
  await page.goto("/");

  const links = await mainLinks(page);

  const lastProject = lastEntryLinkAt(links, "projects");
  const lastArticle = lastEntryLinkAt(links, "articles");
  expect(lastProject, "a project link").toBeGreaterThanOrEqual(0);
  expect(lastArticle, "an article link").toBeGreaterThanOrEqual(0);
  const allProjects = links.findIndex(
    (link, index) => index > lastProject && link.path === "/projects/",
  );
  expect(allProjects, "a link to /projects/ after the projects").toBe(
    lastProject + 1,
  );
  const allArticles = links.findIndex(
    (link, index) => index > lastArticle && link.path === "/articles/",
  );
  expect(allArticles, "a link to /articles/ after the articles").toBe(
    lastArticle + 1,
  );
  expect(links[allArticles]?.text).toBe("All articles");
  await expect(
    page.getByRole("main").getByRole("link", { name: "All articles" }),
  ).toHaveCount(1);
  // Both stay on the site the visitor opened: same origin, not only path.
  const anchors = page.getByRole("main").getByRole("link");
  for (const [index, path] of [
    [allProjects, "/projects/"],
    [allArticles, "/articles/"],
  ] as const) {
    expect(
      await anchors
        .nth(index)
        .evaluate((anchor: HTMLAnchorElement) => anchor.href),
      `${path} on this site`,
    ).toBe(new URL(path, page.url()).href);
  }
});

test("SITE-6: every page links to the main sections", async ({ page }) => {
  const paths = [
    "/",
    "/articles/",
    "/projects/",
    articlePath(HELLO_WORLD),
    projectPath(TX_FACTORY),
    "/articles/nope/",
  ];

  for (const path of paths) {
    await page.goto(path);

    const header = page.getByRole("banner");
    for (const [name, href] of [
      ["Home", "/"],
      ["Articles", "/articles/"],
      ["Projects", "/projects/"],
    ] as const) {
      const link = header.getByRole("link", { name, exact: true });
      await expect(link, `${name} link on ${path}`).toBeVisible();
      expect(
        pathOf(await link.getAttribute("href")),
        `${name} on ${path}`,
      ).toBe(href);
      // Where the browser itself would go, so an empty href fails.
      expect(
        await link.evaluate((anchor: HTMLAnchorElement) => anchor.href),
        `${name} resolved on ${path}`,
      ).toBe(new URL(href, page.url()).href);
    }
  }
});

test("SITE-7: drafts never appear", async ({ request }) => {
  const listings = [
    "/",
    "/articles/",
    "/projects/",
    "/rss.xml",
    "/sitemap.xml",
  ];

  for (const draft of DRAFTS) {
    const response = await request.get(draft.path);
    expect(response.status(), draft.path).toBe(404);
  }
  for (const path of listings) {
    const text = await textOf(request, path);
    for (const draft of DRAFTS) {
      expect(text, `${draft.title} on ${path}`).not.toContain(draft.title);
      expect(text, `${draft.slug} on ${path}`).not.toContain(draft.slug);
    }
  }
});

test("SITE-8: tags are shown on an entry page", async ({ page }) => {
  await page.goto(articlePath(HELLO_WORLD));

  const tags = page.getByRole("list", { name: "Tags" });

  await expect(tags.getByRole("listitem")).toHaveText([
    "typescript",
    "testing",
  ]);
});

test("SITE-8: an entry with no tags shows no tag list", async ({ page }) => {
  await page.goto(articlePath(PLAIN_NOTES));

  await expect(
    page.getByRole("heading", { level: 1, name: PLAIN_NOTES.title }),
  ).toBeVisible();

  await expect(page.getByRole("list", { name: "Tags" })).toHaveCount(0);
});

test("SITE-9: code blocks are highlighted", async ({ page }) => {
  await page.goto(articlePath(TYPED_CODE_BLOCKS));

  const pre = page.getByRole("main").locator("pre");

  await expect(pre).toHaveCount(1);
  const code = await pre.evaluate((block) => block.textContent);
  expect(code.replace(/\n$/, "")).toBe(TYPED_CODE);
  const colours = await pre.evaluate((block) => {
    const tokens = [...block.querySelectorAll("*")].filter(
      (element) => element.children.length === 0,
    );
    const colourOf = (text: string): string | null => {
      const token = tokens.find((element) =>
        element.textContent.includes(text),
      );
      return token === undefined ? null : getComputedStyle(token).color;
    };
    return { keyword: colourOf("const"), text: colourOf("hello") };
  });
  expect(colours.keyword).not.toBeNull();
  expect(colours.text).not.toBeNull();
  expect(colours.keyword).not.toBe(colours.text);
});

test("SITE-10: an article page has share links", async ({ page }) => {
  await expectShareLinks(page, articlePath(HELLO_WORLD), HELLO_WORLD.title);
});

test("SITE-10: a project page has share links", async ({ page }) => {
  await expectShareLinks(page, projectPath(TX_FACTORY), TX_FACTORY.title);
});

test("SITE-10: share links encode an article title with & and <", async ({
  page,
}) => {
  await expectShareLinks(
    page,
    "/articles/research-and-development/",
    "Research & Development <notes>",
  );
});
test('SITE-11: "Copy link" copies the page\'s address', async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const path = articlePath(HELLO_WORLD);
  await page.goto(path);

  await page.getByRole("button", { name: "Copy link", exact: true }).click();

  await expect(
    page.getByRole("button", { name: "Link copied", exact: true }),
  ).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(fullAddress(path));
  await expect(
    page.getByRole("button", { name: "Copy link", exact: true }),
  ).toBeVisible({ timeout: 10_000 });
});

test('SITE-12: "Share" uses the device\'s share menu where there is one', async ({
  page,
}) => {
  // A browser with the Web Share API: the share menu is replaced by one
  // that writes what it was given onto the page, where the test reads it.
  await page.addInitScript(() => {
    const share = (data?: ShareData): Promise<void> => {
      document.documentElement.dataset["shared"] = JSON.stringify(data ?? {});
      return Promise.resolve();
    };
    Object.defineProperty(Navigator.prototype, "share", {
      configurable: true,
      writable: true,
      value: share,
    });
    Object.defineProperty(Navigator.prototype, "canShare", {
      configurable: true,
      writable: true,
      value: () => true,
    });
  });
  const path = articlePath(HELLO_WORLD);
  await page.goto(path);

  await page.getByRole("button", { name: "Share", exact: true }).click();

  await expect(page.locator("html")).toHaveAttribute("data-shared");
  const shared: unknown = JSON.parse(
    (await page.locator("html").getAttribute("data-shared")) ?? "{}",
  );
  expect(shared).toEqual(
    expect.objectContaining({
      title: expect.stringContaining(HELLO_WORLD.title),
      url: fullAddress(path),
    }),
  );
});

test('SITE-12: "Share" is not shown in a browser without the Web Share API', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(Navigator.prototype, "share");
    Reflect.deleteProperty(Navigator.prototype, "canShare");
  });
  await page.goto(articlePath(HELLO_WORLD));

  await expect(
    page.getByRole("button", { name: "Copy link", exact: true }),
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Share", exact: true }),
  ).toBeHidden();
});

test("SITE-13: entry pages describe themselves to link previews", async ({
  page,
}) => {
  for (const [path, entry] of [
    [articlePath(HELLO_WORLD), HELLO_WORLD],
    [projectPath(TX_FACTORY), TX_FACTORY],
  ] as const) {
    const url = fullAddress(path);

    await page.goto(path);

    const head = page.locator("head");
    expect(await page.title(), path).toContain(entry.title);
    await expect(head.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      entry.summary,
    );
    await expect(head.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      url,
    );
    const ogTitle = await head
      .locator('meta[property="og:title"]')
      .getAttribute("content");
    expect(ogTitle, `og:title on ${path}`).toContain(entry.title);
    await expect(
      head.locator('meta[property="og:description"]'),
    ).toHaveAttribute("content", entry.summary);
    await expect(head.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      url,
    );
    await expect(head.locator('meta[property="og:type"]')).toHaveAttribute(
      "content",
      "article",
    );
  }
});

test("SITE-14: an RSS feed lists published articles", async ({
  page,
  request,
}) => {
  const xml = await textOf(request, "/rss.xml");

  const feed = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "application/xml");
    const root = doc.documentElement;
    const child = (parent: Element | null, name: string): Element | null =>
      [...(parent?.children ?? [])].find((el) => el.nodeName === name) ?? null;
    const text = (parent: Element | null, name: string): string | null =>
      child(parent, name)?.textContent.trim() ?? null;
    const channel = child(root, "channel");
    return {
      wellFormed: doc.getElementsByTagName("parsererror").length === 0,
      root: root.nodeName,
      version: root.getAttribute("version"),
      channel: {
        title: text(channel, "title"),
        link: text(channel, "link"),
        description: text(channel, "description"),
      },
      items: [...(channel?.children ?? [])]
        .filter((el) => el.nodeName === "item")
        .map((item) => ({
          title: text(item, "title"),
          link: text(item, "link"),
          pubDate: text(item, "pubDate"),
          description: text(item, "description"),
        })),
    };
  }, xml);

  expect(feed.wellFormed).toBe(true);
  expect(feed.root).toBe("rss");
  expect(feed.version).toBe("2.0");
  expect(feed.channel.title).toBeTruthy();
  expect(feed.channel.link).toBeTruthy();
  expect(feed.channel.description).toBeTruthy();
  expect(
    feed.items.map(({ title, link, description }) => ({
      title,
      link,
      description,
    })),
  ).toEqual(
    ARTICLES.map((article) => ({
      title: article.title,
      link: fullAddress(articlePath(article)),
      description: article.summary,
    })),
  );
  // RFC 822 dates, as RSS 2.0 asks, on the article's own day.
  const rfc822 =
    /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}(:\d{2})? (GMT|UT|Z|[+-]\d{4})$/;
  feed.items.forEach((item, index) => {
    expect(item.pubDate, `pubDate of item ${String(index)}`).toMatch(rfc822);
    expect(
      new Date(item.pubDate ?? "").toISOString().slice(0, 10),
      `pubDate of item ${String(index)}`,
    ).toBe(ARTICLES[index]?.date);
  });
});

test("SITE-15: a sitemap lists every published page", async ({
  page,
  request,
}) => {
  const expected = [
    "/",
    "/articles/",
    "/projects/",
    ...ARTICLES.map(articlePath),
    ...PROJECTS.map(projectPath),
  ].map(fullAddress);

  const xml = await textOf(request, "/sitemap.xml");

  const sitemap = await page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "application/xml");
    return {
      wellFormed: doc.getElementsByTagName("parsererror").length === 0,
      root: doc.documentElement.localName,
      locations: [...doc.getElementsByTagNameNS("*", "loc")].map((loc) =>
        loc.textContent.trim(),
      ),
    };
  }, xml);

  expect(sitemap.wellFormed).toBe(true);
  expect(sitemap.root).toBe("urlset");
  expect(sitemap.locations.toSorted()).toEqual(expected.toSorted());
  // The Sitemap protocol's namespace, which crawlers expect on urlset.
  const namespace = await page.evaluate(
    (source) =>
      new DOMParser().parseFromString(source, "application/xml").documentElement
        .namespaceURI,
    xml,
  );
  expect(namespace).toBe("http://www.sitemaps.org/schemas/sitemap/0.9");
});

test('SITE-16: an unknown address shows a "not found" page', async ({
  page,
}) => {
  const response = await page.goto("/articles/nope/");

  expect(response?.status()).toBe(404);
  const main = page.getByRole("main");
  await expect(main.getByText(/not found/i).first()).toBeVisible();
  const links = await main
    .getByRole("link")
    .evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href")));
  expect(links.map(pathOf)).toContain("/");
  // Where the browser itself would go, so an empty href fails.
  const resolved = await main
    .getByRole("link")
    .evaluateAll((anchors: HTMLAnchorElement[]) =>
      anchors.map((anchor) => anchor.href),
    );
  expect(resolved).toContain(new URL("/", page.url()).href);
});

// The CV on the home page (SITE-17 and SITE-18, spec issue #9; SITE-22
// and SITE-23, spec issue #14). These run against src/fixtures/content/,
// which has a cv.md. SITE-24, the home page with no CV, is in
// no-cv.spec.ts, against src/fixtures/content-no-cv/.

/** A role in the fixture cv.md, with its dates as SITE-18 shows them. */
interface FixtureRole {
  title: string;
  organisation: string;
  location: string;
  /** The date range, such as "Jan 2025 – Present". */
  dates: RegExp;
  highlights: string[];
  skills: string[];
  /** The organisation's website, if the role has a url. */
  url?: string;
}

/** The fixture CV, src/fixtures/content/cv.md. */
const CV = {
  name: "Ada Fixture",
  headline: "Backend and full-stack engineer",
  summary: "Ten years building backends, APIs and the sites in front of them.",
  links: [
    { label: "GitHub", url: "https://github.com/ada-fixture" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/ada-fixture" },
    { label: "X", url: "https://x.com/ada-fixture" },
    { label: "Website", url: "https://ada.example.org/" },
  ],
  education: [
    "BSc Computer Science, Example University",
    "AWS Certified Developer – Associate",
  ],
  skills: [
    { group: "Languages", items: ["TypeScript", "Go", "PHP"] },
    { group: "Platforms", items: ["AWS", "Kubernetes", "Postgres"] },
  ],
} as const;

/** The fixture CV's roles, newest first (cv.md lists them out of order). */
const CV_ROLES: readonly FixtureRole[] = [
  {
    title: "Staff Platform Engineer",
    organisation: "Example Ltd",
    location: "Remote",
    dates: /Jan 2025\s*–\s*Present/,
    highlights: ["Led the move to typed contracts across twelve services."],
    skills: ["TypeScript", "Postgres", "AWS"],
    url: "https://example.org/",
  },
  {
    title: "Senior Backend Engineer",
    organisation: "Sample Co",
    location: "Lagos, Nigeria",
    dates: /Apr 2022\s*–\s*Jan 2025/,
    highlights: [
      "Cut the nightly batch from four hours to twenty minutes.",
      "Mentored three engineers through their first on-call.",
    ],
    skills: ["Go", "Kubernetes"],
  },
  {
    title: "Software Developer",
    organisation: "First Job Inc",
    location: "Abuja, Nigeria",
    dates: /Jun 2019\s*–\s*Mar 2022/,
    highlights: ["Wrote the first version of the billing service."],
    skills: ["PHP", "MySQL"],
  },
];

/** The CV section of the home page: the outermost section with the name. */
const cvSection = (page: Page): Locator =>
  page
    .getByRole("main")
    .locator("section, [role='region']")
    .filter({ hasText: CV.name })
    .first();

/** The block of each fixture role in the CV section, newest first. */
const roleBlocks = async (page: Page): Promise<Block[]> => {
  const blocks = await blocksFor(
    cvSection(page),
    CV_ROLES.map((role) => role.title),
  );
  return blocks.map((block, index) => {
    expect(block, `the role ${CV_ROLES[index]?.title ?? ""}`).not.toBeNull();
    return block ?? { text: "", lists: [], links: [], order: -1 };
  });
};

/** Opens the home page at `width` and returns its top-level sections. */
const homeAt = async (page: Page, width: number): Promise<HomeSection[]> => {
  await page.setViewportSize({ width, height: 900 });
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("main")).toContainText(CV.name);
  return homeSections(page);
};

/** Checks the sections are the CV, then Projects, then Articles. */
const expectCvProjectsArticles = (sections: readonly HomeSection[]): void => {
  expect(sections, "three sections in main").toHaveLength(3);
  const [cv, projects, articles] = sections;
  expect(cv?.text).toContain(CV.name);
  expect(cv?.text).toContain(CV.headline);
  expect(projects && linksTo(projects, "projects")).toBe(true);
  expect(projects && linksTo(projects, "articles")).toBe(false);
  expect(articles && linksTo(articles, "articles")).toBe(true);
  expect(articles && linksTo(articles, "projects")).toBe(false);
  for (const section of sections) {
    expect(
      section.headings.length,
      `a heading in ${section.text.slice(0, 60)}`,
    ).toBeGreaterThan(0);
  }
  expect(projects?.headings.join(" ")).toMatch(/projects/i);
  expect(articles?.headings.join(" ")).toMatch(/articles/i);
};

test("SITE-17: the home page shows the CV, then Projects, then Articles", async ({
  page,
}) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  const sections = await homeSections(page);
  expectCvProjectsArticles(sections);
  expect(sections[1]?.linkPaths).toEqual(
    expect.arrayContaining(PROJECTS.slice(0, 5).map(projectPath)),
  );
  expect(sections[2]?.linkPaths).toEqual(
    expect.arrayContaining(ARTICLES.slice(0, 2).map(articlePath)),
  );
});

test("SITE-17: on a narrow screen (375 px wide) the CV, Projects and Articles are stacked in that order", async ({
  page,
}) => {
  const sections = await homeAt(page, 375);

  expectCvProjectsArticles(sections);
  const [cv, projects, articles] = sections.map((section) => section.box);
  if (cv === undefined || projects === undefined || articles === undefined) {
    throw new Error("expected three sections");
  }
  expect(projects.top).toBeGreaterThanOrEqual(cv.bottom - 1);
  expect(articles.top).toBeGreaterThanOrEqual(projects.bottom - 1);
  for (const box of [cv, projects, articles]) {
    expect(box.left).toBeGreaterThanOrEqual(-1);
    expect(box.right).toBeLessThanOrEqual(375 + 1);
  }
  expect(overlapHorizontally(cv, projects)).toBe(true);
  expect(overlapHorizontally(projects, articles)).toBe(true);
});

test("SITE-18: the CV section shows the name, headline, summary and links", async ({
  page,
}) => {
  await page.goto("/");

  const section = cvSection(page);

  await expect(section).toContainText(CV.name);
  await expect(section).toContainText(CV.headline);
  await expect(section).toContainText(CV.summary);
  for (const { label, url } of CV.links) {
    const link = section.getByRole("link", { name: label, exact: true });
    await expect(link, label).toHaveCount(1);
    expect(
      await link.evaluate((anchor: HTMLAnchorElement) => anchor.href),
      label,
    ).toBe(new URL(url).href);
  }
});

test("SITE-18: the CV's GitHub, LinkedIn and X links are icons with a tooltip, and any other link is text", async ({
  page,
}) => {
  await page.goto("/");
  const section = cvSection(page);

  for (const [name, icon] of [
    ["GitHub", "tabler:brand-github"],
    ["LinkedIn", "tabler:brand-linkedin"],
    ["X", "tabler:brand-x"],
  ] as const) {
    const link = section.getByRole("link", { name, exact: true });
    const tooltip = link.getByText(name, { exact: true });
    await expect(link.locator("svg:visible")).toHaveAttribute(
      "data-icon",
      icon,
    );
    await expect(tooltip).toBeHidden();
    await link.hover();
    await expect(tooltip, `${name} on hover`).toBeVisible();
    await page.mouse.move(0, 0);
    await tabTo(page, link);
    await expect(tooltip, `${name} on focus`).toBeVisible();
  }

  const website = section.getByRole("link", { name: "Website", exact: true });
  await expect(website).toHaveText("Website");
  await expect(website.locator("svg")).toHaveCount(0);
});

test('SITE-18: the CV section shows the roles newest first, with title, organisation, location and dates such as "Jan 2025 – Present" and "Apr 2022 – Jan 2025"', async ({
  page,
}) => {
  await page.goto("/");

  const blocks = await roleBlocks(page);

  const orders = blocks.map((block) => block.order);
  expect(orders).toEqual(orders.toSorted((a, b) => a - b));
  expect(new Set(orders).size).toBe(CV_ROLES.length);
  CV_ROLES.forEach((role, index) => {
    const text = blocks[index]?.text ?? "";
    expect(text, role.title).toContain(role.title);
    expect(text, role.title).toContain(role.organisation);
    expect(text, role.title).toContain(role.location);
    expect(text, role.title).toMatch(role.dates);
  });
  // Each role shows its own dates, not another role's.
  expect(blocks[1]?.text).not.toMatch(/Present/);
  expect(blocks[2]?.text).not.toMatch(/Present/);
});

test("SITE-18: each role shows its highlights and its skills as a list of tags", async ({
  page,
}) => {
  await page.goto("/");

  const blocks = await roleBlocks(page);

  CV_ROLES.forEach((role, index) => {
    const block = blocks[index];
    for (const highlight of role.highlights) {
      expect(block?.text, role.title).toContain(highlight);
    }
    expect(block?.lists, `the skill tags of ${role.title}`).toContainEqual(
      role.skills,
    );
  });
});

test("SITE-18: a role with a url links its organisation name there, and a role without one does not", async ({
  page,
}) => {
  await page.goto("/");

  const blocks = await roleBlocks(page);

  CV_ROLES.forEach((role, index) => {
    const links = (blocks[index]?.links ?? []).filter(
      (link) => link.text === role.organisation,
    );
    if (role.url === undefined) {
      expect(links, role.organisation).toEqual([]);
    } else {
      expect(links, role.organisation).toEqual([
        { text: role.organisation, href: role.url },
      ]);
    }
  });
  await expect(
    cvSection(page).getByRole("link", { name: "Sample Co" }),
  ).toHaveCount(0);
});

test("SITE-18: the CV section shows the education list and each skill group with its items", async ({
  page,
}) => {
  await page.goto("/");
  const section = cvSection(page);

  const lists = await listsIn(section);
  // Each group's items are a list shown after the group's name, with no
  // other group name or role title between them.
  const labelled = await listsUnderLabels(section, [
    ...CV.skills.map((skill) => skill.group),
    ...CV_ROLES.map((role) => role.title),
  ]);

  expect(lists, "the education list").toContainEqual([...CV.education]);
  for (const skill of CV.skills) {
    await expect(section).toContainText(skill.group);
    expect(labelled, skill.group).toContainEqual({
      label: skill.group,
      items: [...skill.items],
    });
  }
});

test("SITE-23: on wide screens (1280 px), the CV is alone in the main column, and Projects then Articles are in a narrower sidebar beside it, starting level with the top of the CV", async ({
  page,
}) => {
  const sections = await homeAt(page, 1280);

  expectCvProjectsArticles(sections);
  const [cv, projects, articles] = sections.map((section) => section.box);
  if (cv === undefined || projects === undefined || articles === undefined) {
    throw new Error("expected three sections");
  }
  // The CV is alone in its column: nothing else is above or below it.
  expect(overlapHorizontally(cv, projects)).toBe(false);
  expect(overlapHorizontally(cv, articles)).toBe(false);
  // Projects and Articles share the sidebar, Articles below Projects.
  expect(overlapHorizontally(projects, articles)).toBe(true);
  expect(articles.top).toBeGreaterThanOrEqual(projects.bottom - 1);
  // The sidebar is narrower than the CV and starts level with it.
  expect(projects.width).toBeLessThan(cv.width);
  expect(articles.width).toBeLessThan(cv.width);
  expect(Math.abs(projects.top - cv.top)).toBeLessThanOrEqual(4);
});

/** The controls of the "Share" area (SITE-25), in order, and their icons. */
const SHARE_CONTROLS = [
  { name: "LinkedIn", role: "link", icon: "tabler:brand-linkedin" },
  { name: "X", role: "link", icon: "tabler:brand-x" },
  { name: "Bluesky", role: "link", icon: "tabler:brand-bluesky" },
  { name: "Hacker News", role: "link", icon: "tabler:brand-ycombinator" },
  { name: "Reddit", role: "link", icon: "tabler:brand-reddit" },
  { name: "Email", role: "link", icon: "tabler:mail" },
  { name: "Copy link", role: "button", icon: "tabler:link" },
  { name: "Share", role: "button", icon: "tabler:share-2" },
] as const;

const COPY_LINK_CONTROLS = SHARE_CONTROLS.slice(0, 7);

/** A browser with the Web Share API, as in the SITE-12 test. */
const mockWebShare = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "share", {
      configurable: true,
      writable: true,
      value: () => Promise.resolve(),
    });
    Object.defineProperty(Navigator.prototype, "canShare", {
      configurable: true,
      writable: true,
      value: () => true,
    });
  });
};

/** The "Share" area of the page. */
const shareArea = (page: Page): Locator =>
  page.getByRole("complementary", { name: "Share" });

/** One control of the share area, by its role and exact name. */
const shareControl = (
  page: Page,
  control: { name: string; role: "link" | "button" },
): Locator =>
  shareArea(page).getByRole(control.role, {
    name: control.name,
    exact: true,
  });

/** The visible controls (links and buttons) of the share area. */
const visibleControls = (page: Page): Locator =>
  shareArea(page).locator("a:visible, button:visible");

/** Presses Tab until `target` has focus, with the mouse away. */
const tabTo = async (page: Page, target: Locator): Promise<void> => {
  await page.mouse.move(0, 0);
  for (let presses = 0; presses < 80; presses++) {
    await page.keyboard.press("Tab");
    const focused = await target.evaluate(
      (element) => element === document.activeElement,
    );
    if (focused) return;
  }
  throw new Error("Tab never reached the control");
};

const SHARE_PAGES = [
  articlePath(HELLO_WORLD),
  projectPath(TX_FACTORY),
] as const;

for (const path of SHARE_PAGES) {
  test(`SITE-25: the share area on ${path} holds the named controls in order`, async ({
    page,
  }) => {
    await page.goto(path);

    const controls = visibleControls(page);
    await expect(controls).toHaveCount(COPY_LINK_CONTROLS.length);
    for (const [index, control] of COPY_LINK_CONTROLS.entries()) {
      const element = controls.nth(index);
      await expect(element, control.name).toHaveAccessibleName(control.name);
      await expect(shareControl(page, control)).toHaveCount(1);
      await expect(shareControl(page, control)).toBeVisible();
    }
  });

  test(`SITE-25: on ${path} each control shows its icon and a tooltip with its name`, async ({
    page,
  }) => {
    await mockWebShare(page);
    await page.goto(path);
    await expect(visibleControls(page)).toHaveCount(SHARE_CONTROLS.length);

    for (const control of SHARE_CONTROLS) {
      const element = shareControl(page, control);
      const tooltip = element.getByText(control.name, { exact: true });
      const icons = element.locator("svg:visible");

      await page.mouse.move(0, 0);
      await page.locator("body").evaluate(() => {
        (document.activeElement as HTMLElement | null)?.blur();
      });
      await expect(icons, control.name).toHaveCount(1);
      await expect(icons).toHaveAttribute("data-icon", control.icon);
      expect(
        (await element.evaluate((e) => (e as HTMLElement).innerText)).trim(),
        `${control.name} has no visible text`,
      ).toBe("");
      await expect(tooltip).toHaveCount(1);
      await expect(tooltip).toBeHidden();

      await element.hover();
      await expect(tooltip, `${control.name} on hover`).toBeVisible();
      await page.mouse.move(0, 0);
      await expect(tooltip, `${control.name} after hover`).toBeHidden();

      await tabTo(page, element);
      await expect(tooltip, `${control.name} on focus`).toBeVisible();
      await expect(icons).toHaveCount(1);
      await page.locator("body").evaluate(() => {
        (document.activeElement as HTMLElement | null)?.blur();
      });
      await expect(tooltip, `${control.name} after blur`).toBeHidden();
    }
  });
}

for (const [path, width] of SHARE_PAGES.flatMap((p) =>
  [1280, 375, 320].map((w) => [p, w] as const),
)) {
  test(`SITE-25: all eight controls sit on one row on ${path} at ${String(width)} px`, async ({
    page,
  }) => {
    await mockWebShare(page);
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    const controls = visibleControls(page);
    await expect(controls).toHaveCount(SHARE_CONTROLS.length);

    for (const [index, control] of SHARE_CONTROLS.entries()) {
      await expect(controls.nth(index)).toHaveAccessibleName(control.name);
    }
    const boxes = await controls.evaluateAll((elements) =>
      elements.map((element) => {
        const { left, right, top, width, height } =
          element.getBoundingClientRect();
        return { left, right, top, width, height };
      }),
    );
    for (const [index, box] of boxes.entries()) {
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.height).toBeGreaterThanOrEqual(24);
      const before = boxes[index - 1];
      if (before !== undefined) {
        expect(
          box.left,
          `control ${String(index)} is right of the last`,
        ).toBeGreaterThan(before.left);
        expect(Math.abs(box.top - before.top)).toBeLessThanOrEqual(1);
      }
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
    }
    const scroll = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scroll.scrollWidth).toBeLessThanOrEqual(scroll.clientWidth);
  });
}

test("SITE-25: with JavaScript off the links still show icons and tooltips", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL: baseURL ?? "",
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  await page.goto(articlePath(HELLO_WORLD));

  for (const control of SHARE_CONTROLS.slice(0, 6)) {
    const element = shareControl(page, control);
    await expect(element, control.name).toBeVisible();
    await expect(element.locator("svg:visible")).toHaveAttribute(
      "data-icon",
      control.icon,
    );
  }
  const hackerNews = shareControl(page, SHARE_CONTROLS[3]);
  await hackerNews.hover();
  await expect(
    hackerNews.getByText("Hacker News", { exact: true }),
  ).toBeVisible();
  await context.close();
});

test("SITE-25: the page loads nothing from another host", async ({
  page,
  baseURL,
}) => {
  const origins = new Set<string>();
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.protocol === "http:" || url.protocol === "https:") {
      origins.add(url.origin);
    }
  });
  await page.goto(articlePath(HELLO_WORLD), { waitUntil: "networkidle" });

  expect([...origins]).toEqual([new URL(baseURL ?? "").origin]);
});

/** What the test drives in place of the browser's clipboard. */
interface ClipboardMock {
  texts: string[];
  mode: "resolve" | "reject" | "pending";
  pending: { resolve: () => void; reject: () => void }[];
}
declare global {
  interface Window {
    __clipboard: ClipboardMock;
  }
}

/** Replaces `writeText` by one the test settles. */
const mockClipboard = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    const mock: ClipboardMock = { texts: [], mode: "resolve", pending: [] };
    window.__clipboard = mock;
    Object.defineProperty(Clipboard.prototype, "writeText", {
      configurable: true,
      writable: true,
      value: (text: string): Promise<void> => {
        mock.texts.push(text);
        if (mock.mode === "reject") {
          return Promise.reject(new DOMException("denied", "NotAllowedError"));
        }
        if (mock.mode === "resolve") return Promise.resolve();
        return new Promise<void>((resolve, reject) => {
          mock.pending.push({
            resolve,
            reject: () => {
              reject(new DOMException("denied", "NotAllowedError"));
            },
          });
        });
      },
    });
  });
};

const setClipboardMode = (
  page: Page,
  mode: ClipboardMock["mode"],
): Promise<void> =>
  page.evaluate((next) => {
    window.__clipboard.mode = next;
  }, mode);

const settlePending = (
  page: Page,
  index: number,
  outcome: "resolve" | "reject",
): Promise<void> =>
  page.evaluate(
    ([at, how]) => {
      window.__clipboard.pending[at]?.[how]();
    },
    [index, outcome] as const,
  );

/** The copy button, whatever it says now: the one with this exact name. */
const copyButton = (page: Page, name: string): Locator =>
  shareArea(page).getByRole("button", { name, exact: true });

/** Checks the copy button's name, icon and tooltip, hovering it. */
const expectCopyButton = async (
  page: Page,
  name: "Copy link" | "Link copied" | "Copy failed",
  icon: "tabler:link" | "tabler:check",
): Promise<void> => {
  const button = copyButton(page, name);
  await expect(button, name).toBeVisible();
  await expect(button.locator("svg:visible")).toHaveCount(1);
  await expect(button.locator("svg:visible")).toHaveAttribute(
    "data-icon",
    icon,
  );
  await button.hover();
  await expect(button.getByText(name, { exact: true })).toBeVisible();
};

/** Checks that the address field shows `address`, focused and selected. */
const expectFieldShown = async (page: Page, address: string): Promise<void> => {
  const field = page.getByRole("textbox");
  await expect(field).toBeVisible();
  await expect(field).toHaveValue(address);
  await expect(field).toBeFocused();
  const selection = await field.evaluate((element) => {
    const input = element as HTMLInputElement;
    return {
      start: input.selectionStart,
      end: input.selectionEnd,
      length: input.value.length,
    };
  });
  expect(selection).toEqual({
    start: 0,
    end: selection.length,
    length: selection.length,
  });
  expect(selection.length).toBe(address.length);
};

const expectNoField = async (page: Page): Promise<void> => {
  await expect(page.getByRole("textbox")).toBeHidden();
};

const ARTICLE_ADDRESS = fullAddress(articlePath(HELLO_WORLD));
const PROJECT_ADDRESS = fullAddress(projectPath(TX_FACTORY));

test("SITE-26: a copy that worked shows the tick, then the link again after 2.5 s", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.clock.install();
  await page.goto(articlePath(HELLO_WORLD));

  await copyButton(page, "Copy link").click();

  await expectCopyButton(page, "Link copied", "tabler:check");
  await expectNoField(page);
  await page.clock.runFor(1500);
  await expectCopyButton(page, "Link copied", "tabler:check");
  await page.clock.runFor(1000);
  await expectCopyButton(page, "Copy link", "tabler:link");
});

test("SITE-26: a second press restarts the two seconds", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.clock.install();
  await page.goto(articlePath(HELLO_WORLD));

  await copyButton(page, "Copy link").click();
  await expectCopyButton(page, "Link copied", "tabler:check");
  await page.clock.runFor(1500);
  await copyButton(page, "Link copied").click();
  await page.clock.runFor(1500);
  await expectCopyButton(page, "Link copied", "tabler:check");
  await page.clock.runFor(1000);
  await expectCopyButton(page, "Copy link", "tabler:link");
});

test("SITE-26: a refused write shows the failure and the selected address", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(Clipboard.prototype, "writeText", {
      configurable: true,
      writable: true,
      value: () =>
        Promise.reject(new DOMException("denied", "NotAllowedError")),
    });
  });
  await page.clock.install();
  await page.goto(articlePath(HELLO_WORLD));

  await copyButton(page, "Copy link").click();

  await expectCopyButton(page, "Copy failed", "tabler:link");
  await expectFieldShown(page, ARTICLE_ADDRESS);
  await page.clock.runFor(2500);
  await expectCopyButton(page, "Copy failed", "tabler:link");
  await expectFieldShown(page, ARTICLE_ADDRESS);
});

test("SITE-26: a browser with no clipboard shows the failure and the selected address", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "clipboard", {
      configurable: true,
      get: () => undefined,
    });
  });
  await page.clock.install();
  await page.goto(articlePath(HELLO_WORLD));

  await copyButton(page, "Copy link").click();

  await expectCopyButton(page, "Copy failed", "tabler:link");
  await expectFieldShown(page, ARTICLE_ADDRESS);
  await page.clock.runFor(2500);
  await expectCopyButton(page, "Copy failed", "tabler:link");
  await expectFieldShown(page, ARTICLE_ADDRESS);
});

test("SITE-26: on a project page the copy holds the project's address", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.clock.install();
  await page.goto(projectPath(TX_FACTORY));

  await copyButton(page, "Copy link").click();

  await expectCopyButton(page, "Link copied", "tabler:check");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    PROJECT_ADDRESS,
  );
});

test("SITE-26: on a project page a refused write selects the project's address", async ({
  page,
}) => {
  await mockClipboard(page);
  await page.clock.install();
  await page.goto(projectPath(TX_FACTORY));
  await setClipboardMode(page, "reject");

  await copyButton(page, "Copy link").click();

  await expectCopyButton(page, "Copy failed", "tabler:link");
  await expectFieldShown(page, PROJECT_ADDRESS);
});

test("SITE-26: a refusal after a success is not undone by the success's reset", async ({
  page,
}) => {
  await mockClipboard(page);
  await page.clock.install();
  await page.goto(articlePath(HELLO_WORLD));

  await copyButton(page, "Copy link").click();
  await expectCopyButton(page, "Link copied", "tabler:check");
  await page.clock.runFor(1000);
  await setClipboardMode(page, "reject");
  await copyButton(page, "Link copied").click();

  await expectCopyButton(page, "Copy failed", "tabler:link");
  await expectFieldShown(page, ARTICLE_ADDRESS);
  await page.clock.runFor(1500);
  await expectCopyButton(page, "Copy failed", "tabler:link");
  await expectFieldShown(page, ARTICLE_ADDRESS);
  await page.clock.runFor(1500);
  await expectCopyButton(page, "Copy failed", "tabler:link");
  await expectFieldShown(page, ARTICLE_ADDRESS);
});

test("SITE-26: a success after a refusal hides the address field", async ({
  page,
}) => {
  await mockClipboard(page);
  await page.clock.install();
  await page.goto(articlePath(HELLO_WORLD));
  await setClipboardMode(page, "reject");
  await copyButton(page, "Copy link").click();
  await expectCopyButton(page, "Copy failed", "tabler:link");
  await expectFieldShown(page, ARTICLE_ADDRESS);

  await setClipboardMode(page, "resolve");
  await copyButton(page, "Copy failed").click();

  await expectCopyButton(page, "Link copied", "tabler:check");
  await expectNoField(page);
  await page.clock.runFor(2500);
  await expectCopyButton(page, "Copy link", "tabler:link");
  await expectNoField(page);
});

test("SITE-26: an older pending write that succeeds does not undo a newer refusal", async ({
  page,
}) => {
  await mockClipboard(page);
  await page.clock.install();
  await page.goto(articlePath(HELLO_WORLD));
  await setClipboardMode(page, "pending");
  await copyButton(page, "Copy link").click();
  await expect
    .poll(() => page.evaluate(() => window.__clipboard.pending.length))
    .toBe(1);
  await setClipboardMode(page, "reject");

  await copyButton(page, "Copy link").click();
  await expectCopyButton(page, "Copy failed", "tabler:link");
  await settlePending(page, 0, "resolve");

  await expectCopyButton(page, "Copy failed", "tabler:link");
  await expectFieldShown(page, ARTICLE_ADDRESS);
  await page.clock.runFor(2500);
  await expectCopyButton(page, "Copy failed", "tabler:link");
  await expectFieldShown(page, ARTICLE_ADDRESS);
});

test("SITE-26: an older pending write that fails does not undo a newer success", async ({
  page,
}) => {
  await mockClipboard(page);
  await page.clock.install();
  await page.goto(articlePath(HELLO_WORLD));
  await setClipboardMode(page, "pending");
  await copyButton(page, "Copy link").click();
  await expect
    .poll(() => page.evaluate(() => window.__clipboard.pending.length))
    .toBe(1);
  await setClipboardMode(page, "resolve");

  await copyButton(page, "Copy link").click();
  await expectCopyButton(page, "Link copied", "tabler:check");
  await settlePending(page, 0, "reject");

  await expectCopyButton(page, "Link copied", "tabler:check");
  await expectNoField(page);
  await page.clock.runFor(2500);
  await expectCopyButton(page, "Copy link", "tabler:link");
});
