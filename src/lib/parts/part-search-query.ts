import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import {
  partHit,
  type PartHit,
  type PartLine,
  partWords,
  prefilterWord,
} from "./line-search";

// Search inside parts lists (item 22.19): the published robots whose parts
// list has a line with every word of a search, by slug. The database
// narrows the lines by one word; the rules of ./line-search.ts decide. The
// site calls it through findPartHits (src/lib/data/part-search.ts); the
// database tests with their own client.

/** Lines read at most for one search: a word in every list stops here. */
const MAX_LINES = 20_000;

type Db = Pick<PrismaClient, "$queryRaw">;

/** The hits of one search, read from `client` (tests pass their own). */
export async function searchPartLines(
  client: Db,
  search: string,
): Promise<Map<string, PartHit>> {
  const words = partWords(search);
  const first = prefilterWord(words);
  if (!first) return new Map();
  const like = `%${first.text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const where = first.compact
    ? Prisma.sql`regexp_replace(lower(b."name"), '[^[:alnum:]]', '', 'g') LIKE ${like}`
    : Prisma.sql`b."name" ILIKE ${like}`;
  const rows = await client.$queryRaw<
    Array<{ slug: string; name: string; quantity: number | null }>
  >`
      SELECT r."slug", b."name", b."quantity"
      FROM "BomItem" b
      JOIN "Robot" r ON r."id" = b."robotId"
      WHERE r."status" = 'PUBLISHED' AND ${where}
      ORDER BY r."slug", b."position"
      LIMIT ${MAX_LINES}
    `;
  const bySlug = new Map<string, PartLine[]>();
  for (const row of rows) {
    const lines = bySlug.get(row.slug) ?? [];
    lines.push({ name: row.name, quantity: row.quantity });
    bySlug.set(row.slug, lines);
  }
  const hits = new Map<string, PartHit>();
  for (const [slug, lines] of bySlug) {
    const hit = partHit(lines, words);
    if (hit) hits.set(slug, hit);
  }
  return hits;
}
