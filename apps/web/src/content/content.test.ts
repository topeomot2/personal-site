import { describe, it } from "vitest";
import { afterEach, expect } from "vitest";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EntrySchema, type Entry } from "@repo/contracts";
import {
  ContentError,
  loadEntries,
  parseEntry,
  publishedEntries,
} from "./index.ts";
import { CvFrontMatterSchema, type CvFrontMatter } from "@repo/contracts";
import { loadCv, parseCv } from "./index.ts";

// Unit tests for specs/modules/content.md, one per example. The file
// tests (CONTENT-8, CONTENT-9) write their own folders under a temporary
// directory.

/** Front matter lines from the spec's example, keyed by field. */
const exampleFields: Record<string, string> = {
  title: "title: Hello world",
  date: "date: 2026-12-01",
  type: "type: article",
  summary: "summary: One or two sentences shown in lists and link previews.",
  tags: "tags: [typescript, testing]",
  draft: "draft: false",
};

/** A Markdown file: front matter made of `lines`, then `body`. */
const fileWith = (lines: readonly string[], body = "# Hi\n"): string =>
  `---\n${lines.join("\n")}\n---\n${body}`;

/** The spec's example file, with some fields left out or replaced. */
const exampleFile = (
  replace: Record<string, string | undefined> = {},
): string => {
  const lines = Object.entries({ ...exampleFields, ...replace })
    .filter((field): field is [string, string] => field[1] !== undefined)
    .map(([, line]) => line);
  return fileWith(lines);
};

/** Fails the test unless `thrown` is a ContentError. */
const asContentError = (thrown: unknown): ContentError => {
  if (thrown instanceof ContentError) return thrown;
  return expect.unreachable(`expected a ContentError, got ${String(thrown)}`);
};

/** Calls `parse` and returns the ContentError it throws. */
const contentErrorFrom = (parse: () => unknown): ContentError => {
  let thrown: unknown;
  try {
    parse();
  } catch (error) {
    thrown = error;
  }
  return asContentError(thrown);
};

/** Same as contentErrorFrom, for an async call. */
const contentErrorFromAsync = async (
  load: () => Promise<unknown>,
): Promise<ContentError> => {
  let thrown: unknown;
  try {
    await load();
  } catch (error) {
    thrown = error;
  }
  return asContentError(thrown);
};

/** An entry for publishedEntries, with the given fields. */
const entry = (fields: Partial<Entry> & Pick<Entry, "slug">): Entry =>
  EntrySchema.parse({
    title: fields.slug,
    date: "2026-12-01",
    type: "article",
    summary: "A summary.",
    tags: [],
    draft: false,
    body: "",
    ...fields,
  });

const tempDirs: string[] = [];

/** A new empty folder under the system's temporary directory. */
const tempDir = async (): Promise<string> => {
  const dir = await mkdtemp(join(tmpdir(), "content-test-"));
  tempDirs.push(dir);
  return dir;
};

afterEach(async () => {
  await Promise.all(
    tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })),
  );
});

