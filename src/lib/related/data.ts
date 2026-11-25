import "server-only";
import { db } from "@/lib/db";
import { relatedFor } from "./load";
import { type PartLine, type Related, relatedShown } from "./pick";

// What a robot page reads for "Related robots" (track A, B13). Plain
// queries, no connection(): robot pages are ready copies. Nothing is read
// while the list is switched off.

export async function relatedRobotsFor(robot: {
  id: string;
  slug: string;
  category: string;
  software: unknown;
  bomItems: PartLine[];
}): Promise<Related[]> {
  return relatedShown() ? relatedFor(db, robot) : [];
}
