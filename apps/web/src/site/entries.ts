// What the pages need from the entries collection (src/content.config.ts).
import { getCollection, type CollectionEntry } from "astro:content";
import { EntrySchema, type Entry, type EntryType } from "@repo/contracts";
import { publishedEntries } from "../content/index.ts";

/** A published entry, and the collection item its body renders from. */
export interface Published {
  entry: Entry;
  item: CollectionEntry<"entries">;
}

/** The published entries, of one type if given, newest first. */
export const published = async (type?: EntryType): Promise<Published[]> => {
  const items = await getCollection("entries");
  const bySlug = new Map(items.map((item) => [item.id, item]));
  const entries = items.map((item) => EntrySchema.parse(item.data));
  return publishedEntries(entries, type).flatMap((entry) => {
    const item = bySlug.get(entry.slug);
    return item === undefined ? [] : [{ entry, item }];
  });
};

/** The path of an entry's own page. */
export const entryPath = (entry: Entry): string =>
  `/${entry.type === "article" ? "articles" : "projects"}/${entry.slug}/`;

/** The site's public address (SITE_URL). Required for a build. */
export const siteURL = (site: URL | undefined): URL => {
  if (site === undefined) {
    throw new Error("SITE_URL is required: the site's public address");
  }
  return site;
};

/** The full address of a path on the site. */
export const fullAddress = (site: URL | undefined, path: string): string =>
  new URL(path, siteURL(site)).href;

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** A YYYY-MM-DD date at midnight UTC. */
export const dateOf = (date: string): Date => new Date(`${date}T00:00:00Z`);

/** A YYYY-MM-DD date written out, such as "1 December 2026". */
export const shownDate = (date: string): string =>
  dateFormat.format(dateOf(date));
