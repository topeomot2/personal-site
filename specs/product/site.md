---
id: SITE
status: approved
issue: 1
contracts: [EntryFrontMatter, Entry]
---

# Personal site: articles and projects

## Why

Temitope needs a personal brand site that shows their projects and
articles. They write each one as a Markdown file in the repo; once it is
pushed, it appears on the site. Articles and projects are the same kind of
thing, an **entry**, with a `type` of `article` or `project`.

The site is static: every page is HTML built from the Markdown at build
time. The content folder and the site's public address come from
configuration (`specs/modules/content.md`), so the E2E tests build the site
from their own fixture entries.

## Requirements

### SITE-1: An article has its own page

- **Given** a published article `hello-world.md` with title "Hello world",
  date 2026-12-01 and a Markdown body with a heading and a paragraph
- **When** a visitor opens `/articles/hello-world/`
- **Then** they see the title, the date written as "1 December 2026", and
  the body rendered as HTML (the heading as a heading, the paragraph as a
  paragraph)

### SITE-2: A project has its own page

- **Given** a published project `tx-factory.md`
- **When** a visitor opens `/projects/tx-factory/`
- **Then** they see its title, date and rendered body, as in SITE-1

### SITE-3: The articles page lists published articles, newest first

- **Given** three published articles with different dates and one
  published project
- **When** a visitor opens `/articles/`
- **Then** they see the three articles, newest first, each with its title,
  date and summary, and each title links to that article's page; the
  project is not listed

### SITE-4: The projects page lists published projects, newest first

- **Given** three published projects with different dates and one
  published article
- **When** a visitor opens `/projects/`
- **Then** they see the three projects, newest first, each with its title,
  date and summary, linked to its page; the article is not listed

### SITE-5: The home page shows the latest of each

- **Given** seven published articles and seven published projects
- **When** a visitor opens `/`
- **Then** they see the five newest articles and the five newest projects,
  each linked to its page, and links to `/articles/` and `/projects/`

### SITE-6: Every page links to the main sections

- **Given** any page of the site
- **When** a visitor looks at the header
- **Then** it has links to Home (`/`), Articles (`/articles/`) and Projects
  (`/projects/`)

### SITE-7: Drafts never appear

- **Given** an article and a project marked `draft: true`
- **When** a visitor opens their pages, `/`, `/articles/`, `/projects/`,
  `/rss.xml` and `/sitemap.xml`
- **Then** each entry page answers 404, and neither entry appears on any
  of the others

### SITE-8: Tags are shown on an entry page

- **Given** a published article with tags `typescript` and `testing`
- **When** a visitor opens its page
- **Then** they see both tags; an entry with no tags shows no tag list

### SITE-9: Code blocks are highlighted

- **Given** a published article whose body has a fenced code block marked
  `ts`
- **When** a visitor opens its page
- **Then** the code is shown in a `pre` block with its text and line
  breaks unchanged, and its tokens are coloured (keywords and strings in
  different colours)

### SITE-10: Every entry page has share links

- **Given** a published article and a published project, the site address
  `https://example.com`
- **When** a visitor opens either page
- **Then** it has share links, in this order, for LinkedIn, X, Bluesky,
  Hacker News, Reddit and Email. Each link opens in a new tab, except
  Email, and points to that service's share address with the page's full
  address and title, URL-encoded:
  - LinkedIn: `https://www.linkedin.com/sharing/share-offsite/?url=<url>`
  - X: `https://x.com/intent/post?url=<url>&text=<title>`
  - Bluesky: `https://bsky.app/intent/compose?text=<title>%20<url>`
  - Hacker News: `https://news.ycombinator.com/submitlink?u=<url>&t=<title>`
  - Reddit: `https://www.reddit.com/submit?url=<url>&title=<title>`
  - Email: `mailto:?subject=<title>&body=<url>`

### SITE-11: "Copy link" copies the page's address

- **Given** an entry page
- **When** a visitor presses "Copy link"
- **Then** the clipboard holds the page's full address and the button says
  "Link copied" for a moment

### SITE-12: "Share" uses the device's share menu where there is one

- **Given** a browser that supports the Web Share API (`navigator.share`)
- **When** a visitor presses "Share" on an entry page
- **Then** the device's share menu opens with the page's title and full
  address; in a browser without it, the "Share" button is not shown

### SITE-13: Entry pages describe themselves to link previews

- **Given** a published entry
- **When** its page is fetched
- **Then** its `head` has a `title` with the entry's title, a
  `meta name="description"` with its summary, a canonical link to its full
  address, and Open Graph `og:title`, `og:description`, `og:url` and
  `og:type` (`article` for both types)

### SITE-14: An RSS feed lists published articles

- **Given** three published articles and one published project
- **When** a reader fetches `/rss.xml`
- **Then** it is a valid RSS 2.0 feed with one item per article, newest
  first, each with title, full link, publication date and the summary as
  description; the project is not in it

### SITE-15: A sitemap lists every published page

- **Given** published articles and projects
- **When** a crawler fetches `/sitemap.xml`
- **Then** it lists the full address of `/`, `/articles/`, `/projects/`
  and every published entry page, and nothing else

### SITE-16: An unknown address shows a "not found" page

- **Given** no entry `nope`
- **When** a visitor opens `/articles/nope/`
- **Then** the response is 404 and the page says the page was not found
  and links to `/`

## Out of scope

- A CV page (a later spec).
- Special links between articles and projects: links are ordinary
  Markdown links in the body.
- Comments, newsletter, search, analytics, tag pages, pagination.
- Images beyond what Markdown already allows.
- Hosting and deployment (a later spec).
- The visual design: it follows the frontend-design skill and is checked
  in review, not by these tests.

## Safeguards

- The share links load no third-party script, pixel or font: a test can
  check one page, but not that every later change keeps it so; review
  checks it.
- Pages work with JavaScript turned off, except "Copy link" and "Share":
  the site is meant to be plain HTML, which review checks across all pages.

## Open questions

- None.
