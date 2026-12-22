# Share links as icons plan

**Issue:** #21 **Goal:** Show the share row on article and project pages as named icons, and make the "Copy link" icon show whether the copy worked.
**Architecture:** The share area moves out of `EntryPage.astro` into one Astro component, `ShareRow.astro`, which renders the six SITE-10 links, "Copy link" and "Share" as icon controls. It renders inline SVGs at build time with `astro-icon` (Tabler set) and uses CSS-only tooltips, so the links need no script. The existing page script moves with it and also swaps the copy icon and its tooltip.
**Specs:** `specs/product/site.md` (new section "Share icons": SITE-25, SITE-26 `[draft]`; three safeguards; two out-of-scope lines)

## Global constraints

- SITE-10, SITE-11 and SITE-12 do not change, and neither do their E2E tests in `tests/e2e/src/site.spec.ts`. They must stay green, with the same accessible names: "LinkedIn", "X", "Bluesky", "Hacker News", "Reddit", "Email", "Copy link", "Link copied", "Share".
- Icons come from `astro-icon@1.2.0` and `@iconify-json/tabler@1.2.53`, both `dependencies` of `apps/web`. Use 1.2.53 because pnpm's `minimumReleaseAge` refuses 1.2.54 until 2026-12-23. A trial build on Astro 7.5.2 rendered inline `<svg data-icon="tabler:…">` correctly.
- Icon per control: LinkedIn `tabler:brand-linkedin`, X `tabler:brand-x`, Bluesky `tabler:brand-bluesky`, Hacker News `tabler:brand-ycombinator`, Reddit `tabler:brand-reddit`, Email `tabler:mail`, Copy link `tabler:link`, Share `tabler:share-2`, copied `tabler:check`.
- Icons use the site's own colours (`currentColor` / the site's CSS variables), not brand colours.
- No icon font, no client-side icon script, no request to another host.
- Pages still work with JavaScript turned off, except "Copy link" and "Share" (existing safeguard).
- The fixtures are built with SITE_URL `https://example.com`. Test entries: `HELLO_WORLD` (`/articles/hello-world/`) and `TX_FACTORY` (`/projects/tx-factory/`) in `site.spec.ts`.

## Requirements

### SITE-25: The share row shows icons, each with its name (product)

On `/articles/hello-world/` and on `/projects/tx-factory/`, the area named "Share" (the `aside` landmark, `aria-label="Share"`) holds these controls in DOM order and left to right: links LinkedIn, X, Bluesky, Hacker News, Reddit, Email, then the button "Copy link", then the button "Share" when the browser has the Web Share API. Each control:

- has exactly its name as its accessible name (role `link` for the six, `button` for the other two);
- shows one visible `svg` whose `data-icon` is that control's Tabler icon (Global constraints), and no visible text: while its tooltip is hidden, the control's rendered text (`innerText`, trimmed) is empty;
- shows its name as a tooltip (an element inside the control whose text is exactly the name) while the pointer is over it, or while it has keyboard focus reached with the Tab key, and hides it again when neither holds.

All controls sit on one row (same top edge, ±1 px) at 1280 px and at 375 px window width, and at 375 px every control's box lies wholly inside the viewport and the page does not scroll sideways (`scrollWidth` ≤ `clientWidth` of the document element). With JavaScript turned off, the six links still have their names, their visible icons and their hover tooltips. Loading the page makes no request to any host but the site's own.

Kills: the names kept as visible words beside the icons; names given only by `title` (native tooltip: no tooltip element, none on focus); tooltip shown on hover but not on keyboard focus; tooltip always shown, or hidden with `opacity: 0` (Playwright counts that as visible); `aria-label` set on the `li` instead of the link; a wrong icon on a control (`mail` on Reddit); "Copy link" and "Share" left on a second line under the links; `flex-direction: row-reverse` or CSS `order` making visual order differ from DOM order; the row wrapping at 375 px; icons drawn by a client script or the `iconify-icon` web component (missing with JS off, request to `api.iconify.design`); only the article page converted, not the project page, or the project page's icons or tooltips left as text; a visible caption that differs from the name ("Post on X" beside the X icon, name and tooltip still "X"); a non-wrapping row that pushes Share past the right edge of a 375 px screen.

