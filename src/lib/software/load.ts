import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { SoftwareSeedEntry } from "./seed";

// Loading the software seed (Phase 10, step 1; `npm run software:seed`):
// each entry whose slug is not in the database yet is created as a draft.
// An entry already there is never changed, whatever the seed says now: an
// editor may have edited it. Nothing is published or removed here.

export interface SeedLoadResult {
  /** Slugs created as drafts (in a dry run: that would be created). */
  created: string[];
  /** Slugs already in the database, left as they are. */
  kept: string[];
}

const json = (value: unknown) => value as Prisma.InputJsonValue;

/** The new draft's columns: only what the seed states. */
export function seedEntryData(
  entry: SoftwareSeedEntry,
): Prisma.SoftwareCreateManyInput {
  return {
    slug: entry.slug,
    status: "DRAFT",
    name: entry.name,
    originalName: entry.originalName ?? null,
    category: entry.category,
    type: entry.type,
    role: entry.role ?? null,
    sourceUrl: entry.sourceUrl,
    platform: entry.platform,
    relatedRepos: entry.relatedRepos ? json(entry.relatedRepos) : undefined,
    aliases: entry.aliases,
    survey: json(entry.survey),
    discontinued: entry.discontinued ? json(entry.discontinued) : undefined,
    movedTo: entry.movedTo ?? null,
    note: entry.note ?? null,
  };
}

/** Creates the seed's new entries as drafts; a dry run only reads. */
export async function loadSoftwareSeed(
  db: PrismaClient,
  entries: SoftwareSeedEntry[],
  { dryRun = false }: { dryRun?: boolean } = {},
): Promise<SeedLoadResult> {
  const existing = new Set(
    (
      await db.software.findMany({
        where: { slug: { in: entries.map((e) => e.slug) } },
        select: { slug: true },
      })
    ).map((s) => s.slug),
  );
  const fresh = entries.filter((e) => !existing.has(e.slug));
  if (!dryRun && fresh.length > 0) {
    // skipDuplicates: an entry created meanwhile is kept, not overwritten.
    await db.software.createMany({
      data: fresh.map(seedEntryData),
      skipDuplicates: true,
    });
  }
  return {
    created: fresh.map((e) => e.slug),
    kept: entries.filter((e) => existing.has(e.slug)).map((e) => e.slug),
  };
}
