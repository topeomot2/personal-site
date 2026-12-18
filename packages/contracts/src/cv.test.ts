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
