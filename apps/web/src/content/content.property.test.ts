import { describe, it } from "vitest";
import { expect } from "vitest";
import fc from "fast-check";
import type { Entry, EntryType } from "@repo/contracts";
import { publishedEntries } from "./index.ts";

// Property tests for the invariants in specs/modules/content.md.
// Generators build entries from the spec's rules, not from the schema.

const DAY_MS = 24 * 60 * 60 * 1000;

/** A calendar date, YYYY-MM-DD, within a few weeks so dates often repeat. */
const dateArb = fc
  .integer({ min: 0, max: 20 })
  .map((day) =>
    new Date(Date.UTC(2026, 10, 25) + day * DAY_MS).toISOString().slice(0, 10),
  );

/** Lowercase letters only, so title order is the same in every collation. */
const titleArb = fc.stringMatching(/^[a-z]{1,6}$/);

const typeArb: fc.Arbitrary<EntryType> = fc.constantFrom("article", "project");

/** Lowercase letters and digits joined by single hyphens. */
const slugArb = fc
  .array(fc.stringMatching(/^[a-z0-9]{1,5}$/), { minLength: 1, maxLength: 3 })
  .map((parts) => parts.join("-"));

const entryArb: fc.Arbitrary<Entry> = fc.record({
  title: titleArb,
  date: dateArb,
  type: typeArb,
  summary: fc.constant("A summary."),
  tags: fc.array(fc.constantFrom("typescript", "testing", "tooling"), {
    maxLength: 2,
  }),
  draft: fc.boolean(),
  slug: slugArb,
  body: fc.constant("Some text.\n"),
});

/** Entries with unique slugs, as loadEntries guarantees. */
const entriesArb = fc.uniqueArray(entryArb, {
  selector: (generated) => generated.slug,
  maxLength: 12,
});

const wantedTypeArb = fc.option(typeArb, { nil: undefined });

describe("publishedEntries", () => {
  it("CONTENT-11: returns no drafts and every published entry of the type", () => {
    fc.assert(
      fc.property(entriesArb, wantedTypeArb, (entries, type) => {
        const expected = entries.filter(
          (candidate) =>
            !candidate.draft && (type === undefined || candidate.type === type),
        );

        const result = publishedEntries(entries, type);

        expect(result.some((returned) => returned.draft)).toBe(false);
        expect(
          [...result].sort((a, b) => a.slug.localeCompare(b.slug)),
        ).toEqual([...expected].sort((a, b) => a.slug.localeCompare(b.slug)));
      }),
    );
  });

  it("CONTENT-12: returns entries newest first, same dates in title order", () => {
    fc.assert(
      fc.property(entriesArb, wantedTypeArb, (entries, type) => {
        const result = publishedEntries(entries, type);

        result.slice(1).forEach((current, index) => {
          const before = result[index];
          expect(before).toBeDefined();
          if (before === undefined) return;
          expect(before.date >= current.date).toBe(true);
          if (before.date === current.date) {
            expect(before.title <= current.title).toBe(true);
          }
        });
      }),
    );
  });
});
