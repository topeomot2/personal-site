import { describe, expect, it } from "vitest";
import { CvFrontMatterSchema, CvRoleSchema, MonthSchema } from "./index.ts";

// Contract tests: the CV schemas from spec issue #9, checked directly.
// They pass from the start; reading cv.md is the content module's job
// (apps/web/src/content/, CONTENT-13 and CONTENT-14).

const role = {
  title: "Senior Software Engineer",
  organisation: "Example Ltd",
  location: "Remote",
  start: "2025-01",
};

const cv = {
  name: "Ada Example",
  headline: "Senior Software Engineer",
  summary: "Builds backends and the sites in front of them.",
  roles: [role],
};

describe("MonthSchema", () => {
  it.each(["2025-01", "2022-04", "1999-12"])(
    "CONTENT-13: accepts the month %s",
    (month) => {
      expect(MonthSchema.parse(month)).toBe(month);
    },
  );

  it.each(["2025-13", "2025-00", "2025-1", "2025-01-01", "Jan 2025", ""])(
    "CONTENT-13: rejects the month %j",
    (month) => {
      expect(MonthSchema.safeParse(month).success).toBe(false);
    },
  );
});

describe("CvRoleSchema", () => {
  it("CONTENT-13: defaults highlights and skills to []", () => {
    expect(CvRoleSchema.parse(role)).toEqual({
      ...role,
      highlights: [],
      skills: [],
    });
  });

  it("CONTENT-13: rejects a field it does not know", () => {
    expect(CvRoleSchema.safeParse({ ...role, company: "x" }).success).toBe(
      false,
    );
  });

  it("CONTENT-13: rejects a url that is not a URL", () => {
    expect(CvRoleSchema.safeParse({ ...role, url: "example" }).success).toBe(
      false,
    );
  });
});

describe("CvFrontMatterSchema", () => {
  it("CONTENT-13: defaults links, education and skills to []", () => {
    const parsed = CvFrontMatterSchema.parse(cv);

    expect(parsed).toEqual({
      ...cv,
      roles: [{ ...role, highlights: [], skills: [] }],
      links: [],
      education: [],
      skills: [],
    });
  });

  it("CONTENT-14: rejects a CV with no name", () => {
    const noName = Object.fromEntries(
      Object.entries(cv).filter(([key]) => key !== "name"),
    );

    const result = CvFrontMatterSchema.safeParse(noName);

    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path[0])).toContain(
      "name",
    );
  });

  it("CONTENT-13: rejects a CV with no roles", () => {
    expect(CvFrontMatterSchema.safeParse({ ...cv, roles: [] }).success).toBe(
      false,
    );
  });

  it("CONTENT-13: rejects a skill group with no items", () => {
    const result = CvFrontMatterSchema.safeParse({
      ...cv,
      skills: [{ group: "Languages", items: [] }],
    });

    expect(result.success).toBe(false);
  });
});

describe("MonthSchema anchors", () => {
  it.each(["x2025-01", "12025-01"])(
    "CONTENT-13: rejects the month %j with text before it",
    (month) => {
      expect(MonthSchema.safeParse(month).success).toBe(false);
    },
  );
});

/** A CV with one text field set, found by its path in the object. */
type Place = (value: unknown) => unknown;

const link = { label: "GitHub", url: "https://github.com/ada-example" };
const group = { group: "Languages", items: ["TypeScript"] };

/** Every trimmed, length-limited text field of a CV, with its maximum. */
const textFields: readonly [string, number, Place][] = [
  ["name", 120, (v) => ({ ...cv, name: v })],
  ["headline", 160, (v) => ({ ...cv, headline: v })],
  ["location", 120, (v) => ({ ...cv, location: v })],
  ["summary", 1200, (v) => ({ ...cv, summary: v })],
  ["education item", 200, (v) => ({ ...cv, education: [v] })],
  ["role title", 120, (v) => ({ ...cv, roles: [{ ...role, title: v }] })],
  [
    "role organisation",
    120,
    (v) => ({ ...cv, roles: [{ ...role, organisation: v }] }),
  ],
  ["role location", 120, (v) => ({ ...cv, roles: [{ ...role, location: v }] })],
  ["role about", 300, (v) => ({ ...cv, roles: [{ ...role, about: v }] })],
  [
    "role highlight",
    300,
    (v) => ({ ...cv, roles: [{ ...role, highlights: [v] }] }),
  ],
  ["role skill", 60, (v) => ({ ...cv, roles: [{ ...role, skills: [v] }] })],
  ["link label", 40, (v) => ({ ...cv, links: [{ ...link, label: v }] })],
  [
    "skill group name",
    40,
    (v) => ({ ...cv, skills: [{ ...group, group: v }] }),
  ],
  [
    "skill group item",
    60,
    (v) => ({ ...cv, skills: [{ ...group, items: [v] }] }),
  ],
];

describe("CvFrontMatterSchema text fields", () => {
  it.each(textFields)("CONTENT-13: trims the %s", (_field, _max, place) => {
    const parsed = CvFrontMatterSchema.parse(place("  Kept  "));

    expect(parsed).toEqual(CvFrontMatterSchema.parse(place("Kept")));
  });

  it.each(textFields)(
    "CONTENT-13: rejects a blank %s",
    (_field, _max, place) => {
      expect(CvFrontMatterSchema.safeParse(place("   ")).success).toBe(false);
    },
  );

  it.each(textFields)(
    "CONTENT-13: accepts a %s of %i characters, and rejects one more",
    (_field, max, place) => {
      expect(
        CvFrontMatterSchema.safeParse(place("a".repeat(max))).success,
      ).toBe(true);
      expect(
        CvFrontMatterSchema.safeParse(place("a".repeat(max + 1))).success,
      ).toBe(false);
    },
  );
});

describe("CvFrontMatterSchema links and skill groups", () => {
  it("CONTENT-13: keeps a link's label and url", () => {
    expect(CvFrontMatterSchema.parse({ ...cv, links: [link] }).links).toEqual([
      link,
    ]);
  });

  it.each([
    ["no label", { url: link.url }],
    ["no url", { label: link.label }],
    ["a url that is not a URL", { ...link, url: "github" }],
    ["a field it does not know", { ...link, icon: "gh" }],
  ])("CONTENT-13: rejects a link with %s", (_why, bad) => {
    expect(CvFrontMatterSchema.safeParse({ ...cv, links: [bad] }).success).toBe(
      false,
    );
  });

  it("CONTENT-13: keeps a skill group's name and items", () => {
    expect(
      CvFrontMatterSchema.parse({ ...cv, skills: [group] }).skills,
    ).toEqual([group]);
  });

  it.each([
    ["no name", { items: group.items }],
    ["a field it does not know", { ...group, level: "expert" }],
  ])("CONTENT-13: rejects a skill group with %s", (_why, bad) => {
    expect(
      CvFrontMatterSchema.safeParse({ ...cv, skills: [bad] }).success,
    ).toBe(false);
  });
});
