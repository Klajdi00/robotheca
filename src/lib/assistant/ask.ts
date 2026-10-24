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
import type { EurRates } from "@/lib/money/ecb";
import { publicRobots } from "@/lib/robots/visibility";
import {
  anyWish,
  type CatalogueEntry,
  chooseRobots,
  type Wishes,
  wishesOf,
} from "./catalogue";
import type { Piece, PieceKind } from "./pieces";
import { type FoundPiece, type SearchResult, searchPieces } from "./search";
import { smallTalk, type Welcome, welcome } from "./small-talk";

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

/**
 * Questions a person may ask per minute (PER_MINUTE). Only the browser
 * tests raise it (ASSISTANT_PER_MINUTE): their one admin asks more often.
 */
export function perMinute(): number {
  const n = Number(process.env.ASSISTANT_PER_MINUTE);
  return Number.isInteger(n) && n > 0 ? n : PER_MINUTE;
}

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
  /** Greetings, thanks, "what can you do?": a fixed reply, no model. */
  | { status: "welcome"; welcome: Welcome }
  /**
   * Nothing found, or the model found nothing: Robotheca's own text. On a
   * robot page, its GitHub repository (for the Issues link); null elsewhere.
   */
  | { status: "not_in_documents"; repository: string | null }
  | ({
      status: "answered";
      /** Where to ask for the rest of a part answer (notInDocuments). */
      repository: string | null;
    } & AnswerView);

export interface AskDeps {
  /** The models to try, in order (qwen3.6, then the fallback). */
  models: Array<{ model: string; llm: LlmProvider }>;
  /** The embedding model for the search, and its name. */
  embedding: { provider: EmbeddingProvider; model: string } | null;
  /** The ECB's rates, to compare a budget with costs in other currencies. */
  rates?: EurRates | null;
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

  const robot = input.robotId
    ? await db.robot.findUnique({
        where: { id: input.robotId },
        select: { name: true, sourceRepo: true, sourcePlatform: true },
      })
    : null;
  // Small talk: a fixed welcome, before any limit (no model, no record).
  const talk = smallTalk(question);
  if (talk) {
    return { status: "welcome", welcome: welcome(talk, robot?.name ?? null) };
  }
  // The Issues link goes to a GitHub repository only.
  const repository =
    robot?.sourcePlatform === "GITHUB" ? robot.sourceRepo : null;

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
  if (lastMinute >= perMinute()) return { status: "too_fast" };
  if (!(await assistantWithinBudget(db, now))) {
    const start = monthStart(now);
    return {
      status: "budget",
      resetsAt: new Date(
        Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1),
      ),
    };
  }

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

  // A robot page: that robot's pieces. Elsewhere, "What can I build?":
  // the catalogue only, chosen by code when the question names a budget, a
  // level or parts, found by the search otherwise.
  const wishes = input.robotId ? null : wishesOf(question);
  const found =
    wishes && anyWish(wishes)
      ? await chosenFromCatalogue(db, wishes, deps.rates ?? null)
      : await searchPieces(db, {
          question,
          robotId: input.robotId,
          kinds: input.robotId ? undefined : ["catalogue"],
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
    return { status: "not_in_documents", repository };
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
    // Every model answered, but none usably (field names, talk of
    // documents): Robotheca's own "I couldn't find…" rather than an error.
    if (
      /^No model answered \((?:[^;]*: unusable answer(?:; |\)$))+$/.test(
        e.message,
      )
    ) {
      await record({
        outcome: "not_in_documents",
        notInDocuments: true,
        fallback: e.message,
      });
      return { status: "not_in_documents", repository };
    }
    await record({ outcome: "failed", fallback: e.message });
    return { status: "failed" };
  }

  // The model found nothing at all: Robotheca's own friendly text, never
  // the model's (the owner, 2026-10-24). A part answer, with what it cites,
  // is shown, and the page adds where to ask for the rest.
  if (
    answered.value.notInDocuments &&
    (answered.value.citations.length === 0 || answered.value.answer === "")
  ) {
    await record({
      outcome: "not_in_documents",
      notInDocuments: true,
      answer: answered.value.answer || null,
      model: answered.model,
      fallback: answered.failed.length > 0 ? answered.failed : undefined,
    });
    return { status: "not_in_documents", repository };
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
  return { status: "answered", ...view, repository };
}

/**
 * "What can I build?" with a budget, a level or parts: the catalogue's
 * robots that fit, chosen by code (no vector, no cost), best first.
 */
export async function chosenFromCatalogue(
  db: PrismaClient,
  wishes: Wishes,
  rates: EurRates | null,
): Promise<SearchResult> {
  const rows = await db.assistantPiece.findMany({
    where: { kind: "catalogue", robot: publicRobots() },
    include: { robot: { select: { name: true, slug: true } } },
  });
  const bySlug = new Map(rows.map((r) => [r.robot.slug, r]));
  const entries = rows.flatMap((r) =>
    r.meta ? [r.meta as unknown as CatalogueEntry] : [],
  );
  const pieces = chooseRobots(entries, wishes, rates).flatMap((entry) => {
    const row = bySlug.get(entry.slug);
    return row
      ? [
          {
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
          },
        ]
      : [];
  });
  return {
    pieces,
    relevant: pieces.length > 0,
    bestDistance: null,
    keywordHits: 0,
    usage: null,
  };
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
  // The model's own "not legal advice" never stays; Robotheca's fixed one
  // goes under licence questions only.
  const licence = aboutLicence(question);
  const text = withoutOwnLegalNotice(answer.answer);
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
