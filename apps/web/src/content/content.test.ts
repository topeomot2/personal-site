import { describe, it } from "vitest";

// Unit tests for specs/modules/content.md, one per example. The file
// tests (CONTENT-8, CONTENT-9) write their own folders under a temporary
// directory.

describe("parseEntry", () => {
  it.todo("CONTENT-1: turns a valid file into an entry");
  it.todo("CONTENT-2: gives optional fields their defaults");
  it.todo("CONTENT-3: rejects a file with no title, naming the file and title");
  it.todo("CONTENT-3: rejects a file with no date, naming the file and date");
  it.todo("CONTENT-3: rejects a file with no type, naming the file and type");
  it.todo(
    "CONTENT-3: rejects a file with no summary, naming the file and summary",
  );
  it.todo("CONTENT-3: rejects a file with no front matter, naming the file");
  it.todo("CONTENT-4: rejects an unknown type, naming type");
  it.todo("CONTENT-5: rejects a bad date, naming date");
  it.todo("CONTENT-6: rejects an unknown field, naming that field");
  it.todo("CONTENT-6: rejects drafts: true, naming drafts");
  it.todo("CONTENT-7: rejects the file name Hello World.md, naming the file");
  it.todo("CONTENT-7: rejects the file name hello--world.md, naming the file");
  it.todo("CONTENT-7: rejects the file name -hello.md, naming the file");
});

describe("loadEntries", () => {
  it.todo("CONTENT-8: rejects duplicate slugs, naming both paths");
  it.todo("CONTENT-9: reads only Markdown files");
});

describe("publishedEntries", () => {
  it.todo("CONTENT-10: keeps only the published entries of one type");
});
