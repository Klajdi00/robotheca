import type { PrismaClient } from "@/generated/prisma/client";
import type { EmbeddingProvider, LlmUsage } from "@/lib/llm/types";
import { localOnlyVisible } from "@/lib/robots/visibility";
import { EMBEDDING_DIMENSIONS } from "./model";
import { queryTerms } from "./terms";

// Finding the pieces an answer is built from (docs/AI_ASSISTANT.md §1.2
// step 3): keyword search (PostgreSQL's "simple" text search, which keeps
// part numbers such as STS3215 whole) and vector search (pgvector, cosine
// distance), merged by Reciprocal Rank Fusion. On a robot page only that
// robot's pieces, its facts and steps always first; on "What can I build?"
// every published robot. No index on the vectors yet: an exact scan is fast
// at this size (about 15,000 pieces); HNSW comes when it is not.

/** About the context assumed in §1.6. */
export const CONTEXT_TOKENS = 6_000;
export const MAX_PIECES = { robot: 12, all: 16 } as const;
/** Candidates each search returns before the fusion. */
const CANDIDATES = 30;
/** Reciprocal Rank Fusion's usual constant. */
const RRF_K = 60;
/**
 * A piece at most this far from the question (cosine distance) makes it
 * relevant; with none, the assistant answers "not in the documents"
 * without calling a model. Measured on 2026-10-23 with qwen3-embedding-8b
 * on the 11 test robots: the test questions' closest pieces at 0.25 to
 * 0.56, unrelated questions (bread, stocks, a poem, France's capital) at
 * 0.61 to 0.80, the out-of-scope 3D printer question at 0.62. Keyword hits
 * decide only where no vector was searched: common words matched the
 * unrelated questions too.
 */
export const RELEVANT_DISTANCE = 0.59;
/** The same for test mode's vectors (src/lib/llm/fake.ts fakeEmbedder). */
const FAKE_RELEVANT_DISTANCE = 0.95;

export interface FoundPiece {
  id: string;
  robotId: string;
  robotName: string;
  robotSlug: string;
  position: number;
  kind: string;
  heading: string | null;
  text: string;
  path: string | null;
  commitSha: string;
  language: string;
  translated: boolean;
  tokens: number;
}

export interface SearchResult {
  pieces: FoundPiece[];
  /** Whether anything beyond the forced facts matched the question. */
  relevant: boolean;
  /** The closest piece's cosine distance, when vectors were searched. */
  bestDistance: number | null;
  keywordHits: number;
  /** The question's embedding call, to record in the ledger. */
  usage: LlmUsage | null;
}

/** The question as a text-search query: its words, any of them, as prefixes. */
export function keywordQuery(question: string): string | null {
  const lexemes = new Set<string>();
  for (const term of queryTerms(question)) {
    for (const part of term.split(/[^\p{L}\p{N}]+/u)) {
      if (
        part.length >= 2 &&
        !/^\d$/.test(part) &&
        !/\p{Script=Han}/u.test(part)
      ) {
        lexemes.add(part.toLowerCase());
      }
    }
  }
  return lexemes.size > 0
    ? [...lexemes].map((l) => `${l}:*`).join(" | ")
    : null;
}

/** Reciprocal Rank Fusion of ranked id lists: best first. */
export function fuse(lists: string[][]): string[] {
  const score = new Map<string, number>();
  for (const list of lists) {
    list.forEach((id, rank) =>
      score.set(id, (score.get(id) ?? 0) + 1 / (RRF_K + rank + 1)),
    );
  }
  return [...score.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([id]) => id);
}

const vectorLiteral = (v: number[]) => `[${v.join(",")}]`;

