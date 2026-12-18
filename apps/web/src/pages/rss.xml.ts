// The RSS 2.0 feed of published articles, newest first (SITE-14).
import type { APIRoute } from "astro";
import {
  dateOf,
  entryPath,
  fullAddress,
  published,
  siteFor,
} from "../site/entries.ts";
import { escapeXml } from "../site/xml.ts";

export const GET: APIRoute = async (context) => {
  const site = siteFor(context.site, context.url);
  const articles = await published("article");
  const items = articles.map(({ entry }) => {
    const link = fullAddress(site, entryPath(entry));
    return [
      "    <item>",
      `      <title>${escapeXml(entry.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <pubDate>${dateOf(entry.date).toUTCString()}</pubDate>`,
      `      <description>${escapeXml(entry.summary)}</description>`,
      "    </item>",
    ].join("\n");
  });
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    "  <channel>",
    "    <title>Articles</title>",
    `    <link>${escapeXml(fullAddress(site, "/articles/"))}</link>`,
    "    <description>New articles, newest first.</description>",
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
