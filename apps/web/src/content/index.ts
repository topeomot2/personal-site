// Content (specs/modules/content.md): reads the entry Markdown files,
// checks their front matter and gives the pages a list of entries.
// A stub until implementation: every function throws NotImplemented.
import type { Entry, EntryType } from "@repo/contracts";

/** The error thrown for a bad file; its message names the file and the field. */
export class ContentError extends Error {
  override name = "ContentError";
}

/** Checks one file and returns the entry. Throws `ContentError` if it is bad. */
export const parseEntry: (fileName: string, source: string) => Entry = () => {
  throw new Error("NotImplemented");
};

/** Parses every `.md` file in `dir` and its subfolders, drafts included. */
export const loadEntries: (dir: string) => Promise<Entry[]> = () =>
  Promise.reject(new Error("NotImplemented"));

/** Drops drafts, keeps one type if given, and sorts newest first. */
export const publishedEntries: (
  entries: readonly Entry[],
  type?: EntryType,
) => Entry[] = () => {
  throw new Error("NotImplemented");
};