export async function searchPieces(
  db: PrismaClient,
  input: {
    question: string;
    /** The robot page's robot; null on "What can I build?". */
    robotId: string | null;
    /** Only these kinds ("catalogue" on "What can I build?"); all when absent. */
    kinds?: string[];
    /** The embedding model and its name; only its own vectors are compared. */
    embedding: { provider: EmbeddingProvider; model: string } | null;
    signal?: AbortSignal;
  },
): Promise<SearchResult> {
  const { robotId } = input;
  const anyKind = !input.kinds;
  const kinds = input.kinds ?? [""];
  // Robots from local tests, as publicRobots() decides (visibility.ts).
  const localOnly = localOnlyVisible();
  const query = keywordQuery(input.question);
  const keyword = query
    ? await db.$queryRaw<Array<{ id: string }>>`
        SELECT p.id FROM "AssistantPiece" p JOIN "Robot" r ON r.id = p."robotId"
        WHERE r.status = 'PUBLISHED' AND (${localOnly} OR NOT r."localOnly")
          AND (${robotId}::text IS NULL OR p."robotId" = ${robotId})
          AND (${anyKind} OR p.kind = ANY(${kinds}::text[]))
          AND to_tsvector('simple', coalesce(p.heading, '') || ' ' || p.text)
              @@ to_tsquery('simple', ${query})
        ORDER BY ts_rank(
          to_tsvector('simple', coalesce(p.heading, '') || ' ' || p.text),
          to_tsquery('simple', ${query})) DESC, p.position
        LIMIT ${CANDIDATES}`
    : [];

  let vector: Array<{ id: string; distance: number }> = [];
  let usage: LlmUsage | null = null;
  if (input.embedding) {
    const embedded = await input.embedding.provider.embed({
      texts: [input.question],
      dimensions: EMBEDDING_DIMENSIONS,
      signal: input.signal,
    });
    usage = embedded.usage;
    vector = await db.$queryRaw<Array<{ id: string; distance: number }>>`
      SELECT p.id, (p.embedding <=> ${vectorLiteral(embedded.vectors[0])}::halfvec)::float8 AS distance
      FROM "AssistantPiece" p JOIN "Robot" r ON r.id = p."robotId"
      WHERE r.status = 'PUBLISHED' AND (${localOnly} OR NOT r."localOnly") AND p.embedding IS NOT NULL
        AND p."embeddingModel" = ${input.embedding.model}
        AND (${robotId}::text IS NULL OR p."robotId" = ${robotId})
        AND (${anyKind} OR p.kind = ANY(${kinds}::text[]))
      ORDER BY distance LIMIT ${CANDIDATES}`;
  }
  const bestDistance = vector[0]?.distance ?? null;
  // Test mode's word-count vectors are far apart: any shared word counts.
  const threshold =
    input.embedding?.model === "fake"
      ? FAKE_RELEVANT_DISTANCE
      : RELEVANT_DISTANCE;
  const relevantVectors = vector.filter((v) => v.distance <= threshold);
  const ranked = fuse([
    keyword.map((k) => k.id),
    relevantVectors.map((v) => v.id),
  ]);

  // A robot page always gives its facts and steps first.
  const forced = robotId
    ? await db.assistantPiece.findMany({
        where: { robotId, kind: "facts" },
        orderBy: { position: "asc" },
        select: { id: true },
      })
    : [];
  const ids = [
    ...forced.map((f) => f.id),
    ...ranked.filter((id) => !forced.some((f) => f.id === id)),
  ];
  const rows = await db.assistantPiece.findMany({
    where: { id: { in: ids } },
    include: { robot: { select: { name: true, slug: true } } },
  });
  const byId = new Map(rows.map((r) => [r.id, r]));

  const limit = robotId ? MAX_PIECES.robot : MAX_PIECES.all;
  const pieces: FoundPiece[] = [];
  let tokens = 0;
  for (const id of ids) {
    const row = byId.get(id);
    if (!row) continue;
    const isForced = forced.some((f) => f.id === id);
    if (
      !isForced &&
      (tokens + row.tokens > CONTEXT_TOKENS || pieces.length >= limit)
    ) {
      continue;
    }
    tokens += row.tokens;
    pieces.push({
      id: row.id,
      robotId: row.robotId,
      robotName: row.robot.name,
      robotSlug: row.robot.slug,
      position: row.position,
      kind: row.kind,
      heading: row.heading,
      text: row.text,
      path: row.path,
      commitSha: row.commitSha,
      language: row.language,
      translated: row.translated,
      tokens: row.tokens,
    });
  }
  return {
    pieces,
    relevant:
      vector.length > 0 ? relevantVectors.length > 0 : keyword.length > 0,
    bestDistance,
    keywordHits: keyword.length,
    usage,
  };
}
