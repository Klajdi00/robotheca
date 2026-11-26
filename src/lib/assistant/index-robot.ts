import { createHash } from "node:crypto";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { recordSpend } from "@/lib/llm/spend";
import type { EmbeddingProvider } from "@/lib/llm/types";
import { folderOf } from "@/lib/robots/folder-store";
import { guideFiles } from "@/lib/robots/guide";
import { guideShown } from "@/lib/robots/guide-rights";
import type { TreeEntry } from "@/lib/robots/repo-files";
import {
  type CatalogueEntry,
  catalogueEntry,
  cataloguePiece,
  costLine,
  partsListLine,
} from "./catalogue";
import { EMBEDDING_DIMENSIONS } from "./model";
import {
  estimateTokens,
  factsPiece,
  guidePieces,
  type Piece,
  partsPieces,
} from "./pieces";

// A robot's pieces for the build assistant (docs/AI_ASSISTANT.md §1.4):
// Robotheca's facts, its build steps, its parts list and, when the robot
// page shows the guide, the guide files at the pinned commit with
// Robotheca's English translations. Stored in AssistantPiece with a vector
// each; a piece whose text did not change keeps its vector (no new cost).
// The 20-question test used the same pieces (scripts/assistant-test-export.ts).

export const ROBOT_FOR_PIECES = {
  bomItems: { orderBy: { position: "asc" } },
  buildSteps: { orderBy: { position: "asc" } },
  translations: true,
} satisfies Prisma.RobotInclude;

export type RobotForPieces = Prisma.RobotGetPayload<{
  include: typeof ROBOT_FOR_PIECES;
}>;

/** A guide file's text at the pinned commit; language null for English. */
export interface GuideText {
  path: string;
  text: string;
  language: string | null;
}

/** Vectors made per request to the embedding model. */
const EMBED_BATCH = 16;

/** The guide files the robot page shows; none when it shows no guide. */
export function guidePaths(
  robot: RobotForPieces,
  /** Its folder, when its repository holds several robots; else null. */
  folder: string | null,
): string[] {
  if (!guideShown(robot)) return [];
  const files = guideFiles((robot.repoTree ?? []) as TreeEntry[], folder);
  return [files.englishReadme, files.readme, ...files.docs].filter(
    (p): p is string => p !== null,
  );
}

function facts(robot: RobotForPieces, entry: CatalogueEntry): Piece {
  const about = robot.about as {
    electronics?: string[];
    wiring?: string[];
    howToRun?: string[];
  } | null;
  return factsPiece({
    name: robot.name,
    summary: robot.summary,
    category: robot.category,
    difficulty: robot.difficulty,
    hardwareLicense: robot.hardwareLicense,
    softwareLicense: robot.softwareLicense,
    documentationLicense: robot.documentationLicense,
    commercialUse: robot.commercialUse,
    closedParts: robot.closedParts as Array<{
      name: string;
      note?: string;
    }> | null,
    tools: robot.tools,
    // The page's cost, so that "how much does it cost?" gets Robotheca's
    // total and the model never adds up prices itself (2026-10-25).
    cost: costLine(entry),
    parts: partsListLine(entry.partsLines),
    sourceRepo: robot.sourceRepo,
    sourceRef: robot.sourceRef,
    about: about
      ? {
          electronics: about.electronics ?? [],
          wiring: about.wiring ?? [],
          howToRun: about.howToRun ?? [],
        }
      : null,
  });
}

/** Robotheca's list of build steps, as the robot page shows it. */
function steps(robot: RobotForPieces): Piece | null {
  if (robot.buildSteps.length === 0) return null;
  return {
    kind: "facts",
    heading: `Build steps of ${robot.name}`,
    text: robot.buildSteps
      .map(
        (s) =>
          `Step ${s.position}: ${s.title}` +
          (s.docPath ? ` (instructions: ${s.docPath})` : "") +
          (s.url ? ` (instructions: ${s.url})` : ""),
      )
      .join("\n"),
    path: null,
    language: "en",
    translated: false,
  };
}

/**
 * Every piece of a robot, in reading order: facts, steps, parts, then each
 * guide file followed by Robotheca's translation of it. `texts` holds only
 * files of a shown guide (guidePaths).
 */
export function robotPieces(
  // Its folder, when its repository holds several robots (listKey).
  robot: RobotForPieces & { folder?: string | null },
  texts: GuideText[],
): Piece[] {
  // "What can I build?" recommends from one catalogue piece per robot.
  const entry = catalogueEntry(robot);
  const catalogue: Piece = { ...cataloguePiece(entry), meta: entry };
  // A listing outside GitHub has no documents: its catalogue piece only.
  if (robot.sourcePlatform !== "GITHUB") return [catalogue];
  const bom = (robot.files as { bom?: string } | null)?.bom ?? null;
  const pieces: Piece[] = [facts(robot, entry), catalogue];
  const list = steps(robot);
  if (list) pieces.push(list);
  pieces.push(...partsPieces(robot.bomItems, bom));
  if (!guideShown(robot)) return pieces;
  for (const file of texts) {
    pieces.push(
      ...guidePieces(file.text, {
        path: file.path,
        language: file.language ?? "en",
        translated: false,
      }),
    );
    const translation = robot.translations.find(
      (t) => t.path === file.path && t.commitSha === robot.sourceRef,
    );
    if (translation) {
      pieces.push(
        ...guidePieces(translation.text, {
          path: file.path,
          language: "en",
          translated: true,
        }),
      );
    }
  }
  return pieces;
}

