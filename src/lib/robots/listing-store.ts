import { giveRbtNumber } from "@/lib/robots/rbt-store";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import {
  checkListing,
  type KnownRobots,
  type ListingCheck,
  type ListingEntry,
  listingRecord,
  listingSlug,
  readListing,
} from "@/lib/robots/listing";

// Listings in the database (docs/HOSTED_ELSEWHERE.md): drafts made from a
// listing file, published one by one after the owner's check by eye. Only
// what a person typed is written; nothing is fetched.

/**
 * The robots a listing is compared with. A local test's robot (localOnly,
 * never shown in production) takes its slug, but is not a duplicate.
 */
export async function knownRobots(db: PrismaClient): Promise<KnownRobots> {
  const rows = await db.robot.findMany({
    select: { slug: true, sourceRepo: true, localOnly: true },
  });
  return {
    urls: new Set(
      rows.filter((r) => !r.localOnly).map((r) => r.sourceRepo.toLowerCase()),
    ),
    slugs: new Set(rows.map((r) => r.slug)),
  };
}

/**
 * Check every entry against the robots already on Robotheca. A draft of
 * the same page is not a duplicate: it is the entry itself, updated.
 */
export async function checkListings(
  db: PrismaClient,
  entries: ListingEntry[],
): Promise<ListingCheck[]> {
  const known = await knownRobots(db);
  const drafts = await db.robot.findMany({
    where: { status: "DRAFT", sourcePlatform: { not: "GITHUB" } },
    select: { sourceRepo: true },
  });
  for (const d of drafts) known.urls.delete(d.sourceRepo.toLowerCase());
  const seen = new Set<string>();
  return entries.map((entry) => {
    const check = checkListing(entry, known);
    const url = entry.url.toLowerCase();
    if (seen.has(url)) check.problems.push("twice in this file");
    seen.add(url);
    return check;
  });
}

export type DraftOutcome =
  | { id: string; slug: string; outcome: "created" | "updated" }
  | { id: string; outcome: "published_already" | "not_ready" };

/** A draft for each entry that passed every check; the others are left out. */
export async function saveDrafts(
  db: PrismaClient,
  checks: ListingCheck[],
): Promise<DraftOutcome[]> {
  const out: DraftOutcome[] = [];
  const taken = (await knownRobots(db)).slugs;
  for (const { entry, problems, license } of checks) {
    if (problems.length > 0 || !license.spdx) {
      out.push({ id: entry.id, outcome: "not_ready" });
      continue;
    }
    const existing = await db.robot.findFirst({
      where: { sourceRepo: entry.url },
      select: { id: true, slug: true, status: true },
    });
    if (existing?.status === "PUBLISHED") {
      out.push({ id: entry.id, outcome: "published_already" });
      continue;
    }
    if (existing) taken.delete(existing.slug);
    const slug = listingSlug(entry, taken);
    taken.add(slug);
    const record = listingRecord(entry, license.spdx, slug);
    const data = {
      ...record,
      listing: record.listing as unknown as Prisma.InputJsonValue,
    };
    if (existing) {
      await db.robot.update({ where: { id: existing.id }, data });
      out.push({ id: entry.id, slug, outcome: "updated" });
    } else {
      await db.robot.create({ data });
      out.push({ id: entry.id, slug, outcome: "created" });
    }
  }
  return out;
}

export type PublishOutcome =
  | { id: string; slug: string; outcome: "published" }
  | { id: string; outcome: "no_draft" | "not_ready" };

/**
 * Publish the drafts of these entries, recording the owner's check by eye
 * of each original page. An entry that no longer passes its checks stays a
 * draft.
 */
export async function publishListings(
  db: PrismaClient,
  checks: ListingCheck[],
  checkedBy: string,
  now: Date = new Date(),
): Promise<PublishOutcome[]> {
  const out: PublishOutcome[] = [];
  for (const { entry, problems } of checks) {
    if (problems.length > 0) {
      out.push({ id: entry.id, outcome: "not_ready" });
      continue;
    }
    const draft = await db.robot.findFirst({
      where: {
        sourceRepo: entry.url,
        status: "DRAFT",
        sourcePlatform: { not: "GITHUB" },
      },
      select: { id: true, slug: true, listing: true },
    });
    const listing = draft && readListing(draft.listing);
    if (!draft || !listing) {
      out.push({ id: entry.id, outcome: "no_draft" });
      continue;
    }
    await db.robot.update({
      where: { id: draft.id },
      data: {
        status: "PUBLISHED",
        listing: {
          ...listing,
          checked: { by: checkedBy, at: now.toISOString().slice(0, 10) },
        } as unknown as Prisma.InputJsonValue,
      },
    });
    // Its RBT number, now that it is public (src/lib/robots/rbt.ts).
    await giveRbtNumber(db, draft.id);
    out.push({ id: entry.id, slug: draft.slug, outcome: "published" });
  }
  return out;
}
