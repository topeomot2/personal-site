---
id: CONTENT
status: approved
issue: 9 # CONTENT-1 to CONTENT-12 were approved on #1
contracts: [EntryFrontMatter, Entry, CvFrontMatter]
---

# Content

Where it lives: `apps/web/src/content/`

## Purpose

Reads the entry Markdown files, checks their front matter and gives the
pages a list of entries. It also reads the CV (`cv.md`). It does not render
Markdown to HTML; the pages do.

## Interface

An entry is one Markdown file in the content folder. Its file name, less
`.md`, is its **slug**. The file starts with front matter that matches
`EntryFrontMatter`:

```yaml
---
title: Hello world
date: 2026-12-01
type: article # article | project
summary: One or two sentences shown in lists and link previews.
tags: [typescript, testing] # optional
draft: false # optional, false if left out
---
```

| Export             | Kind     | Summary                                                                                            |
| ------------------ | -------- | -------------------------------------------------------------------------------------------------- |
| `parseEntry`       | function | `(fileName, source) => Entry`: checks one file and returns the entry                               |
| `loadEntries`      | function | `(dir) => Promise<Entry[]>`: parses every `.md` file in `dir`, drafts included                     |
| `publishedEntries` | function | `(entries, type?) => Entry[]`: drops drafts, keeps one type if given, sorts newest first           |
| `parseCv`          | function | `(fileName, source) => CvFrontMatter`: checks the CV file and returns the CV, roles newest first   |
| `loadCv`           | function | `(dir) => Promise<CvFrontMatter \| undefined>`: reads `cv.md` at the top of `dir`, if there is one |
| `ContentError`     | class    | the error thrown for a bad file; its message names the file and the field                          |

| Situation                                                  | Result                                |
| ---------------------------------------------------------- | ------------------------------------- |
| front matter missing, or a field missing or invalid        | `ContentError` naming file + field    |
| a field not in `EntryFrontMatter`                          | `ContentError` naming that field      |
| file name not lowercase letters, digits and single hyphens | `ContentError` naming the file        |
| two files with the same slug                               | `ContentError` naming both            |
| a file not ending in `.md`                                 | ignored                               |
| `cv.md` at the top of the folder                           | not an entry: `loadEntries` skips it  |
| `cv.md` invalid (see CONTENT-14)                           | `ContentError` naming `cv.md` + field |

A `ContentError` fails the site build, so a bad file never ships.

The CV is `cv.md` at the top of the content folder. Its front matter
matches `CvFrontMatter`; its body, if any, is not used. A role's `start`
and `end` are months (`YYYY-MM`), and `end` is left out while the role is
ongoing.

Configuration:

- `CONTENT_DIR`: the folder of entry files and `cv.md`. Default
  `content/` at the repo root. The E2E tests point it at their fixtures.
- `SITE_URL`: the site's public address, used for full links (share
  links, canonical links, RSS, sitemap). Required for a build.

## Examples

### CONTENT-1: A valid file becomes an entry

- **Input:** `hello-world.md` with the front matter above and body
  `"# Hi\n"`
- **Expected:** an `Entry` with slug `hello-world`, those fields, date
  2026-12-01, tags `["typescript", "testing"]`, `draft: false` and body
  `"# Hi\n"`

### CONTENT-2: Optional fields take their defaults

- **Input:** a file with only `title`, `date`, `type` and `summary`
- **Expected:** `tags: []` and `draft: false`

### CONTENT-3: A missing required field is rejected

- **Input:** `no-title.md` with no `title`
- **Expected:** `ContentError` whose message contains `no-title.md` and
  `title`; the same for each of `date`, `type` and `summary`

### CONTENT-4: An unknown type is rejected

- **Input:** front matter with `type: note`
- **Expected:** `ContentError` naming `type`

### CONTENT-5: A bad date is rejected

- **Input:** `date: 2026-13-40`
- **Expected:** `ContentError` naming `date`

### CONTENT-6: An unknown field is rejected

- **Input:** front matter with `subtitle: x`
- **Expected:** `ContentError` naming `subtitle`, so a typo such as
  `drafts: true` is caught instead of publishing a draft

### CONTENT-7: A bad file name is rejected

- **Input:** `Hello World.md`, `hello--world.md`, `-hello.md`
- **Expected:** `ContentError` naming the file, for each

### CONTENT-8: Duplicate slugs are rejected

- **Input:** `loadEntries` on a folder with `a/hello.md` and `b/hello.md`
- **Expected:** `ContentError` naming both paths

### CONTENT-9: Only Markdown files are read

- **Input:** `loadEntries` on a folder with `hello.md` and `notes.txt`
- **Expected:** one entry, `hello`

### CONTENT-10: Published entries of one type

- **Input:** `publishedEntries` with two articles (one a draft) and one
  project, type `article`
- **Expected:** only the published article

### CONTENT-13: A valid CV file is read

- **Given** `cv.md` in the content folder whose front matter matches
  `CvFrontMatter`
- **When** the content module loads the CV
- **Then** it returns the CV with its roles sorted newest first; with no
  `cv.md`, it returns nothing (no error)

### CONTENT-14: A bad CV file fails the build

- **Given** `cv.md` with no `name`, or a role whose `end` is before its
  `start`
- **When** the content module loads the CV
- **Then** it throws `ContentError` naming `cv.md` and the field

`cv.md` is not an entry: it gets no page of its own and is not in the
lists, RSS feed or sitemap.

The proposed CV content, merged from the backend and full-stack CVs, is
in the project files as `cv/cv.md`. Phone number and email are left off
the public site; LinkedIn and GitHub are linked. "Selected work" is left
out because the Projects sidebar sits right beside the CV.

## Invariants

### CONTENT-11: Published entries hold no drafts

For every list of entries and any type, `publishedEntries` returns no
entry with `draft: true`, and returns every entry with `draft: false` (of
that type, if given).

### CONTENT-12: Published entries are newest first

For every list of entries, each entry `publishedEntries` returns has a
date no later than the one before it; entries with the same date are in
title order.

## Safeguards

- None.

## Open questions

- None.