describe("parseEntry", () => {
  it("CONTENT-1: turns a valid file into an entry", () => {
    const source = exampleFile();

    const result = parseEntry("hello-world.md", source);

    expect(EntrySchema.parse(result)).toEqual({
      slug: "hello-world",
      title: "Hello world",
      date: "2026-12-01",
      type: "article",
      summary: "One or two sentences shown in lists and link previews.",
      tags: ["typescript", "testing"],
      draft: false,
      body: "# Hi\n",
    });
  });

  it("CONTENT-2: gives optional fields their defaults", () => {
    const source = exampleFile({ tags: undefined, draft: undefined });

    const result = parseEntry("hello-world.md", source);

    expect(result.tags).toEqual([]);
    expect(result.draft).toBe(false);
  });

  it("CONTENT-3: rejects a file with no title, naming the file and title", () => {
    const source = exampleFile({ title: undefined });

    const error = contentErrorFrom(() => parseEntry("hello-world.md", source));

    expect(error.message).toContain("hello-world.md");
    expect(error.message).toContain("title");
  });

  it("CONTENT-3: rejects a file with no date, naming the file and date", () => {
    const source = exampleFile({ date: undefined });

    const error = contentErrorFrom(() => parseEntry("hello-world.md", source));

    expect(error.message).toContain("hello-world.md");
    expect(error.message).toContain("date");
  });

  it("CONTENT-3: rejects a file with no type, naming the file and type", () => {
    const source = exampleFile({ type: undefined });

    const error = contentErrorFrom(() => parseEntry("hello-world.md", source));

    expect(error.message).toContain("hello-world.md");
    expect(error.message).toContain("type");
  });

  it("CONTENT-3: rejects a file with no summary, naming the file and summary", () => {
    const source = exampleFile({ summary: undefined });

    const error = contentErrorFrom(() => parseEntry("hello-world.md", source));

    expect(error.message).toContain("hello-world.md");
    expect(error.message).toContain("summary");
  });

  it("CONTENT-3: rejects a file with no front matter, naming the file", () => {
    const source = "# Hi\n\nJust a body.\n";

    const error = contentErrorFrom(() => parseEntry("bare.md", source));

    expect(error.message).toContain("bare.md");
  });

  it("CONTENT-4: rejects an unknown type, naming type", () => {
    const source = exampleFile({ type: "type: note" });

    const error = contentErrorFrom(() => parseEntry("hello-world.md", source));

    expect(error.message).toContain("hello-world.md");
    expect(error.message).toContain("type");
  });

  it("CONTENT-5: rejects a bad date, naming date", () => {
    const source = exampleFile({ date: "date: 2026-13-40" });

    const error = contentErrorFrom(() => parseEntry("hello-world.md", source));

    expect(error.message).toContain("hello-world.md");
    expect(error.message).toContain("date");
  });

  it("CONTENT-6: rejects an unknown field, naming that field", () => {
    const source = exampleFile({ subtitle: "subtitle: x" });

    const error = contentErrorFrom(() => parseEntry("hello-world.md", source));

    expect(error.message).toContain("subtitle");
  });

  it("CONTENT-6: rejects drafts: true, naming drafts", () => {
    const source = exampleFile({ draft: undefined, drafts: "drafts: true" });

    const error = contentErrorFrom(() => parseEntry("hello-world.md", source));

    expect(error.message).toContain("drafts");
  });

  it("CONTENT-7: rejects the file name Hello World.md, naming the file", () => {
    const source = exampleFile();

    const error = contentErrorFrom(() => parseEntry("Hello World.md", source));

    expect(error.message).toContain("Hello World.md");
  });

  it("CONTENT-7: rejects the file name hello--world.md, naming the file", () => {
    const source = exampleFile();

    const error = contentErrorFrom(() => parseEntry("hello--world.md", source));

    expect(error.message).toContain("hello--world.md");
  });

  it("CONTENT-7: rejects the file name -hello.md, naming the file", () => {
    const source = exampleFile();

    const error = contentErrorFrom(() => parseEntry("-hello.md", source));

    expect(error.message).toContain("-hello.md");
  });
});

describe("loadEntries", () => {
  it("CONTENT-8: rejects duplicate slugs, naming both paths", async () => {
    const dir = await tempDir();
    await mkdir(join(dir, "a"));
    await mkdir(join(dir, "b"));
    await writeFile(join(dir, "a", "hello.md"), exampleFile());
    await writeFile(join(dir, "b", "hello.md"), exampleFile());

    const error = await contentErrorFromAsync(() => loadEntries(dir));

    expect(error.message).toContain(join("a", "hello.md"));
    expect(error.message).toContain(join("b", "hello.md"));
  });

  it("CONTENT-9: reads only Markdown files", async () => {
    const dir = await tempDir();
    await writeFile(join(dir, "hello.md"), exampleFile());
    await writeFile(join(dir, "notes.txt"), "Not an entry, no front matter.\n");

    const result = await loadEntries(dir);

    expect(result.map((loaded) => loaded.slug)).toEqual(["hello"]);
  });
});

