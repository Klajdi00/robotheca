import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { costUsd } from "./prices";
import type { LlmUsage } from "./types";

// What the model costs Robotheca (Phase 7). Robotheca's survey batch (its
// imports and the robots they publish) has its own daily limit and a budget
// in dollars; public imports keep their own limits and never share the
// batch's. Every paid call is recorded in LlmSpend.

export type SpendScope = "batch" | "public";
export type SpendKind =
  | "import.prefill"
  | "robot.facts"
  | "robot.translation"
  | "software.summary"
  | "search.line"
  | "search.check";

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
  await db.llmSpend.create({
    data: {
      scope: entry.scope,
      kind: entry.kind,
      robotId: entry.robotId ?? null,
      importJobId: entry.importJobId ?? null,
      model: usage.model,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      usd: costUsd(usage),
    },
  });
}

/** Dollars the batch has spent so far. */
export async function batchSpentUsd(db: PrismaClient): Promise<number> {
  const { _sum } = await db.llmSpend.aggregate({
    where: { scope: "batch" },
    _sum: { usd: true },
  });
  return _sum.usd ?? 0;
}

/** Whether the batch may still call the model: under its budget. */
export async function batchWithinBudget(db: PrismaClient): Promise<boolean> {
  return (await batchSpentUsd(db)) < batchBudgetUsd();
}

export const since24h = (now = Date.now()) => new Date(now - DAY);
