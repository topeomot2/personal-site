import { z } from "zod";

// The CV on the home page (specs/product/site.md, SITE-17 to SITE-21),
// read from content/cv.md by the content module (specs/modules/content.md,
// CONTENT-13 and CONTENT-14). Approved on spec issue #9.

/** A month, YYYY-MM. */
export const MonthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

export const CvRoleSchema = z.strictObject({
  title: z.string().trim().min(1).max(120),
  organisation: z.string().trim().min(1).max(120),
  location: z.string().trim().min(1).max(120),
  start: MonthSchema,
  /** Left out while the role is ongoing. */
  end: MonthSchema.optional(),
  about: z.string().trim().min(1).max(300).optional(),
  highlights: z.array(z.string().trim().min(1).max(300)).default([]),
  /** Shown as tags on the role. */
  skills: z.array(z.string().trim().min(1).max(60)).default([]),
  /** The organisation's website, linked from its name. */
  url: z.url().optional(),
});
export type CvRole = z.infer<typeof CvRoleSchema>;

export const CvLinkSchema = z.strictObject({
  label: z.string().trim().min(1).max(40),
  url: z.url(),
});

export const CvSkillGroupSchema = z.strictObject({
  group: z.string().trim().min(1).max(40),
  items: z.array(z.string().trim().min(1).max(60)).min(1),
});

/** The front matter of content/cv.md. */
export const CvFrontMatterSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  headline: z.string().trim().min(1).max(160),
  location: z.string().trim().min(1).max(120).optional(),
  summary: z.string().trim().min(1).max(1200),
  links: z.array(CvLinkSchema).default([]),
  roles: z.array(CvRoleSchema).min(1),
  education: z.array(z.string().trim().min(1).max(200)).default([]),
  skills: z.array(CvSkillGroupSchema).default([]),
});
export type CvFrontMatter = z.infer<typeof CvFrontMatterSchema>;
