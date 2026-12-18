// The entries collection: every entry file in CONTENT_DIR, checked by the
// content module (specs/modules/content.md), with its body rendered to
// HTML by Astro's Markdown pipeline. A bad file fails the build.
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { defineCollection } from "astro:content";
import { loadCv, loadEntries } from "./content/index.ts";

/** CONTENT_DIR, or `content/` at the repo root. */
const contentDir = (): string => {
  const configured = process.env["CONTENT_DIR"];
  return configured === undefined || configured === ""
    ? fileURLToPath(new URL("../../../content/", import.meta.url))
    : resolve(configured);
};

const entries = defineCollection({
  loader: {
    name: "entries",
    load: async (context) => {
      const loaded = await loadEntries(contentDir());
      context.store.clear();
      for (const entry of loaded) {
        context.store.set({
          id: entry.slug,
          data: entry,
          rendered: await context.renderMarkdown(entry.body),
        });
      }
    },
  },
});

// The CV, cv.md at the top of CONTENT_DIR: one item, `cv`, or none when
// there is no cv.md. A bad cv.md fails the build.
const cv = defineCollection({
  loader: {
    name: "cv",
    load: async (context) => {
      const loaded = await loadCv(contentDir());
      context.store.clear();
      if (loaded !== undefined) {
        context.store.set({ id: "cv", data: loaded });
      }
    },
  },
});

export const collections = { entries, cv };
