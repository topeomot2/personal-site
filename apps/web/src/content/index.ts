// Content (specs/modules/content.md): reads the entry Markdown files,
// checks their front matter and gives the pages a list of entries. It also
// reads the CV (cv.md).
import { readdir, readFile } from "node:fs/promises";
import { basename, join, relative } from "node:path";
import { parseDocument } from "yaml";
import {
  CvFrontMatterSchema,
  EntryFrontMatterSchema,
  SlugSchema,
  type CvFrontMatter,
  type CvRole,
  type Entry,
  type EntryType,
} from "@repo/contracts";

/** The error thrown for a bad file; its message names the file and the field. */
export class ContentError extends Error {
  override name = "ContentError";
}

/** The CV's file name, at the top of the content folder. */
const CV_FILE = "cv.md";

/** Front matter between `---` lines at the very top, then the body. */
const FRONT_MATTER = /^---\r?\n(?:([\s\S]*?)\r?\n)?---(?:\r?\n|$)/;

/** Reads the YAML front matter. The core schema keeps dates as strings. */
const readFrontMatter = (fileName: string, yaml: string): unknown => {
  const document = parseDocument(yaml, { schema: "core" });
  const [error] = document.errors;
  if (error !== undefined) {
    throw new ContentError(
      `${fileName}: front matter is not valid YAML: ${error.message}`,
    );
  }
  return document.toJS();
};

/** Checks one file and returns the entry. Throws `ContentError` if it is bad. */
export const parseEntry = (fileName: string, source: string): Entry => {
  const slug = basename(fileName).replace(/\.md$/, "");
  if (!SlugSchema.safeParse(slug).success) {
    throw new ContentError(
      `${fileName}: the file name must be lowercase letters and digits joined by single hyphens`,
    );
  }
  const match = FRONT_MATTER.exec(source);
  if (match === null) {
    throw new ContentError(`${fileName}: no front matter`);
  }
  const fields = readFrontMatter(fileName, match[1] ?? "");
  const checked = EntryFrontMatterSchema.safeParse(fields ?? {});
  if (!checked.success) {
    const problems = checked.error.issues.map((issue) =>
      issue.path.length === 0
        ? issue.message
        : `${issue.path.join(".")}: ${issue.message}`,
    );
    throw new ContentError(`${fileName}: ${problems.join("; ")}`);
  }
  return { ...checked.data, slug, body: source.slice(match[0].length) };
};

/** Parses every `.md` file in `dir` and its subfolders, drafts included. */
export const loadEntries = async (dir: string): Promise<Entry[]> => {
  const files = await readdir(dir, { recursive: true, withFileTypes: true });
  const paths = files
    .filter((file) => file.isFile() && file.name.endsWith(".md"))
    .map((file) => join(file.parentPath, file.name))
    .toSorted();
  const seen = new Map<string, string>();
  const entries: Entry[] = [];
  for (const path of paths) {
    const name = relative(dir, path);
    // cv.md at the top of the folder is the CV, not an entry.
    if (name === CV_FILE) continue;
    const entry = parseEntry(name, await readFile(path, "utf8"));
    const first = seen.get(entry.slug);
    if (first !== undefined) {
      throw new ContentError(
        `${first} and ${name} have the same slug: ${entry.slug}`,
      );
    }
    seen.set(entry.slug, name);
    entries.push(entry);
  }
  return entries;
};

/** Newest first; entries with the same date in title order. */
const newestFirst = (a: Entry, b: Entry): number => {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  if (a.title === b.title) return 0;
  return a.title < b.title ? -1 : 1;
};

/** Drops drafts, keeps one type if given, and sorts newest first. */
export const publishedEntries = (
  entries: readonly Entry[],
  type?: EntryType,
): Entry[] =>
  entries
    .filter(
      (entry) => !entry.draft && (type === undefined || entry.type === type),
    )
    .toSorted(newestFirst);

/** Newest first: the later start, then the later end (ongoing is latest). */
const newestRoleFirst = (a: CvRole, b: CvRole): number => {
  if (a.start !== b.start) return a.start < b.start ? 1 : -1;
  if (a.end === b.end) return 0;
  if (a.end === undefined) return -1;
  if (b.end === undefined) return 1;
  return a.end < b.end ? 1 : -1;
};

/**
 * Checks the CV file (`cv.md`) and returns the CV, its roles newest first.
 * Throws `ContentError` naming the file and the field if it is bad
 * (CONTENT-13, CONTENT-14).
 */
export const parseCv = (fileName: string, source: string): CvFrontMatter => {
  const match = FRONT_MATTER.exec(source);
  if (match === null) {
    throw new ContentError(`${fileName}: no front matter`);
  }
  const fields = readFrontMatter(fileName, match[1] ?? "");
  const checked = CvFrontMatterSchema.safeParse(fields ?? {});
  if (!checked.success) {
    const problems = checked.error.issues.map((issue) =>
      issue.path.length === 0
        ? issue.message
        : `${issue.path.join(".")}: ${issue.message}`,
    );
    throw new ContentError(`${fileName}: ${problems.join("; ")}`);
  }
  const backwards = checked.data.roles.flatMap((role, index) =>
    role.end !== undefined && role.end < role.start
      ? [
          `roles.${String(index)}.end: ${role.end} is before start ${role.start}`,
        ]
      : [],
  );
  if (backwards.length > 0) {
    throw new ContentError(`${fileName}: ${backwards.join("; ")}`);
  }
  return {
    ...checked.data,
    roles: checked.data.roles.toSorted(newestRoleFirst),
  };
};

/**
 * Reads `cv.md` at the top of `dir`: the CV, or `undefined` when there is
 * no `cv.md` (CONTENT-13).
 */
export const loadCv = async (
  dir: string,
): Promise<CvFrontMatter | undefined> => {
  let source: string;
  try {
    source = await readFile(join(dir, CV_FILE), "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
  return parseCv(CV_FILE, source);
};
