import { createHash } from "node:crypto";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { LlmError } from "@/lib/llm";
import {
  assistantWithinBudget,
  monthStart,
  recordSpend,
} from "@/lib/llm/spend";
import type { EmbeddingProvider, LlmProvider, LlmUsage } from "@/lib/llm/types";
import type { EurRates } from "@/lib/money/ecb";
import { publicRobots } from "@/lib/robots/visibility";
import { documentsOf } from "./answer";
import {
  anyWish,
  type CatalogueEntry,
  chooseRobots,
  partsNote,
  type Wishes,
  wishesOfConversation,
} from "./catalogue";
import {
  answerStream,
  CHAT_SYSTEM,
  type ChatEnd,
  chatMessages,
  type Exchange,
  namesRobot,
} from "./chat";
import {
  aboutLicence,
  LEGAL_NOTICE,
  type Warning,
  warningsFor,
  withoutOwnLegalNotice,
} from "./notices";
import { currentFacts, withCurrentFacts } from "./current";
import type { Piece, PieceKind } from "./pieces";
import { type FoundPiece, type SearchResult, searchPieces } from "./search";
import { smallTalk, type Welcome, welcome } from "./small-talk";

// One question to the build assistant, in a conversation (docs/
// AI_ASSISTANT.md §1.2, §1.16): the limits, the search (with the earlier
// questions of the same chat), then the model (qwen3.6, Mistral Small 3.2
// when it fails), streamed sentence by sentence and checked
// (src/lib/assistant/chat.ts), Robotheca's fixed texts at the end, and the
// records: the question for 30 days, the spend in the ledger.

export const MAX_QUESTION_CHARS = 500;
/** Questions and answers are deleted after this (the owner's decision 6). */
export const KEEP_DAYS = 30;
const MAX_OUTPUT_TOKENS = 1_200;
/** A little less rigid than 0, if the tests stay truthful (the owner, 2026-10-25). */
export const CHAT_TEMPERATURE = 0.3;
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

/**
 * Questions a person may ask per UTC day (ASSISTANT_DAILY_LIMIT): 10
 * unless set, the owner's limit for signed-in users (B10, 2026-11-08).
 */
