import type { Locator, Page } from "@playwright/test";

// Helpers for the home page tests (SITE-17, SITE-23, SITE-24), shared by
// site.spec.ts and no-cv.spec.ts. They read the page only through what a
// browser shows: elements, their text, links and where they are drawn.

/** Where an element is drawn, in page pixels. */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
}

/** A top-level section of `main`, as a visitor sees it. */
export interface HomeSection {
  /** Its text, whitespace collapsed. */
  text: string;
  /** The text of each heading inside it. */
  headings: string[];
  /** The path of every link inside it, in page order. */
  linkPaths: string[];
  box: Box;
}

/**
 * The sections of `main` that sit in no other section, in reading
 * (document) order. A section is a `section` element or a `region`.
 */
export const homeSections = (page: Page): Promise<HomeSection[]> =>
  page.getByRole("main").evaluate((main) => {
    const all = [...main.querySelectorAll("section, [role='region']")];
    const top = all.filter(
      (element) =>
        !all.some((other) => other !== element && other.contains(element)),
    );
    const clean = (text: string | null): string =>
      (text ?? "").replace(/\s+/g, " ").trim();
    return top.map((section) => {
      const rect = section.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const left = rect.left + window.scrollX;
      return {
        text: clean(section.textContent),
        headings: [
          ...section.querySelectorAll(
            "h1, h2, h3, h4, h5, h6, [role='heading']",
          ),
        ].map((heading) => clean(heading.textContent)),
        linkPaths: [...section.querySelectorAll("a[href]")].map(
          (link) =>
            new URL(link.getAttribute("href") ?? "", window.location.href)
              .pathname,
        ),
        box: {
          left,
          top,
          right: left + rect.width,
          bottom: top + rect.height,
          width: rect.width,
        },
      };
    });
  });

/** True when the section links to an entry page of this kind. */
export const linksTo = (
  section: HomeSection,
  kind: "articles" | "projects",
): boolean =>
  section.linkPaths.some((path) => new RegExp(`^/${kind}/[^/]+/$`).test(path));

/** A link in `main`, as a visitor sees it. */
export interface MainLink {
  /** Its text, whitespace collapsed. */
  text: string;
  /** The path the browser would go to. */
  path: string;
}

/** Every link in `main`, in reading (document) order. */
export const mainLinks = (page: Page): Promise<MainLink[]> =>
  page
    .getByRole("main")
    .getByRole("link")
    .evaluateAll((links: HTMLAnchorElement[]) =>
      links.map((link) => ({
        text: (link.textContent ?? "").replace(/\s+/g, " ").trim(),
        path: new URL(link.href).pathname,
      })),
    );

/**
 * The paths of the entry pages of one kind that `links` point to, in
 * order. A second link to the same page right after the first counts once.
 */
export const entryPaths = (
  links: readonly MainLink[],
  kind: "articles" | "projects",
): string[] =>
  links
    .map((link) => link.path)
    .filter((path) => new RegExp(`^/${kind}/[^/]+/$`).test(path))
    .filter((path, index, paths) => paths[index - 1] !== path);

/**
 * The place in `links` of the last link to an entry page of one kind
 * (-1 if there is none).
 */
export const lastEntryLinkAt = (
  links: readonly MainLink[],
  kind: "articles" | "projects",
): number =>
  links.findLastIndex((link) =>
    new RegExp(`^/${kind}/[^/]+/$`).test(link.path),
  );

/**
 * The left and right edges of the space `main` gives its content: its
 * box less its border and padding.
 */
export const mainContentEdges = (
  page: Page,
): Promise<{ left: number; right: number }> =>
  page.getByRole("main").evaluate((main) => {
    const rect = main.getBoundingClientRect();
    const style = getComputedStyle(main);
    const px = (value: string): number => Number.parseFloat(value) || 0;
    const left =
      rect.left +
      window.scrollX +
      px(style.borderLeftWidth) +
      px(style.paddingLeft);
    const right =
      rect.right +
      window.scrollX -
      px(style.borderRightWidth) -
      px(style.paddingRight);
    return { left, right };
  });

