import { createHash } from "node:crypto";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { LlmError } from "@/lib/llm";
import {
  assistantWithinBudget,
  monthStart,
  recordSpend,
} from "@/lib/llm/spend";
import type { EmbeddingProvider, LlmProvider } from "@/lib/llm/types";
import {
  ANSWER_SCHEMA,
  ANSWER_SYSTEM,
  answerPrompt,
  documentsOf,
  parseAnswer,
} from "./answer";
import { withFallback } from "./model";
import {
  aboutLicence,
  LEGAL_NOTICE,
  type Warning,
  warningsFor,
  withoutOwnLegalNotice,
} from "./notices";
import type { Piece, PieceKind } from "./pieces";
import { type FoundPiece, searchPieces } from "./search";

// One question to the build assistant (docs/AI_ASSISTANT.md §1.2): the
// limits, the search, then the model (qwen3.6, Mistral Small 3.2 when it
// fails), Robotheca's fixed texts, and the records: the question for 30
// days, the spend in the ledger. Nothing relevant found: "not in the
// documents" without calling a model.

export const MAX_QUESTION_CHARS = 500;
/** Questions and answers are deleted after this (the owner's decision 6). */
export const KEEP_DAYS = 30;
const MAX_OUTPUT_TOKENS = 1_200;
const DAY = 24 * 60 * 60 * 1000;
/** Questions a person may ask within one minute. */
export const PER_MINUTE = 5;

/** Questions a person may ask per UTC day (ASSISTANT_DAILY_LIMIT, 20). */
export function dailyLimit(): number {
  const n = Number(process.env.ASSISTANT_DAILY_LIMIT);
  return Number.isInteger(n) && n > 0 ? n : 20;
}

const dayStart = (now: Date) =>
  new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

export interface Citation {
  /** The document id the model cited ("D3"). */
  id: string;
  robotSlug: string;
  robotName: string;
  kind: string;
  heading: string | null;
  /** The repository file, at commitSha; null for Robotheca's facts. */
  path: string | null;
  commitSha: string;
  translated: boolean;
}

export interface AnswerView {
  answer: string;
  notInDocuments: boolean;
  citations: Citation[];
  /** Robotheca's fixed text under a licence answer, or null. */
  legalNotice: string | null;
  warnings: Warning[];
  /** The model that answered (shown to admins). */
  model: string;
  /** Models tried before it, and why each was left. */
  fallback: Array<{ model: string; reason: string }>;
  /** sha256 of the answer, kept 30 days (§1.10's marking). */
  answerHash: string;
  createdAt: Date;
}

export type AskResult =
  | { status: "empty" | "too_long" | "too_fast" | "failed" }
  | { status: "daily_limit"; resetsAt: Date }
  | { status: "budget"; resetsAt: Date }
  | { status: "not_in_documents"; repository: string | null }
  | ({ status: "answered" } & AnswerView);

export interface AskDeps {
  /** The models to try, in order (qwen3.6, then the fallback). */
  models: Array<{ model: string; llm: LlmProvider }>;
  /** The embedding model for the search, and its name. */
  embedding: { provider: EmbeddingProvider; model: string } | null;
  now?: Date;
  signal?: AbortSignal;
}

/** Questions asked today (UTC) that count against the daily limit. */
export async function questionsToday(
  db: PrismaClient,
  userId: string,
  now = new Date(),
): Promise<number> {
  return db.assistantQuestion.count({
    where: {
      userId,
      createdAt: { gte: dayStart(now) },
      outcome: { not: "failed" },
    },
  });
}

