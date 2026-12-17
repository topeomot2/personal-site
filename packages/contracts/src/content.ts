import { z } from "zod";

/** What an entry is: an article, or a project. */
export const EntryTypeSchema = z.enum(["article", "project"]);
export type EntryType = z.infer<typeof EntryTypeSchema>;

/** The front matter at the top of an entry's Markdown file. */
export const EntryFrontMatterSchema = z.strictObject({
  title: z.string().trim().min(1).max(120),
  /** A calendar date, YYYY-MM-DD. */
  date: z.iso.date(),
  type: EntryTypeSchema,
  /** Shown in lists, the RSS feed and link previews. */
  summary: z.string().trim().min(1).max(300),
  tags: z.array(z.string().trim().min(1).max(40)).default([]),
  draft: z.boolean().default(false),
});
export type EntryFrontMatter = z.infer<typeof EntryFrontMatterSchema>;

/** Lowercase letters and digits, joined by single hyphens. */
export const SlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

/** One entry: its front matter, its slug and its Markdown body. */
export const EntrySchema = EntryFrontMatterSchema.extend({
  slug: SlugSchema,
  body: z.string(),
});
export type Entry = z.infer<typeof EntrySchema>;
