import { describe, expect, it } from "vitest";
import {
  EntryFrontMatterSchema,
  EntrySchema,
  EntryTypeSchema,
  SlugSchema,
} from "./index.ts";

// Contract tests: the schemas in specs/modules/content.md, checked
// directly. They pass from the start; the module's own behaviour is in
// apps/web/src/content/.

const frontMatter = {
  title: "Hello world",
  date: "2026-12-01",
  type: "article",
  summary: "One or two sentences shown in lists and link previews.",
};

describe("EntryTypeSchema", () => {
  it.each(["article", "project"])("CONTENT-4: accepts the type %s", (type) => {
    expect(EntryTypeSchema.parse(type)).toBe(type);
  });

  it("CONTENT-4: rejects the type note", () => {
    expect(EntryTypeSchema.safeParse("note").success).toBe(false);
  });
});

describe("EntryFrontMatterSchema", () => {
  it("CONTENT-2: defaults tags to [] and draft to false", () => {
    const parsed = EntryFrontMatterSchema.parse(frontMatter);

    expect(parsed).toEqual({ ...frontMatter, tags: [], draft: false });
  });

  it.each(["title", "date", "type", "summary"])(
    "CONTENT-3: rejects front matter with no %s",
    (field) => {
      const input = Object.fromEntries(
        Object.entries(frontMatter).filter(([key]) => key !== field),
      );

      const result = EntryFrontMatterSchema.safeParse(input);

      expect(result.success).toBe(false);
      expect(result.error?.issues.map((issue) => issue.path[0])).toContain(
        field,
      );
    },
  );

  it.each(["2026-13-40", "2026-02-30", "1 December 2026", ""])(
    "CONTENT-5: rejects the date %j",
    (date) => {
      const result = EntryFrontMatterSchema.safeParse({ ...frontMatter, date });

      expect(result.success).toBe(false);
    },
  );

  it.each(["subtitle", "drafts"])(
    "CONTENT-6: rejects the unknown field %s",
    (field) => {
      const result = EntryFrontMatterSchema.safeParse({
        ...frontMatter,
        [field]: true,
      });

      expect(result.success).toBe(false);
    },
  );

  it.each([
    ["title", ""],
    ["title", "   "],
    ["title", "x".repeat(121)],
    ["summary", ""],
    ["summary", "x".repeat(301)],
    ["tags", [""]],
    ["tags", ["x".repeat(41)]],
    ["draft", "yes"],
  ])("CONTENT-3: rejects %s set to %j", (field, value) => {
    const result = EntryFrontMatterSchema.safeParse({
      ...frontMatter,
      [field]: value,
    });

    expect(result.success).toBe(false);
  });

  it("CONTENT-1: accepts the longest title, summary and tag", () => {
    const input = {
      ...frontMatter,
      title: "x".repeat(120),
      summary: "x".repeat(300),
      tags: ["x".repeat(40)],
      draft: true,
    };

    expect(EntryFrontMatterSchema.parse(input)).toEqual(input);
  });
});

describe("SlugSchema", () => {
  it.each(["hello-world", "tx-factory", "a", "2026-review"])(
    "CONTENT-7: accepts the slug %s",
    (slug) => {
      expect(SlugSchema.parse(slug)).toBe(slug);
    },
  );

  it.each([
    "Hello World",
    "hello--world",
    "-hello",
    "hello-",
    "hello_world",
    "",
  ])("CONTENT-7: rejects the slug %j", (slug) => {
    expect(SlugSchema.safeParse(slug).success).toBe(false);
  });
});

describe("EntrySchema", () => {
  it("CONTENT-1: holds the front matter, slug and body", () => {
    const entry = {
      ...frontMatter,
      tags: ["typescript", "testing"],
      draft: false,
      slug: "hello-world",
      body: "# Hi\n",
    };

    expect(EntrySchema.parse(entry)).toEqual(entry);
  });
});