export async function askAssistant(
  db: PrismaClient,
  input: { userId: string; robotId: string | null; question: string },
  deps: AskDeps,
): Promise<AskResult> {
  const now = deps.now ?? new Date();
  const question = input.question.trim();
  if (!question) return { status: "empty" };
  if (question.length > MAX_QUESTION_CHARS) return { status: "too_long" };

  if ((await questionsToday(db, input.userId, now)) >= dailyLimit()) {
    return {
      status: "daily_limit",
      resetsAt: new Date(dayStart(now).getTime() + DAY),
    };
  }
  // A person types; a script does not (§1.8).
  const lastMinute = await db.assistantQuestion.count({
    where: {
      userId: input.userId,
      createdAt: { gte: new Date(now.getTime() - 60_000) },
    },
  });
  if (lastMinute >= PER_MINUTE) return { status: "too_fast" };
  if (!(await assistantWithinBudget(db, now))) {
    const start = monthStart(now);
    return {
      status: "budget",
      resetsAt: new Date(
        Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1),
      ),
    };
  }

  const robot = input.robotId
    ? await db.robot.findUnique({
        where: { id: input.robotId },
        select: { name: true, sourceRepo: true },
      })
    : null;
  const record = (
    data: Omit<
      Prisma.AssistantQuestionUncheckedCreateInput,
      "userId" | "robotId" | "question"
    >,
  ) =>
    db.assistantQuestion.create({
      data: {
        userId: input.userId,
        robotId: input.robotId,
        question,
        createdAt: now,
        ...data,
      },
    });

  const found = await searchPieces(db, {
    question,
    robotId: input.robotId,
    embedding: deps.embedding,
    signal: deps.signal,
  });
  if (found.usage) {
    await recordSpend(db, {
      scope: "assistant",
      kind: "assistant.embed",
      usage: found.usage,
      robotId: input.robotId ?? undefined,
    });
  }
  if (!found.relevant || found.pieces.length === 0) {
    await record({ outcome: "not_in_documents", notInDocuments: true });
    return {
      status: "not_in_documents",
      repository: robot ? robot.sourceRepo : null,
    };
  }

  const documents = documentsOf(
    found.pieces.map((p) => ({ ...asPiece(p), robot: p.robotName })),
  );
  const givenIds = new Set(documents.map((d) => d.id));
  const user = answerPrompt({
    page: robot
      ? `the ${robot.name} robot page`
      : 'the "What can I build?" page (all robots)',
    question,
    documents,
  });

  let answered;
  try {
    answered = await withFallback(
      deps.models.map(({ model, llm }) => ({
        model,
        run: async () => {
          const { json, usage } = await llm.extract({
            system: ANSWER_SYSTEM,
            user,
            schema: ANSWER_SCHEMA as unknown as Record<string, unknown>,
            schemaName: "assistant_answer",
            maxOutputTokens: MAX_OUTPUT_TOKENS,
            signal: deps.signal,
          });
          await recordSpend(db, {
            scope: "assistant",
            kind: "assistant.answer",
            usage: { ...usage, model },
            robotId: input.robotId ?? undefined,
          });
          return parseAnswer(json, givenIds);
        },
      })),
      deps.signal,
    );
  } catch (e) {
    if (!(e instanceof LlmError)) throw e;
    await record({ outcome: "failed", fallback: e.message });
    return { status: "failed" };
  }

  const view = answerView(
    question,
    answered.value,
    found.pieces,
    answered.model,
    answered.failed,
    now,
  );
  await record({
    outcome: "answered",
    answer: view.answer,
    citations: view.citations.map((c) => ({
      id: c.id,
      robotSlug: c.robotSlug,
      kind: c.kind,
      heading: c.heading,
      path: c.path,
    })),
    notInDocuments: view.notInDocuments,
    model: view.model,
    fallback: view.fallback.length > 0 ? view.fallback : undefined,
    answerHash: view.answerHash,
  });
  return { status: "answered", ...view };
}

function asPiece(p: FoundPiece): Piece {
  return {
    kind: p.kind as PieceKind,
    heading: p.heading,
    text: p.text,
    path: p.path,
    language: p.language,
    translated: p.translated,
  };
}

/** The answer as shown, with Robotheca's fixed texts and its citations. */
export function answerView(
  question: string,
  answer: NonNullable<ReturnType<typeof parseAnswer>>,
  pieces: FoundPiece[],
  model: string,
  failed: Array<{ model: string; reason: string }>,
  now: Date,
): AnswerView {
  const licence = aboutLicence(question, answer.answer);
  const text = licence ? withoutOwnLegalNotice(answer.answer) : answer.answer;
  const citations: Citation[] = answer.citations.flatMap((id) => {
    const piece = pieces[Number(id.slice(1)) - 1];
    return piece
      ? [
          {
            id,
            robotSlug: piece.robotSlug,
            robotName: piece.robotName,
            kind: piece.kind,
            heading: piece.heading,
            path: piece.path,
            commitSha: piece.commitSha,
            translated: piece.translated,
          },
        ]
      : [];
  });
  const cited = citations
    .map((c) => pieces[Number(c.id.slice(1)) - 1]?.text ?? "")
    .filter(Boolean);
  return {
    answer: text,
    notInDocuments: answer.notInDocuments,
    citations,
    legalNotice: licence ? LEGAL_NOTICE : null,
    warnings: warningsFor([question, text, ...cited]),
    model,
    fallback: failed,
    answerHash: createHash("sha256").update(text).digest("hex"),
    createdAt: now,
  };
}

/** Questions and answers older than 30 days, deleted (the worker, hourly). */
export async function deleteOldQuestions(
  db: PrismaClient,
  now = new Date(),
): Promise<number> {
  const { count } = await db.assistantQuestion.deleteMany({
    where: { createdAt: { lt: new Date(now.getTime() - KEEP_DAYS * DAY) } },
  });
  return count;
}
