---
id: SITE
status: approved
issue: 14 # SITE-1 to SITE-16 were approved on #1, SITE-17 to SITE-21 on #9; SITE-25 and SITE-26 are drafted on #21
contracts: [EntryFrontMatter, Entry, CvFrontMatter]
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

### ~~SITE-5: The home page shows the latest of each~~

Replaced by SITE-22 (spec issue #14).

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

## The CV on the home page

Temitope wants their CV on the front of the site, so a visitor sees their
experience straight away, next to their work. In order of importance the
home page shows the **CV**, then **Projects**, then **Articles**.

Temitope wants the CV alone in the main column of the home page. The
sidebar holds both lists: the latest projects, then the latest articles,
cut down to the two newest articles with a link to all of them (spec
issue #14). SITE-17 (reading order CV, Projects, Articles, stacked on a
narrow screen) and SITE-18 (the CV content) stay as they are. SITE-5,
SITE-20 and SITE-21 are replaced by SITE-22, SITE-24 and SITE-23, keeping
their IDs struck through so old references still make sense.

The CV is `content/cv.md`, read by the content module
(`specs/modules/content.md`, CONTENT-13 and CONTENT-14).

### SITE-17: The home page shows the CV, then Projects, then Articles

- **Given** published projects, published articles and a CV
- **When** a visitor opens `/`
- **Then** the page has three sections, each with its own heading, in this
  reading order: the CV, the latest projects, and the latest articles. On a
  narrow screen (375 px wide) they are stacked one above the other in that
  order

### SITE-18: The CV section shows the CV content

- **Given** a CV (`content/cv.md`) with a name, a headline, a summary,
  links, at least two roles (each with title, organisation, location,
  start and optional end month, and highlights), education and skill
  groups
- **When** a visitor opens `/`
- **Then** the CV section shows the name, headline, summary and links;
  the roles newest first, each with its title, organisation, location,
  dates written as "Jan 2025 – Present" or "Apr 2022 – Jan 2025", its
  highlights and its skills as a list of tags (a role with a `url` links
  its organisation name there); the education list; and each skill group
  with its items

### ~~SITE-19: The CV can be downloaded~~

Removed before approval: the owner wants no CV download (2026-12-18).

### ~~SITE-20: The home page still works with no CV~~

Replaced by SITE-24.

### ~~SITE-21: On wide screens, Projects is a sidebar beside the CV~~

Replaced by SITE-23.

### SITE-22: The home page shows the five newest projects and the two newest articles

- **Given** seven published projects and seven published articles
- **When** a visitor opens `/`
- **Then** they see the five newest projects and the two newest articles,
  newest first, each linked to its page, with a link to `/projects/`
  after the projects and an "All articles" link to `/articles/` after the
  articles

### SITE-23: On wide screens, the sidebar holds Projects then Articles beside the CV

- **Given** published projects, published articles and a CV
- **When** a visitor opens `/` in a window 1280 px wide
- **Then** the CV is alone in the main column; the latest projects and,
  below them, the latest articles are in a narrower column beside it,
  starting level with the top of the CV

### SITE-24: The home page still works with no CV

- **Given** no CV content
- **When** a visitor opens `/`
- **Then** the page shows the latest projects then the latest articles
  (as in SITE-22), with no empty CV section and no empty column

### Design and quality

The visual redesign of the home page uses the **Design System Builder
(UXKIN)** skill to set the site's design system (type, colour, spacing,
components for the two-column home page and its three sections), and the
**audit-suite** skill to audit the result (accessibility, performance,
SEO, best practice) before review. Layout reference: Temitope likes how
brittanychiang.com presents its experience. The CV section borrows its
layout patterns only: each role as a row with its date range in its own
narrow column beside the title, organisation, highlights and skill tags
(checked against the live site on 2026-12-18). Unlike that site, there is
no sticky intro column: the name, headline and links open the CV section,
and the side column holds Projects and then Articles instead (SITE-23).
The sidebar now styles two lists (spec issue #14). Colours, type, copy
and branding come from this site's own design system, not from that site.

These are design and review tools, not tests: the requirements above stay
the only things the E2E tests check. Pages still work with JavaScript
turned off (existing safeguard).

## Share icons

Temitope wants the share links on article and project pages shown as
icons instead of the words "LinkedIn", "X", "Bluesky" and so on, and an
icon that gives the visitor the page's address to share anywhere else
(spec issue #21). That last one is the "Copy link" button, kept and shown
as an icon.

SITE-10 (the links, their order and their addresses), SITE-11 ("Copy
link") and SITE-12 ("Share") stay as they are: only how they look changes.
Their accessible names stay the same, so their tests keep passing.

The icons come from `astro-icon` with the `@iconify-json/tabler` icon set:
`brand-linkedin`, `brand-x`, `brand-bluesky`, `brand-ycombinator` (Hacker
News), `brand-reddit`, `mail`, `link` (Copy link), `share-2` (Share) and
`check` (copied). They use the site's own colours, not each service's
brand colour.

### SITE-25: The share row shows icons, each with its name [draft]

- **Given** a published article and a published project
- **When** a visitor opens either page
- **Then** the "Share" area has one row with an icon for each of LinkedIn,
  X, Bluesky, Hacker News, Reddit, Email and "Copy link", in that order,
  followed by "Share" where the browser supports it (SITE-12). Each one:
  - shows an SVG icon and no visible text
  - has its name (such as "Hacker News") as its accessible name
  - shows that name as a tooltip when the pointer is over it or it has
    keyboard focus

### SITE-26: The copy icon shows whether the copy worked [draft]

- **Given** an entry page
- **When** a visitor presses the "Copy link" icon
- **Then** its icon changes to a tick and its name to "Link copied" for
  about 2 seconds, and then both change back. If the browser refuses the
  copy, its name changes to "Copy failed", and a text field with the
  page's full address appears, already selected, so the visitor can copy
  it by hand

## Out of scope

- A separate `/cv/` page and a header link to it (owner decision, 2026-12-18).
- A CV download (SITE-19, removed).
- Changes to the article and project pages for the CV.
- Changing the `/articles/` and `/projects/` pages (spec issue #14).
- The number of projects on the home page (stays five).
- Special links between articles and projects: links are ordinary
  Markdown links in the body.
- Comments, newsletter, search, analytics, tag pages, pagination.
- Images beyond what Markdown already allows.
- Hosting and deployment (a later spec).
- Adding or removing a share service, or changing a share address (spec
  issue #21).
- Icons anywhere but the share row, such as the header or the CV's links
  (spec issue #21).
- The visual design: it follows the frontend-design skill (and, for the
  home page, the design system above) and is checked in review, not by
  these tests.

## Safeguards

- The share links load no third-party script, pixel or font: a test can
  check one page, but not that every later change keeps it so; review
  checks it.
- Pages work with JavaScript turned off, except "Copy link" and "Share":
  the site is meant to be plain HTML, which review checks across all pages.
- The share icons are part of the page's own HTML: no icon font, no script
  and no request to another site. A test can check one page, but not that
  later changes keep it so; review checks it.
- The share icons are easy to see in light and dark mode, have a visible
  focus outline, and are at least 24 by 24 px to press. Review checks the
  look.
- The six share links still work with JavaScript turned off.

## Open questions

- None.