describe("publishedEntries", () => {
  it("CONTENT-10: keeps only the published entries of one type", () => {
    const published = entry({ slug: "published-article", type: "article" });
    const draft = entry({
      slug: "draft-article",
      type: "article",
      draft: true,
    });
    const project = entry({ slug: "a-project", type: "project" });

    const result = publishedEntries([published, draft, project], "article");

    expect(result).toEqual([published]);
  });
});

// The CV (CONTENT-13, CONTENT-14): parseCv checks one file; loadCv reads
// cv.md at the top of a temporary folder, as the CONTENT-8 and CONTENT-9
// tests do.

/** The front matter of a full cv.md, as an author writes it. */
const cvLines = (roles: readonly string[]): string[] => [
  "name: Ada Example",
  "headline: Backend and full-stack engineer",
  "location: London, United Kingdom",
  "summary: Builds backends and the sites in front of them.",
  "links:",
  "  - label: GitHub",
  "    url: https://github.com/ada-example",
  "roles:",
  ...roles,
  "education:",
  "  - BSc Computer Science, Example University",
  "skills:",
  "  - group: Languages",
  "    items: [TypeScript, Go]",
];

/** The newest of the three roles, still ongoing (from Jan 2025). */
const ongoingRoleLines = [
  "  - title: Staff Engineer",
  "    organisation: Example Ltd",
  "    location: Remote",
  "    start: 2025-01",
  "    highlights:",
  "      - Led the move to typed contracts.",
  "    skills: [TypeScript, Postgres]",
  "    url: https://example.com",
];

/** A role from Apr 2022 to Jan 2025. */
const middleRoleLines = [
  "  - title: Senior Engineer",
  "    organisation: Sample Co",
  "    location: Lagos, Nigeria",
  "    start: 2022-04",
  "    end: 2025-01",
];

/** A role from Jun 2019 to Mar 2022. */
const oldestRoleLines = [
  "  - title: Software Engineer",
  "    organisation: First Job Inc",
  "    location: Lagos, Nigeria",
  "    start: 2019-06",
  "    end: 2022-03",
  "    about: Wrote the first version of the billing service.",
];

/** The CV that cvLines and the three roles describe, roles newest first. */
const expectedCv: CvFrontMatter = {
  name: "Ada Example",
  headline: "Backend and full-stack engineer",
  location: "London, United Kingdom",
  summary: "Builds backends and the sites in front of them.",
  links: [{ label: "GitHub", url: "https://github.com/ada-example" }],
  roles: [
    {
      title: "Staff Engineer",
      organisation: "Example Ltd",
      location: "Remote",
      start: "2025-01",
      highlights: ["Led the move to typed contracts."],
      skills: ["TypeScript", "Postgres"],
      url: "https://example.com",
    },
    {
      title: "Senior Engineer",
      organisation: "Sample Co",
      location: "Lagos, Nigeria",
      start: "2022-04",
      end: "2025-01",
      highlights: [],
      skills: [],
    },
    {
      title: "Software Engineer",
      organisation: "First Job Inc",
      location: "Lagos, Nigeria",
      start: "2019-06",
      end: "2022-03",
      about: "Wrote the first version of the billing service.",
      highlights: [],
      skills: [],
    },
  ],
  education: ["BSc Computer Science, Example University"],
  skills: [{ group: "Languages", items: ["TypeScript", "Go"] }],
};

/** A full cv.md with no body, its roles already newest first. */
const cvFile = (): string =>
  fileWith(
    cvLines([...ongoingRoleLines, ...middleRoleLines, ...oldestRoleLines]),
    "",
  );

/** A cv.md like cvFile with the name left out. */
const cvFileWithNoName = (): string =>
  fileWith(
    cvLines(ongoingRoleLines).filter((line) => !line.startsWith("name:")),
    "",
  );

