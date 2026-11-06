import "server-only";
import { db } from "@/lib/db";
import type { MentionShown } from "@/lib/mentions";

// The mentions, newest first (lib/mentions.ts holds the rules).

export async function getMentions(): Promise<MentionShown[]> {
  return db.mention.findMany({
    orderBy: [{ date: "desc" }, { name: "asc" }],
    select: {
      id: true,
      date: true,
      name: true,
      person: true,
      title: true,
      url: true,
      language: true,
      quote: true,
      quoteAllowedOn: true,
    },
  });
}