export const pieceHash = (p: Pick<Piece, "heading" | "text">) =>
  createHash("sha256")
    .update(`${p.heading ?? ""}\n${p.text}`)
    .digest("hex");

/** pgvector's text form of a vector. */
export const vectorLiteral = (v: number[]) => `[${v.join(",")}]`;

export type IndexOutcome =
  | { status: "not_published" }
  | {
      status: "indexed";
      pieces: number;
      /** Vectors kept from unchanged pieces. */
      kept: number;
      /** Vectors made now. */
      embedded: number;
      /** Pieces left without a vector (no embedding model, or it failed). */
      missing: number;
    };

/**
 * Makes a robot's pieces again and stores them. `texts` reads the guide
 * files (the worker's sandboxed reader, or GitHub directly in scripts);
 * without an `embedder` the pieces are stored without vectors and only the
 * keyword search finds them.
 */
export async function indexRobot(
  db: PrismaClient,
  robotId: string,
  deps: {
    texts: (robot: RobotForPieces, paths: string[]) => Promise<GuideText[]>;
    embedder: EmbeddingProvider | null;
    embeddingModel: string;
  },
): Promise<IndexOutcome> {
  const robot = await db.robot.findUnique({
    where: { id: robotId },
    include: ROBOT_FOR_PIECES,
  });
  if (!robot || robot.status !== "PUBLISHED") {
    await db.assistantPiece.deleteMany({ where: { robotId } });
    return { status: "not_published" };
  }
  // Its folder, when its repository holds several robots: its own guide,
  // and its own entries in the lists kept by hand.
  const folder = await folderOf(db, robotId);
  const paths = guidePaths(robot, folder);
  const texts = paths.length > 0 ? await deps.texts(robot, paths) : [];
  const pieces = robotPieces({ ...robot, folder }, texts);

  const old = await db.$queryRaw<Array<{ textHash: string; vector: string }>>`
    SELECT "textHash", embedding::text AS vector FROM "AssistantPiece"
    WHERE "robotId" = ${robotId} AND embedding IS NOT NULL
      AND "embeddingModel" = ${deps.embeddingModel}`;
  const oldVectors = new Map(old.map((o) => [o.textHash, o.vector]));

  const rows = await db.$transaction(async (tx) => {
    await tx.assistantPiece.deleteMany({ where: { robotId } });
    return tx.assistantPiece.createManyAndReturn({
      data: pieces.map((p, position) => ({
        robotId,
        position,
        kind: p.kind,
        ...(p.meta ? { meta: p.meta as Prisma.InputJsonValue } : {}),
        heading: p.heading,
        text: p.text,
        path: p.path,
        commitSha: robot.sourceRef,
        language: p.language,
        translated: p.translated,
        tokens: estimateTokens(p.text),
        textHash: pieceHash(p),
      })),
      select: { id: true, textHash: true, heading: true, text: true },
    });
  });

  let kept = 0;
  const toEmbed: typeof rows = [];
  for (const row of rows) {
    const vector = oldVectors.get(row.textHash);
    if (vector) {
      await db.$executeRaw`UPDATE "AssistantPiece"
        SET embedding = ${vector}::halfvec, "embeddingModel" = ${deps.embeddingModel}
        WHERE id = ${row.id}`;
      kept++;
    } else {
      toEmbed.push(row);
    }
  }

  let embedded = 0;
  if (deps.embedder) {
    for (let i = 0; i < toEmbed.length; i += EMBED_BATCH) {
      const batch = toEmbed.slice(i, i + EMBED_BATCH);
      const { vectors, usage } = await deps.embedder.embed({
        texts: batch.map((r) => `${r.heading ?? ""}\n${r.text}`.trim()),
        dimensions: EMBEDDING_DIMENSIONS,
      });
      await recordSpend(db, {
        scope: "assistant",
        kind: "assistant.embed",
        usage,
        robotId,
      });
      for (const [j, row] of batch.entries()) {
        await db.$executeRaw`UPDATE "AssistantPiece"
          SET embedding = ${vectorLiteral(vectors[j])}::halfvec,
              "embeddingModel" = ${deps.embeddingModel}
          WHERE id = ${row.id}`;
        embedded++;
      }
    }
  }
  return {
    status: "indexed",
    pieces: rows.length,
    kept,
    embedded,
    missing: rows.length - kept - embedded,
  };
}