/** True when two boxes share some horizontal space. */
export const overlapHorizontally = (a: Box, b: Box): boolean =>
  a.left < b.right - 1 && b.left < a.right - 1;

/** The items of each list inside `root`, each item's text collapsed. */
export const listsIn = (root: Locator): Promise<string[][]> =>
  root.evaluate((rootElement) =>
    [...rootElement.querySelectorAll("ul, ol, [role='list']")].map((list) =>
      [...list.querySelectorAll(":scope > li, :scope > [role='listitem']")].map(
        (item) => item.textContent.replace(/\s+/g, " ").trim(),
      ),
    ),
  );

/**
 * For each list inside `root`, its items and the last of `labels` shown
 * before it in reading order (`null` if none is). A label is shown where
 * the deepest element holding its text sits.
 */
export const listsUnderLabels = (
  root: Locator,
  labels: readonly string[],
): Promise<{ label: string | null; items: string[] }[]> =>
  root.evaluate((rootElement, labels) => {
    const clean = (text: string | null): string =>
      (text ?? "").replace(/\s+/g, " ").trim();
    const elements = [...rootElement.querySelectorAll("*")];
    const shownAt = labels.flatMap((label) => {
      const at = elements.findIndex(
        (element) =>
          clean(element.textContent).includes(label) &&
          ![...element.children].some((child) =>
            clean(child.textContent).includes(label),
          ),
      );
      return at === -1 ? [] : [{ label, at }];
    });
    return elements.flatMap((list, at) => {
      if (!list.matches("ul, ol, [role='list']")) return [];
      const before = shownAt
        .filter((shown) => shown.at < at)
        .toSorted((a, b) => b.at - a.at);
      return [
        {
          label: before[0]?.label ?? null,
          items: [
            ...list.querySelectorAll(":scope > li, :scope > [role='listitem']"),
          ].map((item) => clean(item.textContent)),
        },
      ];
    });
  }, labels);

/** What a visitor sees of one block of the page (a role, a skill group). */
export interface Block {
  /** Its text, whitespace collapsed. */
  text: string;
  /** The items of each list inside it, each item's text collapsed. */
  lists: string[][];
  /** Each link inside it: its text and where the browser would go. */
  links: { text: string; href: string }[];
  /** Its place in reading order among the other blocks. */
  order: number;
}

/**
 * For each label, the block of `root` that holds it: the largest element
 * around the label's text that holds no other label. `null` for a label
 * the page does not show.
 */
export const blocksFor = (
  root: Locator,
  labels: readonly string[],
): Promise<(Block | null)[]> =>
  root.evaluate((rootElement, labels) => {
    const clean = (text: string | null): string =>
      (text ?? "").replace(/\s+/g, " ").trim();
    const holds = (element: Element, label: string): boolean =>
      clean(element.textContent).includes(label);
    const elements = [...rootElement.querySelectorAll("*")];
    return labels.map((label) => {
      const deepest = elements.find(
        (element) =>
          holds(element, label) &&
          ![...element.children].some((child) => holds(child, label)),
      );
      if (deepest === undefined) return null;
      const holdsAnother = (element: Element): boolean =>
        labels.some((other) => other !== label && holds(element, other));
      let block: Element = deepest;
      let parent = block.parentElement;
      while (
        parent !== null &&
        parent !== rootElement &&
        !holdsAnother(parent)
      ) {
        block = parent;
        parent = parent.parentElement;
      }
      return {
        text: clean(block.textContent),
        lists: [...block.querySelectorAll("ul, ol, [role='list']")].map(
          (list) =>
            [
              ...list.querySelectorAll(
                ":scope > li, :scope > [role='listitem']",
              ),
            ].map((item) => clean(item.textContent)),
        ),
        links: [...block.querySelectorAll("a")].map((link) => ({
          text: clean(link.textContent),
          href: link.href,
        })),
        order: elements.indexOf(deepest),
      };
    });
  }, labels);