describe("parseCv", () => {
  it("CONTENT-13: returns a CV whose front matter matches CvFrontMatter, with its fields", () => {
    const source = cvFile();

    const result = parseCv("cv.md", source);

    expect(CvFrontMatterSchema.parse(result)).toEqual(expectedCv);
  });

  it("CONTENT-13: returns the roles sorted newest first", () => {
    const source = fileWith(
      cvLines([...oldestRoleLines, ...ongoingRoleLines, ...middleRoleLines]),
      "",
    );

    const result = parseCv("cv.md", source);

    expect(result.roles.map((role) => role.title)).toEqual([
      "Staff Engineer",
      "Senior Engineer",
      "Software Engineer",
    ]);
  });

  it("CONTENT-14: rejects a CV with no name, naming cv.md and name", () => {
    const source = cvFileWithNoName();

    const error = contentErrorFrom(() => parseCv("cv.md", source));

    expect(error.message).toContain("cv.md");
    expect(error.message).toContain("name");
  });

  it("CONTENT-14: rejects a role whose end is before its start, naming cv.md and end", () => {
    const source = fileWith(
      cvLines([
        "  - title: Backwards Engineer",
        "    organisation: Sample Co",
        "    location: Remote",
        "    start: 2025-01",
        "    end: 2024-12",
      ]),
      "",
    );

    const error = contentErrorFrom(() => parseCv("cv.md", source));

    expect(error.message).toContain("cv.md");
    expect(error.message).toContain("end");
  });

  it("CONTENT-14: accepts a role whose end is the same month as its start", () => {
    const source = fileWith(
      cvLines([
        "  - title: Short Contract",
        "    organisation: Sample Co",
        "    location: Remote",
        "    start: 2024-06",
        "    end: 2024-06",
      ]),
      "",
    );

    const result = parseCv("cv.md", source);

    expect(result.roles).toEqual([
      {
        title: "Short Contract",
        organisation: "Sample Co",
        location: "Remote",
        start: "2024-06",
        end: "2024-06",
        highlights: [],
        skills: [],
      },
    ]);
  });

  it("CONTENT-14: rejects a cv.md with no front matter, naming cv.md", () => {
    const source = "# Ada Example\n\nJust a body.\n";

    const error = contentErrorFrom(() => parseCv("cv.md", source));

    expect(error.message).toContain("cv.md");
  });
});

describe("loadCv", () => {
  it("CONTENT-13: reads cv.md at the top of the folder, roles newest first", async () => {
    const dir = await tempDir();
    await writeFile(
      join(dir, "cv.md"),
      fileWith(
        cvLines([...oldestRoleLines, ...ongoingRoleLines, ...middleRoleLines]),
        "",
      ),
    );
    await writeFile(join(dir, "hello.md"), exampleFile());

    const result = await loadCv(dir);

    expect(result).toEqual(expectedCv);
  });

  it("CONTENT-13: returns nothing, with no error, when there is no cv.md", async () => {
    const dir = await tempDir();
    await writeFile(join(dir, "hello.md"), exampleFile());

    const result = await loadCv(dir);

    expect(result).toBeUndefined();
  });

  it("CONTENT-14: throws ContentError naming cv.md and name for a cv.md with no name", async () => {
    const dir = await tempDir();
    await writeFile(join(dir, "cv.md"), cvFileWithNoName());

    const error = await contentErrorFromAsync(() => loadCv(dir));

    expect(error.message).toContain("cv.md");
    expect(error.message).toContain("name");
  });

  it("CONTENT-14: throws ContentError naming cv.md and end for a role that ends before it starts", async () => {
    const dir = await tempDir();
    await writeFile(
      join(dir, "cv.md"),
      fileWith(
        cvLines([
          "  - title: Backwards Engineer",
          "    organisation: Sample Co",
          "    location: Remote",
          "    start: 2025-01",
          "    end: 2024-12",
        ]),
        "",
      ),
    );

    const error = await contentErrorFromAsync(() => loadCv(dir));

    expect(error.message).toContain("cv.md");
    expect(error.message).toContain("end");
  });
});

describe("loadEntries and the CV", () => {
  it("CONTENT-14: cv.md is not an entry: loadEntries skips it and reads the others", async () => {
    const dir = await tempDir();
    await writeFile(join(dir, "cv.md"), cvFile());
    await writeFile(join(dir, "hello.md"), exampleFile());

    const result = await loadEntries(dir).then(
      (entries) => ({ slugs: entries.map((loaded) => loaded.slug) }),
      (error: unknown) => ({ error: String(error) }),
    );

    expect(result).toEqual({ slugs: ["hello"] });
  });
});
