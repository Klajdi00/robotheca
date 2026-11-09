import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { costOf } from "./prices";
import type { LlmUsage } from "./types";

// What the model costs Robotheca (Phase 7). Robotheca's survey batch (its
// imports and the robots they publish) has its own daily limit and a budget
// in dollars; public imports keep their own limits and never share the
// batch's; the build assistant has a monthly budget in euros
// (docs/AI_ASSISTANT.md §1.8). Every paid call is recorded in LlmSpend, in
// the provider's own currency: budgets are per currency, never converted.

export type SpendScope = "batch" | "public" | "assistant";
export type SpendKind =
  | "import.prefill"
  | "robot.facts"
  | "robot.translation"
  | "software.summary"
  | "search.line"
  | "search.check"
  | "assistant.answer"
  | "assistant.embed"
  | "guide.write"
  | "guide.check";

const DAY = 24 * 60 * 60 * 1000;

const positive = (name: string, fallback: number) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

/** Imports and robot descriptions of the batch per day, each (ROBOTHECA_BATCH_PER_DAY). */
export const batchPerDay = () =>
  Math.floor(positive("ROBOTHECA_BATCH_PER_DAY", 200));

/** What the batch may spend in all, in US dollars (BATCH_BUDGET_USD). */
export const batchBudgetUsd = () => positive("BATCH_BUDGET_USD", 5);

export async function recordSpend(
  db: PrismaClient | Prisma.TransactionClient,
  entry: {
    scope: SpendScope;
    kind: SpendKind;
    usage: LlmUsage;
    robotId?: string;
    importJobId?: string;
  },
) {
  const { usage } = entry;
  if (usage.inputTokens === 0 && usage.outputTokens === 0) return;
  const { amount, currency } = costOf(usage);
  await db.llmSpend.create({
    data: {
      scope: entry.scope,
      kind: entry.kind,
      robotId: entry.robotId ?? null,
      importJobId: entry.importJobId ?? null,
      model: usage.model,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      amount,
      currency,
      usd: currency === "USD" ? amount : null,
    },
  });
}

/** Dollars the batch has spent so far. */
export async function batchSpentUsd(db: PrismaClient): Promise<number> {
  const { _sum } = await db.llmSpend.aggregate({
    where: { scope: "batch", currency: "USD" },
    _sum: { amount: true },
  });
  return _sum.amount ?? 0;
}

/**
 * What the assistant may spend in a calendar month, in euros
 * (ASSISTANT_BUDGET_EUR): €7 unless set, the owner's cap for opening it to
 * signed-in users (B10, 2026-11-08). deploy/watch.sh alerts at 80% of it.
 */
export const assistantBudgetEur = () => positive("ASSISTANT_BUDGET_EUR", 7);

/** The first instant of `now`'s month, in UTC. */
export function monthStart(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

/** Euros the assistant has spent this calendar month (UTC). */
export async function assistantSpentEur(
  db: PrismaClient,
  now = new Date(),
): Promise<number> {
  const { _sum } = await db.llmSpend.aggregate({
    where: {
      scope: "assistant",
      currency: "EUR",
      createdAt: { gte: monthStart(now) },
    },
    _sum: { amount: true },
  });
  return _sum.amount ?? 0;
}

/**
 * Whether the assistant may call the model: under this month's budget. At
 * the cap it rests until the first of next month (§1.8).
 */
export async function assistantWithinBudget(
  db: PrismaClient,
  now = new Date(),
): Promise<boolean> {
  return (await assistantSpentEur(db, now)) < assistantBudgetEur();
}

/** Whether the batch may still call the model: under its budget. */
export async function batchWithinBudget(db: PrismaClient): Promise<boolean> {
  return (await batchSpentUsd(db)) < batchBudgetUsd();
}

export const since24h = (now = Date.now()) => new Date(now - DAY);
