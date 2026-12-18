// The sitemap: the home page, both lists and every published entry page
// (SITE-15).
import type { APIRoute } from "astro";
import { entryPath, fullAddress, published, siteFor } from "../site/entries.ts";
import { escapeXml } from "../site/xml.ts";

export const GET: APIRoute = async (context) => {
  const site = siteFor(context.site, context.url);
  const entries = await published();
  const paths = [
    "/",
    "/articles/",
    "/projects/",
    ...entries.map(({ entry }) => entryPath(entry)),
  ];
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map(
      (path) => `  <url><loc>${escapeXml(fullAddress(site, path))}</loc></url>`,
    ),
    "</urlset>",
    "",
  ].join("\n");
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
