import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { recordSpend } from "@/lib/llm/spend";
import type { EmbeddingProvider } from "@/lib/llm/types";
import {
  pieceHash,
  ROBOT_FOR_PIECES,
  robotPieces,
  vectorLiteral,
} from "./index-robot";
import { EMBEDDING_DIMENSIONS } from "./model";
import { estimateTokens, type Piece } from "./pieces";

// Robotheca's own pieces of a robot made again from the database alone (the
// owner, 2026-11-10). Its facts and its catalogue piece ("What can I
// build?") carry the cost and the parts count, which change without a new
// commit: a rule (the creator's total first, 4 November), a hand
// correction, a parts list read again. The guide and parts-list pieces stay
// as index-robot.ts made them (no file is read from GitHub here). Only a
// piece whose text changed gets a new vector, inside the assistant's
// monthly budget.

export const REFRESHED_KINDS = ["facts", "catalogue"];

export interface StoredPiece {
  id: string;
  kind: string;
  heading: string | null;
  textHash: string;
}

export interface Change {
  id: string;
  piece: Piece;
}

/** The text a piece's vector is made from, as index-robot.ts embeds it. */
const embedText = (p: Pick<Piece, "heading" | "text">) =>
  `${p.heading ?? ""}\n${p.text}`.trim();

/**
 * The stored pieces whose text is no longer the one the robot's data makes
 * now, matched by kind and heading; a piece with no stored match is left
 * for index-robot.ts (a robot never indexed, a new heading).
 */
export function changedPieces(fresh: Piece[], stored: StoredPiece[]): Change[] {
  const out: Change[] = [];
  for (const piece of fresh) {
    if (!REFRESHED_KINDS.includes(piece.kind)) continue;
    const match = stored.find(
      (s) => s.kind === piece.kind && s.heading === (piece.heading ?? null),
    );
    if (match && match.textHash !== pieceHash(piece)) {
      out.push({ id: match.id, piece });
    }
  }
  return out;
}

export type RefreshOutcome =
  | { status: "skipped" }
  | { status: "refreshed"; changed: number; tokens: number; dryRun: boolean };

/** One published robot's facts and catalogue pieces, made again if changed. */
export async function refreshFacts(
  db: PrismaClient,
  robotId: string,
  deps: {
    embedder: EmbeddingProvider | null;
    embeddingModel: string;
    dryRun: boolean;
  },
): Promise<RefreshOutcome> {
  const robot = await db.robot.findUnique({
    where: { id: robotId },
    include: ROBOT_FOR_PIECES,
  });
  if (!robot || robot.status !== "PUBLISHED") return { status: "skipped" };
  const stored = await db.assistantPiece.findMany({
    where: { robotId, kind: { in: REFRESHED_KINDS } },
    select: { id: true, kind: true, heading: true, textHash: true },
  });
  if (stored.length === 0) return { status: "skipped" };
  const changes = changedPieces(robotPieces(robot, []), stored);
  const tokens = changes.reduce(
    (n, c) => n + estimateTokens(embedText(c.piece)),
    0,
  );
  if (deps.dryRun || changes.length === 0) {
    return {
      status: "refreshed",
      changed: changes.length,
      tokens,
      dryRun: deps.dryRun,
    };
  }
  let vectors: number[][] | null = null;
  if (deps.embedder) {
    const result = await deps.embedder.embed({
      texts: changes.map((c) => embedText(c.piece)),
      dimensions: EMBEDDING_DIMENSIONS,
    });
    await recordSpend(db, {
      scope: "assistant",
      kind: "assistant.embed",
      usage: result.usage,
      robotId,
    });
    vectors = result.vectors;
  }
  for (const [i, c] of changes.entries()) {
    await db.assistantPiece.update({
      where: { id: c.id },
      data: {
        text: c.piece.text,
        ...(c.piece.meta
          ? { meta: c.piece.meta as Prisma.InputJsonValue }
          : {}),
        tokens: estimateTokens(c.piece.text),
        textHash: pieceHash(c.piece),
        commitSha: robot.sourceRef,
      },
    });
    // A changed text never keeps the old text's vector.
    if (vectors) {
      await db.$executeRaw`UPDATE "AssistantPiece"
        SET embedding = ${vectorLiteral(vectors[i])}::halfvec,
            "embeddingModel" = ${deps.embeddingModel}
        WHERE id = ${c.id}`;
    } else {
      await db.$executeRaw`UPDATE "AssistantPiece"
        SET embedding = NULL WHERE id = ${c.id}`;
    }
  }
  return {
    status: "refreshed",
    changed: changes.length,
    tokens,
    dryRun: false,
  };
}
