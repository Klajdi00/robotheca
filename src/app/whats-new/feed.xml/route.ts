import { connection } from "next/server";
import { escapeXml } from "@/lib/badges/svg";
import { getRobotSummaries } from "@/lib/data/robots";
import { siteName, siteUrl } from "@/lib/site";
import { CATEGORY_NAMES } from "@/lib/software/names";
import { getPublishedSoftware } from "@/lib/software/public";
import { ADDITION_NAMES, additions } from "@/lib/whats-new";

// The RSS feed of "What's new" (the owner, 2026-11-06, item 4a): the 50
// newest additions, robots, software and AI models, with their real day
// of addition. Links only: nothing from the creators' repositories.

const ITEMS = 50;

export async function GET() {
  await connection();
  const [{ robots }, software] = await Promise.all([
    getRobotSummaries(),
    getPublishedSoftware(),
  ]);
  const items = additions(robots, software, (s) => CATEGORY_NAMES[s.category])
    .slice(0, ITEMS)
    .map((a) => {
      const url = `${siteUrl}${a.href}`;
      const title = `${a.name} (${ADDITION_NAMES[a.kind]}${a.detail ? `, ${a.detail}` : ""})`;
      return [
        "    <item>",
        `      <title>${escapeXml(title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${a.addedAt.toUTCString()}</pubDate>`,
        ...(a.summary
          ? [`      <description>${escapeXml(a.summary)}</description>`]
          : []),
        "    </item>",
      ].join("\n");
    });
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(`${siteName}: what's new`)}</title>`,
    `    <link>${siteUrl}/whats-new</link>`,
    `    <atom:link href="${siteUrl}/whats-new/feed.xml" rel="self" type="application/rss+xml"/>`,
    "    <description>Every robot, software project and AI model added to Robotheca, newest first.</description>",
    "    <language>en</language>",
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
