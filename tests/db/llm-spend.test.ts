import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  assistantSpentEur,
  assistantWithinBudget,
  batchSpentUsd,
  recordSpend,
} from "@/lib/llm/spend";
import { createPrismaClient } from "@/lib/prisma-client";
import { TEST_DATABASE_URL } from "./setup";

// The spending record in the provider's own currency (the owner's decision
// 5, 2026-10-16), and the assistant's monthly budget in euros.

const db = createPrismaClient(TEST_DATABASE_URL);
const MODELS = ["qwen3.6-35b-a3b", "llm-spend-test"];
const clean = () =>
  db.llmSpend.deleteMany({ where: { model: { in: MODELS } } });

beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("the spending record", () => {
  it("writes euros for Scaleway and leaves the dollar column empty", async () => {
    await recordSpend(db, {
      scope: "assistant",
      kind: "assistant.answer",
      usage: {
        provider: "scaleway",
        model: "qwen3.6-35b-a3b",
        inputTokens: 1_000_000,
        outputTokens: 0,
      },
    });
    const row = await db.llmSpend.findFirstOrThrow({
      where: { model: "qwen3.6-35b-a3b" },
    });
    expect(row).toMatchObject({ amount: 0.25, currency: "EUR", usd: null });
  });

  it("keeps euros out of the batch's dollars", async () => {
    const before = await batchSpentUsd(db);
    await db.llmSpend.create({
      data: {
        scope: "batch",
        kind: "robot.facts",
        model: "llm-spend-test",
        inputTokens: 1,
        outputTokens: 1,
        amount: 3,
        currency: "EUR",
      },
    });
    expect(await batchSpentUsd(db)).toBe(before);
  });

  it("counts the assistant's euros of the current month only", async () => {
    const now = new Date("2026-11-15T12:00:00Z");
    const row = (amount: number, createdAt: string) => ({
      scope: "assistant",
      kind: "assistant.answer",
      model: "llm-spend-test",
      inputTokens: 1,
      outputTokens: 1,
      amount,
      currency: "EUR",
      createdAt: new Date(createdAt),
    });
    await db.llmSpend.createMany({
      data: [
        row(4, "2026-10-31T23:59:59Z"),
        row(2, "2026-11-01T00:00:00Z"),
        row(3, "2026-11-14T08:00:00Z"),
      ],
    });
    expect(await assistantSpentEur(db, now)).toBe(5);
    expect(await assistantWithinBudget(db, now)).toBe(true);
    await db.llmSpend.create({ data: row(2, "2026-11-15T09:00:00Z") });
    // €7 reached (the default cap, B10): the assistant rests until December.
    expect(await assistantWithinBudget(db, now)).toBe(false);
  });
});
