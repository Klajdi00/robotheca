import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { SoftwareSeedEntry } from "./seed";

// Loading the software seed (Phase 10, step 1; `npm run software:seed`):
// each entry whose slug is not in the database yet is created as a draft.
// An entry already there keeps every value it has, whatever the seed says
// now: an editor may have edited it. Since 2026-10-16 the seed may fill the
// fields such an entry still has empty (difficulty, organisation, the
// country with its page, the weights license with its source, the assets
// license, closed parts, an editor's commercial-use reading with its note),
// never one that has a value. Nothing is published or removed here.

export interface SeedLoadResult {
  /** Slugs created as drafts (in a dry run: that would be created). */
  created: string[];
  /** Slugs already in the database, left as they are. */
  kept: string[];
  /** Entries already there whose empty fields were filled (would be). */
  filled: Array<{ slug: string; fields: string[] }>;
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
    kind: entry.kind ?? (entry.type === "AI_MODEL" ? "AI_MODEL" : "SOFTWARE"),
    difficulty: entry.difficulty ?? null,
    organisation: entry.organisation ?? null,
    country: entry.country ?? null,
    countrySource: entry.countrySource ?? null,
    weightsLicense: entry.weightsLicense ?? null,
    weightsSource: entry.weightsSource ?? null,
    assetsLicense: entry.assetsLicense ?? null,
    closedParts: entry.closedParts ? json(entry.closedParts) : undefined,
    commercialUseOverride: entry.commercialUseOverride ?? null,
    commercialUseNote: entry.commercialUseNote ?? null,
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

interface Present {
  difficulty: string | null;
  organisation: string | null;
  country: string | null;
  countrySource: string | null;
  weightsLicense: string | null;
  weightsSource: string | null;
  assetsLicense: string | null;
  closedParts: unknown;
  commercialUseOverride: string | null;
  commercialUseNote: string | null;
}

/**
 * What the seed may fill on an entry already there: only empty fields, and
 * a pair (country and its page, weights license and its source) only when
 * both halves are empty, so a pair is never mixed from two sources.
 */
export function fillableData(
  entry: SoftwareSeedEntry,
  present: Present,
): Prisma.SoftwareUpdateInput {
  const data: Prisma.SoftwareUpdateInput = {};
  if (entry.difficulty && present.difficulty === null) {
    data.difficulty = entry.difficulty;
  }
  if (entry.organisation && present.organisation === null) {
    data.organisation = entry.organisation;
  }
  if (
    entry.country &&
    entry.countrySource &&
    present.country === null &&
    present.countrySource === null
  ) {
    data.country = entry.country;
    data.countrySource = entry.countrySource;
  }
  if (
    entry.weightsLicense &&
    entry.weightsSource &&
    present.weightsLicense === null &&
    present.weightsSource === null
  ) {
    data.weightsLicense = entry.weightsLicense;
    data.weightsSource = entry.weightsSource;
  }
  if (entry.assetsLicense && present.assetsLicense === null) {
    data.assetsLicense = entry.assetsLicense;
  }
  if (entry.closedParts && present.closedParts === null) {
    data.closedParts = json(entry.closedParts);
  }
  if (
    entry.commercialUseOverride &&
    entry.commercialUseNote &&
    present.commercialUseOverride === null &&
    present.commercialUseNote === null
  ) {
    data.commercialUseOverride = entry.commercialUseOverride;
    data.commercialUseNote = entry.commercialUseNote;
  }
  return data;
}

/** Creates the seed's new entries as drafts; a dry run only reads. */
export async function loadSoftwareSeed(
  db: PrismaClient,
  entries: SoftwareSeedEntry[],
  { dryRun = false }: { dryRun?: boolean } = {},
): Promise<SeedLoadResult> {
  const rows = await db.software.findMany({
    where: { slug: { in: entries.map((e) => e.slug) } },
    select: {
      slug: true,
      difficulty: true,
      organisation: true,
      country: true,
      countrySource: true,
      weightsLicense: true,
      weightsSource: true,
      assetsLicense: true,
      closedParts: true,
      commercialUseOverride: true,
      commercialUseNote: true,
    },
  });
  const existing = new Map(rows.map((r) => [r.slug, r]));
  const fresh = entries.filter((e) => !existing.has(e.slug));
  if (!dryRun && fresh.length > 0) {
    // skipDuplicates: an entry created meanwhile is kept, not overwritten.
    await db.software.createMany({
      data: fresh.map(seedEntryData),
      skipDuplicates: true,
    });
  }

  const filled: SeedLoadResult["filled"] = [];
  for (const entry of entries) {
    const present = existing.get(entry.slug);
    if (!present) continue;
    const data = fillableData(entry, present);
    const fields = Object.keys(data);
    if (fields.length === 0) continue;
    filled.push({ slug: entry.slug, fields });
    if (!dryRun) {
      // Only where the fields are still empty, in case an editor set one
      // meanwhile.
      await db.software.updateMany({
        where: {
          slug: entry.slug,
          ...Object.fromEntries(fields.map((f) => [f, null])),
        },
        data,
      });
    }
  }

  return {
    created: fresh.map((e) => e.slug),
    kept: entries.filter((e) => existing.has(e.slug)).map((e) => e.slug),
    filled,
  };
}
