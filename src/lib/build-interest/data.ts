import "server-only";
import { db } from "@/lib/db";
import { buildInterestShown } from "./rules";
import { shownCountFor } from "./store";

// What a robot page reads for "I'd build this" (track A, B13): the count
// as it may be shown (three people or more), when the page is made. A
// plain query, no connection(): robot pages are ready copies.

export async function buildInterestCount(
  robotId: string,
): Promise<number | null> {
  return buildInterestShown() ? shownCountFor(db, robotId) : null;
}