### SITE-26: The copy icon shows whether the copy worked (product)

On `/articles/hello-world/` unless the row says the project page `/projects/tx-factory/`, with Playwright's clock installed before the page loads. "Mock clipboard" means `Clipboard.prototype.writeText` is replaced by an init script with one the test drives: each call records its text, and the test makes that call resolve, reject with `NotAllowedError`, or stay pending until the test settles it.

| Case                                                                                                         | Observation                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clipboard allowed, press "Copy link"                                                                         | button named "Link copied"; its one visible `svg` is `tabler:check`; hovered, its tooltip reads "Link copied"; no address text field is visible                                                                                                                                                                                                                            |
| …then 1.5 s later                                                                                            | still "Link copied" with `tabler:check`                                                                                                                                                                                                                                                                                                                                    |
| …then 2.5 s after the press                                                                                  | named "Copy link" again; visible `svg` is `tabler:link`; hovered tooltip reads "Copy link"                                                                                                                                                                                                                                                                                 |
| Press, 1.5 s later press again                                                                               | 3 s after the first press (1.5 s after the second) still "Link copied"; 4 s after the first press, "Copy link"                                                                                                                                                                                                                                                             |
| `navigator.clipboard.writeText` returns a rejected promise (`NotAllowedError`), press the icon               | button named "Copy failed", hovered tooltip reads "Copy failed", visible `svg` is still `tabler:link`. A text field is visible whose value is exactly `https://example.com/articles/hello-world/`, is the focused element, and has its whole value selected (selection start 0, end = value length). 2.5 s later the name is still "Copy failed" and the field still shows |
| `navigator.clipboard` is `undefined` (writing throws at once), press the icon                                | the same observations as the row above                                                                                                                                                                                                                                                                                                                                     |
| Project page, clipboard allowed, press "Copy link"                                                           | named "Link copied" with `tabler:check`; the clipboard holds exactly `https://example.com/projects/tx-factory/`                                                                                                                                                                                                                                                            |
| Project page, `writeText` rejects, press the icon                                                            | named "Copy failed"; the visible field's value is exactly `https://example.com/projects/tx-factory/`, it is focused and wholly selected                                                                                                                                                                                                                                    |
| Mock clipboard: first press resolves ("Link copied"); 1 s later a second press rejects                       | named "Copy failed", `tabler:link` visible, field visible, focused and selected; at 2.5 s and at 4 s after the first press all of that still holds (the first press's reset does not fire over it)                                                                                                                                                                         |
| Mock clipboard: first press rejects ("Copy failed", field shown); then a second press resolves               | named "Link copied", `tabler:check` visible, no address field visible; 2.5 s after the second press, "Copy link" with `tabler:link` and still no field                                                                                                                                                                                                                     |
| Mock clipboard: first press left pending; second press rejects ("Copy failed"); then the first call resolves | still "Copy failed", `tabler:link` visible, field visible; 2.5 s later the same                                                                                                                                                                                                                                                                                            |
| Mock clipboard: first press left pending; second press resolves ("Link copied"); then the first call rejects | still "Link copied" with `tabler:check`, no field visible; 2.5 s after the second press, "Copy link"                                                                                                                                                                                                                                                                       |

Kills: only the `aria-label` changes and the icon stays a link; the icon changes but the name does not; the tooltip text stays "Copy link" while the name says "Link copied" or "Copy failed"; the reset restores the name but leaves the tick; a wrong delay (200 ms, 5 s, or no reset at all); the first press's reset left running, so a second press is cut short; only the rejected-promise failure handled and not the missing clipboard, or the other way round; the field shown but not focused or not selected; the field holding the path, not the full address; the field shown after a successful copy too; a failure that reverts to "Copy link" after 2 s through the success timer; a failure that leaves an earlier success's reset running, so the button reverts to "Copy link" while the field still shows; a successful retry that leaves the field from an earlier refusal on screen; every clipboard completion updating the button, so an older pending write's result overwrites the latest press's; the project page's button copying or showing the article's address (or a hard-coded one).

## Safeguards

- Icons are part of the page's own HTML: no icon font, no script, no request to another site. SITE-25 checks one page; review checks that later changes keep it so.
- Icons are easy to see in light and dark mode, have a visible focus outline, and each control's target is at least 24 × 24 px. Review checks the look.
- The six links still work with JavaScript turned off. SITE-25 checks their names, icons and tooltips with JS off. That their addresses still work with JS off follows from their being plain `a href` (SITE-10), which review checks.

## Contracts

None. No shape crosses a package seam. `ShareRow`'s props are local to `apps/web`:

```ts
interface Props {
  /** The page's full address, as SITE-10 puts in each share address. */
  url: string;
  /** The entry's title, as SITE-10 puts in each share address. */
  title: string;
}
```

## File map

| File                                      | Change | Responsibility                                                                                                                                                            |
| ----------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `specs/product/site.md`                   | modify | SITE-25, SITE-26 `[draft]`, safeguards, out of scope (planner, done)                                                                                                      |
| `apps/web/src/components/ShareRow.astro`  | create | The whole share area: the SITE-10 share addresses, icons, tooltips, the copy fallback field, its styles and its script ("Copy link", "Share"). Stub landed by the planner |
| `apps/web/src/components/EntryPage.astro` | modify | Renders `<ShareRow url={url} title={entry.title} />` in place of the `aside`; its share-link list, script and `.share` styles move to `ShareRow`                          |
| `apps/web/astro.config.ts`                | modify | Adds the `astro-icon` integration (`integrations: [icon()]`)                                                                                                              |
| `apps/web/package.json`, `pnpm-lock.yaml` | modify | `astro-icon@1.2.0`, `@iconify-json/tabler@1.2.53` as dependencies                                                                                                         |
| `tests/e2e/src/site.spec.ts`              | modify | SITE-25 and SITE-26 tests, next to the SITE-10..12 tests and their helpers (`HELLO_WORLD`, `TX_FACTORY`, `fullAddress`)                                                   |

## Tasks

### Task 1: The icon row (tracer bullet: SITE-25 on the article page)

- **Files:** modify `apps/web/package.json`, `pnpm-lock.yaml`, `apps/web/astro.config.ts`, `apps/web/src/components/EntryPage.astro`; fill in `apps/web/src/components/ShareRow.astro`; test in `tests/e2e/src/site.spec.ts`.
- **Requirements:** SITE-25. SITE-10, SITE-11 and SITE-12 must stay green.
- **Interfaces:** Consumes `fullAddress`, `entryPath`, `siteFor` from `apps/web/src/site/entries.ts` (unchanged; `EntryPage` still computes `url`). Produces `ShareRow.astro` with `Props { url: string; title: string }`. It renders one `aside aria-label="Share"` holding one list of eight controls (the Share button `hidden` until the script finds `navigator.share`), each with `aria-label` = its name, an `<Icon name="tabler:…" aria-hidden="true" />`, and a tooltip `span` (`aria-hidden="true"`) whose text is the name. The "Copy link" button holds both the `tabler:link` and `tabler:check` icons, with only one visible. The copy fallback `label` + `input` (value `url`, readonly) sits after the row, `hidden`.
- **Proves (SITE-25):**
  - On the article and on the project page, without Web Share: the links and visible buttons in the "Share" landmark, in DOM order, have exactly the names [LinkedIn, X, Bluesky, Hacker News, Reddit, Email, Copy link].
  - With `navigator.share` mocked as in the SITE-12 test, at 1280 px and at 375 px: the names are the same eight with Share last; the left edges strictly increase in that order; every top edge is equal within 1 px; at 375 px every control's bounding box has left ≥ 0 and right ≤ 375, and the document element's `scrollWidth` ≤ its `clientWidth`.
  - On the article and on the project page, with `navigator.share` mocked, for each of the eight controls, with the pointer away (mouse at 0,0) and nothing focused: exactly one visible `svg`, whose `data-icon` is the expected icon; the control's trimmed `innerText` is empty (no caption of any wording, no tooltip). After hovering it, exactly one visible element inside it with exactly its name. After moving the pointer away, none again. After reaching it with the Tab key (mouse away), one visible element with its name.
  - In a context with `javaScriptEnabled: false`, on the article page: the six links have their names, each shows its visible `svg` with the expected `data-icon`, and hovering one (Hacker News) shows its tooltip.
  - While the article page loads and settles (`networkidle`), every request's origin is the site's own origin (the Playwright `baseURL`).
- **Kills:** as listed under SITE-25.
- **Approach:** Tooltip is pure CSS: hidden with `display: none` (not opacity), shown on `:hover` and `:focus-visible` of the control. The tooltip is a real element with text, not `::after { content: attr(…) }`, so the text can be found and the script can change it. `astro-icon` dedupes sprite symbols per page, so each icon name appears once.

### Task 2: Copy feedback (SITE-26)

- **Files:** modify `apps/web/src/components/ShareRow.astro` (its script and styles); test in `tests/e2e/src/site.spec.ts`.
- **Requirements:** SITE-26. SITE-11 stays green.
- **Interfaces:** Consumes Task 1's markup in `ShareRow.astro`: the copy button with `data-copy-link={url}`, its two icons and its tooltip `span`, and the fallback `label[data-copy-fallback]`. Produces no new export. The script keeps one state setter for the copy button that sets its `aria-label`, its tooltip text and which icon is visible together.
- **Proves (SITE-26):** the table under SITE-26, each row its own test, on the page the row names (the article unless it says the project). The clock is installed (`page.clock.install()`) before `goto`, and time is moved with `page.clock.runFor`. Clipboard permissions are granted for the success rows. Failure rows: an init script makes `Clipboard.prototype.writeText` return `Promise.reject(new DOMException("denied", "NotAllowedError"))`, and in the other row defines `Navigator.prototype.clipboard` as a getter returning `undefined`. "Focused" means `document.activeElement` is the field; "selected" means its `selectionStart` is 0 and `selectionEnd` equals the value's length.
- **Kills:** as listed under SITE-26.
- **Approach:** Keep the existing `COPIED_FOR_MS = 2000` and the one-reset-per-button timer. Each press takes a new sequence number and only the latest press's outcome touches the button; both outcomes clear any pending reset; success hides the field and starts the reset; failure shows and selects the field and starts none. The mock clipboard rows need a test-side controllable `writeText`, not the browser's permission switch.

## Review Focus

1. **Keyboard-only visitor tabs through the row:** each icon shows its name as a tooltip and a visible focus outline. Covered by SITE-25 (Tab tooltip); the outline by safeguard.
2. **Browser with no clipboard API (plain http, old browsers) presses "Copy link":** "Copy failed" and the selected address field, not a silent no-op. Covered by SITE-26 (missing-clipboard row).
3. **Visitor presses "Copy link" twice quickly:** the tick stays a full 2 s after the last press. Covered by SITE-26.
4. **Phone at 375 px with Web Share (the eight-icon case):** the row does not wrap. Covered by SITE-25.
5. **JavaScript turned off:** the six links still show icons, names and tooltips. Covered by SITE-25 (JS-off line); that the addresses work is safeguarded.

## Rulings

- Ruling (how): the share area moves into a new `ShareRow.astro`; `EntryPage` passes `url` and `title` — its links, buttons, script and styles change together and nothing else uses them — wrong: one more file to read, no behaviour cost.
- Ruling (how): the SITE-25/26 tests go in `tests/e2e/src/site.spec.ts`, beside the SITE-10..12 helpers — it reuses `HELLO_WORLD`, `TX_FACTORY`, `fullAddress` and the Web Share mock — wrong: a longer file.
- Ruling (how): the tests identify an icon by `astro-icon`'s `data-icon="tabler:<name>"` attribute — the issue names both `astro-icon` and the Tabler icon for each control, so this is the observable choice — wrong: a later icon library change rewrites these assertions.
- Ruling (how): the accessible name comes from `aria-label` on each control, and the tooltip is a separate `aria-hidden` element with the same text, shown with `display: none` / `:hover` / `:focus-visible` — the accessible name must not depend on the tooltip being shown, and `opacity: 0` would read as visible — wrong: a screen reader could read the name twice if `aria-hidden` is dropped; review checks.
- Ruling (what): "keyboard focus" means focus that matches `:focus-visible` (reached with Tab), not focus from a mouse click — the issue says keyboard focus — wrong: a clicked icon shows no tooltip until hovered, which it already is.
- Ruling (what): the tooltip follows the name, so it reads "Link copied" or "Copy failed" while the name does — the issue says each control "shows that name" as its tooltip — wrong: a tooltip that changes text under the pointer.
- Ruling (what): "one row" holds at 375 px and at 1280 px, with all eight controls — the issue says one row without a width — wrong: the implementer must size icons small enough (≥ 24 px, safeguard) to fit eight across a phone.
- Ruling (what): after a refused copy the icon stays the link icon, and "Copy failed" with its field stays until the page reloads (no 2 s reset) — the issue gives the tick and the reset only to a successful copy, and today's code keeps the failure shown — wrong: the visitor sees "Copy failed" longer than they might like.
- Ruling (what): "about 2 seconds" is tested as still shown at 1.5 s and gone at 2.5 s, counted from the latest press — the window allows "about" and the existing 2000 ms — wrong: a 2.4 s delay would pass.
- Ruling (what): the fallback field keeps today's label "Copy this address:" and sits below the row, not in it — the issue only says a field appears — wrong: layout only.
- Ruling (what): with JavaScript off, "Copy link" is still rendered and does nothing, as today — the existing safeguard exempts it, and hiding it is new behaviour the issue does not ask for — wrong: a dead button with JS off, as today.
- Ruling (what): a successful copy hides the address field an earlier refusal showed — the issue offers the field only so the visitor can copy by hand when the copy was refused; after a success it is stale — wrong: a visitor who wanted the field after a success must refuse again (answers critic finding 2).
- Ruling (what): only the latest press's result shows; an older clipboard write that settles later changes nothing, and any result cancels an earlier success's reset — the icon must show whether _the_ copy (the one just asked for) worked — wrong: none visible to a visitor (answers critic findings 1 and 3).
- Ruling (how): `@iconify-json/tabler` pinned to 1.2.53 — 1.2.54 was published inside pnpm's `minimumReleaseAge` window on 2026-12-22 — wrong: no cost, any 1.2.x has these icons.

## Critic

1. Success timer erasing later failure feedback — **fixed**: new SITE-26 row (success, then a refused press 1 s later; still "Copy failed" with field at 2.5 s and 4 s), Kills line, Approach clears the reset on every outcome.
2. Field left visible after a successful retry — **fixed**: new SITE-26 row (refuse, then succeed: field gone), ruling that success hides the field.
3. Older pending write overwriting the newer result — **fixed**: two new SITE-26 rows (pending first press settles after the second, both orders), ruling and Approach (latest press only).
4. Copy on the project page untested — **fixed**: two SITE-26 rows on `/projects/tx-factory/` (clipboard holds, and field shows and selects, the project's full address).
5. Per-control icon and tooltip checks only on one page — **fixed**: Task 1 runs them on both pages with Web Share mocked, so all eight controls.
6. Idle check misses captions worded differently from the name — **fixed**: idle state asserts the control's trimmed `innerText` is empty; Kills names "Post on X".
7. Share pushed off-screen at 375 px — **fixed**: every box within 0..375 px and no horizontal scroll; Kills line added.
