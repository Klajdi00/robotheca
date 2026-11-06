import { connection } from "next/server";
import { getMentions } from "@/lib/data/mentions";
import { mentionedBy } from "@/lib/mentions";

// The names for the "Mentioned by" line at the bottom of every page (the
// owner, 2026-11-06, item 4b). Every page is a ready copy, or built with
// the site: the browser asks here, as for /api/me. Names only, kept 5
// minutes.

export interface MentionedBy {
  names: string[];
  more: boolean;
}

export async function GET() {
  await connection();
  const body: MentionedBy = mentionedBy(await getMentions());
  return Response.json(body, {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