export function dailyLimit(): number {
  const n = Number(process.env.ASSISTANT_DAILY_LIMIT);
  return Number.isInteger(n) && n > 0 ? n : 10;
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
  /** "partial": only part was found; "clarify": a question back. */
  kind: "answer" | "partial" | "clarify";
  /** Kept for the records: a part answer. */
  notInDocuments: boolean;
  citations: Citation[];
  /** Robotheca's fixed text under a licence answer, or null. */
  legalNotice: string | null;
  warnings: Warning[];
  /** 2 or 3 questions to ask next (or answers to a question back). */
  followUps: string[];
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
   * The model found nothing, not even a general tip: Robotheca's own text.
   * On a robot page, its GitHub repository (for the Issues link).
   */
  | { status: "not_in_documents"; repository: string | null }
  | ({
      status: "answered";
      /** Where to ask for the rest of a part answer. */
      repository: string | null;
    } & AnswerView);

export interface AskDeps {
  /** The models to try, in order (qwen3.6, then the fallback). */
  models: Array<{ model: string; llm: LlmProvider }>;
  /** The embedding model for the search, and its name. */
  embedding: { provider: EmbeddingProvider; model: string } | null;
  /** The ECB's rates, to compare a budget with costs in other currencies. */
  rates?: EurRates | null;
  /** Each checked piece of text as it may be shown (streaming). */
  onText?: (text: string) => void;
  /** A model failed after some text was shown: start the answer again. */
  onReset?: () => void;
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
  input: {
    userId: string;
    robotId: string | null;
    question: string;
    /** The earlier exchanges of the same chat (page and visit). */
    history?: Exchange[];
  },
  deps: AskDeps,
): Promise<AskResult> {
  const now = deps.now ?? new Date();
  const question = input.question.trim();
  const history = input.history ?? [];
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

  // A robot page: that robot's pieces, its facts always. Elsewhere, "What
  // can I build?": the catalogue only, chosen by code when the
  // conversation names a budget, a level, a 3D printer or parts, found by
  // the search otherwise. "How much does it cost?" is searched with the
  // question before it.
  const earlier = history.map((h) => h.question);
  const searched = [...earlier.slice(-1), question].join(" ");
  const wishes = input.robotId
    ? null
    : wishesOfConversation([...earlier, question]);
  const found =
    wishes && anyWish(wishes)
      ? await chosenFromCatalogue(db, wishes, deps.rates ?? null)
      : await searchPieces(db, {
          question: searched,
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
  // Nothing close on "What can I build?": no robot to recommend, the model
  // may still explain or ask a question back. A robot page always has its
  // facts.
  const chosen = found.relevant
    ? found.pieces
    : found.pieces.filter((p) => p.kind === "facts");
  // A robot page: its cost and parts count as the page shows them now
  // (current.ts, the owner, 2026-11-10), not as they were when its facts
  // piece was made.
  const current = input.robotId ? await currentFacts(db, input.robotId) : null;
  const pieces = current ? withCurrentFacts(chosen, current) : chosen;

  const documents = documentsOf(
    pieces.map((p) => ({ ...asPiece(p), robot: p.robotName })),
  );
  const givenIds = new Set(documents.map((d) => d.id));
  const messages = chatMessages({
    page: robot
      ? `the ${robot.name} robot page`
      : 'the "What can I build?" assistant (all robots)',
    question,
    documents,
    history,
  });

  // Each model in turn: a model that fails, before or after showing some
  // text, leaves the answer to the next one (the page starts it again).
  const failed: Array<{ model: string; reason: string }> = [];
  for (const { model, llm } of deps.models) {
    if (!llm.stream) {
      failed.push({ model, reason: "no streaming" });
      continue;
    }
    const stream = answerStream({
      robotPage: robot !== null,
      givenIds,
      question,
      documentText: documents.map((d) => d.text).join("\n"),
    });
    let shown = false;
    let usage: LlmUsage | null = null;
    try {
      for await (const event of llm.stream({
        task: "assistant_chat",
        system: CHAT_SYSTEM,
        messages,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        temperature: CHAT_TEMPERATURE,
        signal: deps.signal,
      })) {
        if (event.type === "usage") {
          usage = event.usage;
          continue;
        }
        const out = stream.push(event.text);
        if (out) {
          shown = true;
          deps.onText?.(out);
        }
      }
    } catch (e) {
      if (deps.signal?.aborted || !(e instanceof LlmError)) throw e;
      if (shown) deps.onReset?.();
      failed.push({ model, reason: `${e.code}: ${e.message}` });
      continue;
    }
    if (usage) {
      await recordSpend(db, {
        scope: "assistant",
        kind: "assistant.answer",
        usage: { ...usage, model },
        robotId: input.robotId ?? undefined,
      });
    }
    const end = stream.end();
    if (end.rest) deps.onText?.(end.rest);
    // An empty answer is unusable: the next model.
    if (end.status !== "not_found" && end.text === "") {
      if (shown || end.rest) deps.onReset?.();
      failed.push({ model, reason: "unusable answer" });
      continue;
    }
    // Not even a general tip: Robotheca's own friendly text.
    if (end.status === "not_found") {
      await record({
        outcome: "not_in_documents",
        notInDocuments: true,
        model,
        fallback: failed.length > 0 ? failed : undefined,
      });
      return { status: "not_in_documents", repository };
    }
    const view = chatView(question, end, pieces, model, failed, now);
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
  await record({
    outcome: "failed",
    fallback: failed.map((f) => `${f.model}: ${f.reason}`).join("; "),
  });
  return { status: "failed" };
}

/**
 * "What can I build?" with wishes: the catalogue's robots that fit them,
 * chosen by code (no vector, no cost), best first.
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
    const note = partsNote(entry, wishes);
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
            text: note ? `${row.text}\n${note}` : row.text,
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
export function chatView(
  question: string,
  end: ChatEnd,
  pieces: FoundPiece[],
  model: string,
  failed: Array<{ model: string; reason: string }>,
  now: Date,
): AnswerView {
  // The model's own "not legal advice" never stays; Robotheca's fixed one
  // goes under licence questions only.
  const licence = aboutLicence(question);
  const text = withoutOwnLegalNotice(end.text);
  const citations: Citation[] = end.sources.flatMap((id) => {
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
  // "What can I build?": a robot's link only when the answer names it
  // (the model listed all 8 robots it was given for 3 it recommended).
  const linked = citations.filter(
    (c) => c.kind !== "catalogue" || namesRobot(text, c.robotName),
  );
  const cited = linked
    .map((c) => pieces[Number(c.id.slice(1)) - 1]?.text ?? "")
    .filter(Boolean);
  const kind = end.status === "not_found" ? "answer" : end.status;
  return {
    answer: text,
    kind,
    notInDocuments: kind === "partial",
    citations: linked,
    legalNotice: licence ? LEGAL_NOTICE : null,
    warnings: warningsFor([question, text, ...cited]),
    followUps: end.followUps,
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
