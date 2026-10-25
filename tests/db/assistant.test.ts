import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { askAssistant, deleteOldQuestions } from "@/lib/assistant/ask";
import {
  type GuideText,
  indexRobot,
  type RobotForPieces,
} from "@/lib/assistant/index-robot";
import { searchPieces } from "@/lib/assistant/search";
import { LlmError } from "@/lib/llm";
import { fakeEmbedder, fakeProvider } from "@/lib/llm/fake";
import type { LlmProvider, StreamRequest } from "@/lib/llm/types";
import { createPrismaClient } from "@/lib/prisma-client";
import { TEST_DATABASE_URL } from "./setup";

// The build assistant on the database (docs/AI_ASSISTANT.md §1.2): pieces
// with vectors, the search, one question from limits to records. Free and
// offline: word-count vectors and the fixture answer
// (tests/fixtures/llm/assistant_answer.json).

const db = createPrismaClient(TEST_DATABASE_URL);
const REPO = "https://github.com/assistant-test/kiwi";
const SHA = "a".repeat(40);
const USER = "assistant-test-user";
const embedding = { provider: fakeEmbedder(), model: "fake" };

const GUIDE: GuideText[] = [
  {
    path: "README.md",
    text: [
      "# Kiwi",
      "",
      "A small rover with a Raspberry Pi 5.",
      "",
      "## Power",
      "",
      "The 12V battery feeds the lever connectors, then the 12V to 5V USB-C converter powers the Raspberry Pi 5.",
      "",
      "## Printing",
      "",
      "Print the plates in PLA at 0.2 mm layers.",
    ].join("\n"),
    language: null,
  },
];
const texts = async (_robot: RobotForPieces, paths: string[]) =>
  GUIDE.filter((g) => paths.includes(g.path));

async function robot(license = "MIT", extra: object = {}) {
  return db.robot.create({
    data: {
      slug: "assistant-test-kiwi",
      robotYaml: "test",
      name: "Kiwi",
      summary: "A small rover",
      category: "rover",
      difficulty: "beginner",
      hardwareLicense: license,
      softwareLicense: license,
      commercialUse: license === "MIT" ? "YES" : "UNKNOWN",
      sourceRepo: REPO,
      sourceRef: SHA,
      repoTree: [
        ["LICENSE", 1000],
        ["README.md", 400],
      ],
      status: "PUBLISHED",
      bomItems: {
        create: [
          { position: 1, name: "Raspberry Pi 5", quantity: 1 },
          { position: 2, name: "12V battery", quantity: 1 },
        ],
      },
      buildSteps: {
        create: [
          { position: 1, title: "Print the plates" },
          { position: 2, title: "Wire the power" },
        ],
      },
      ...extra,
    },
  });
}

const clean = async () => {
  await db.assistantQuestion.deleteMany({ where: { userId: USER } });
  await db.robot.deleteMany({ where: { sourceRepo: REPO } });
  await db.llmSpend.deleteMany({ where: { scope: "assistant" } });
};
beforeEach(async () => {
  await clean();
  await db.user.upsert({
    where: { id: USER },
    create: { id: USER, name: "Asker", email: "assistant-test@example.com" },
    update: {},
  });
});
afterAll(async () => {
  await clean();
  await db.user.deleteMany({ where: { id: USER } });
  await db.$disconnect();
});

const index = (robotId: string) =>
  indexRobot(db, robotId, {
    texts,
    embedder: embedding.provider,
    embeddingModel: "fake",
  });

describe("the pieces of a robot", () => {
  it("stores facts, steps, parts and the shown guide, each with a vector", async () => {
    const { id } = await robot();
    expect(await index(id)).toEqual({
      status: "indexed",
      pieces: 5,
      kept: 0,
      embedded: 5,
      missing: 0,
    });
    const pieces = await db.assistantPiece.findMany({
      where: { robotId: id },
      orderBy: { position: "asc" },
    });
    expect(pieces.map((p) => [p.kind, p.heading])).toEqual([
      ["facts", "About Kiwi"],
      // "What can I build?" recommends from it (2026-10-24).
      ["catalogue", "Kiwi"],
      ["facts", "Build steps of Kiwi"],
      ["parts", "Parts list, lines 1 to 2"],
      // The guide's small sections are merged into one piece.
      ["guide", "Kiwi"],
    ]);
    expect(pieces.every((p) => p.commitSha === SHA)).toBe(true);
    const [{ vectors }] = await db.$queryRaw<[{ vectors: bigint }]>`
      SELECT count(embedding) AS vectors FROM "AssistantPiece" WHERE "robotId" = ${id}`;
    expect(Number(vectors)).toBe(5);
    // The catalogue piece carries its facts for code (budget, level).
    expect(pieces[1].meta).toMatchObject({ slug: expect.any(String) });
  });

  it("keeps the vectors of unchanged pieces", async () => {
    const { id } = await robot();
    await index(id);
    expect(await index(id)).toMatchObject({ kept: 5, embedded: 0 });
  });

  it("never stores a guide the page does not show", async () => {
    const { id } = await robot("NONE");
    await index(id);
    const kinds = await db.assistantPiece.findMany({
      where: { robotId: id },
      select: { kind: true },
    });
    expect(kinds.map((k) => k.kind).sort()).toEqual(
      ["catalogue", "facts", "facts", "parts"].sort(),
    );
  });

  it("drops the pieces of a robot that is no longer published", async () => {
    const { id } = await robot();
    await index(id);
    await db.robot.update({ where: { id }, data: { status: "DRAFT" } });
    expect(await index(id)).toEqual({ status: "not_published" });
    expect(await db.assistantPiece.count({ where: { robotId: id } })).toBe(0);
  });
});

describe("the search", () => {
  it("gives the robot's facts first, then what matches", async () => {
    const { id } = await robot();
    await index(id);
    const found = await searchPieces(db, {
      question: "How is the Raspberry Pi 5 powered?",
      robotId: id,
      embedding,
    });
    expect(found.relevant).toBe(true);
    expect(found.pieces.slice(0, 2).map((p) => p.heading)).toEqual([
      "About Kiwi",
      "Build steps of Kiwi",
    ]);
    expect(found.pieces.map((p) => p.heading)).toContain("Kiwi");
    expect(found.pieces[0]).toMatchObject({
      robotSlug: "assistant-test-kiwi",
      robotName: "Kiwi",
    });
  });

  it("finds nothing relevant for an unrelated question", async () => {
    const { id } = await robot();
    await index(id);
    const found = await searchPieces(db, {
      question: "Quelle est la capitale du Japon ?",
      robotId: id,
      embedding,
    });
    expect(found.relevant).toBe(false);
  });

  it("leaves out vectors of another embedding model", async () => {
    const { id } = await robot();
    await index(id);
    const found = await searchPieces(db, {
      question: "Raspberry Pi",
      robotId: id,
      embedding: { provider: embedding.provider, model: "another-model" },
    });
    expect(found.bestDistance).toBeNull();
  });
});

describe("a question to the assistant", () => {
  const deps = (models = [{ model: "fake", llm: fakeProvider() }]) => ({
    models,
    embedding,
    now: new Date("2026-11-03T10:00:00Z"),
  });

  it("answers, keeps only given citations, and records it", async () => {
    const { id } = await robot();
    await index(id);
    const result = await askAssistant(
      db,
      {
        userId: USER,
        robotId: id,
        question: "How is the Raspberry Pi 5 powered?",
      },
      deps(),
    );
    expect(result).toMatchObject({
      status: "answered",
      model: "fake",
      fallback: [],
      legalNotice: null,
      warnings: ["battery"],
    });
    if (result.status !== "answered") return;
    expect(result.citations.map((c) => c.id)).toEqual(["D1", "D2"]);
    const saved = await db.assistantQuestion.findFirstOrThrow({
      where: { userId: USER },
    });
    expect(saved).toMatchObject({
      outcome: "answered",
      robotId: id,
      model: "fake",
      answerHash: result.answerHash,
    });
  });

  it("adds Robotheca's legal notice once to a licence answer", async () => {
    const { id } = await robot();
    await index(id);
    const result = await askAssistant(
      db,
      {
        userId: USER,
        robotId: id,
        question: "Can I sell Kiwi kits with the Raspberry Pi?",
      },
      deps(),
    );
    expect(result).toMatchObject({
      status: "answered",
      legalNotice: "This is not legal advice.",
    });
    if (result.status === "answered") {
      expect(result.answer).not.toMatch(/legal advice/);
    }
  });

  it("falls back to the second model and says which answered", async () => {
    const { id } = await robot();
    await index(id);
    const broken: LlmProvider = {
      name: "scaleway",
      extract: async () => {
        throw new Error("unused");
      },
      complete: async () => {
        throw new Error("unused");
      },
      async *stream() {
        throw new LlmError("failed", "scaleway answered 404");
      },
    };
    const result = await askAssistant(
      db,
      {
        userId: USER,
        robotId: id,
        question: "How is the Raspberry Pi 5 powered?",
      },
      deps([
        { model: "qwen3.6-35b-a3b", llm: broken },
        { model: "mistral-small-3.2-24b-instruct-2506", llm: fakeProvider() },
      ]),
    );
    expect(result).toMatchObject({
      status: "answered",
      model: "mistral-small-3.2-24b-instruct-2506",
      fallback: [
        { model: "qwen3.6-35b-a3b", reason: "failed: scaleway answered 404" },
      ],
    });
    const spent = await db.llmSpend.findMany({
      where: { scope: "assistant", kind: "assistant.answer" },
    });
    expect(spent.map((s) => s.model)).toEqual([
      "mistral-small-3.2-24b-instruct-2506",
    ]);
  });

  type Messages = StreamRequest["messages"];
  /**
   * A model that writes this text in small pieces, as a stream does, and
   * keeps the conversations it was given (the latest message last).
   */
  const scripted = (
    text: string,
    seen: Messages[] = [],
    failAfter?: number,
  ): LlmProvider => ({
    name: "scripted",
    extract: async () => {
      throw new Error("unused");
    },
    complete: async () => {
      throw new Error("unused");
    },
    async *stream(request) {
      seen.push(request.messages);
      for (let i = 0; i < text.length; i += 9) {
        if (failAfter !== undefined && i >= failAfter) {
          throw new LlmError("timeout", "no more text");
        }
        yield { type: "text", text: text.slice(i, i + 9) };
      }
      yield {
        type: "usage",
        usage: {
          provider: "scripted",
          model: "scripted",
          inputTokens: 10,
          outputTokens: 10,
        },
      };
    },
  });
  const latest = (seen: Messages[]) => seen.at(-1)?.at(-1)?.content ?? "";
  const never: LlmProvider = {
    name: "never",
    extract: async () => {
      throw new Error("a model was called");
    },
    complete: async () => {
      throw new Error("a model was called");
    },
    async *stream() {
      throw new Error("a model was called");
    },
  };

  // The owner's test, 2026-10-24: "Hi" went to the model.
  it("greets without a model, a limit or a record", async () => {
    const { id } = await robot();
    await index(id);
    const onRobot = await askAssistant(
      db,
      { userId: USER, robotId: id, question: "Hi" },
      deps([{ model: "never", llm: never }]),
    );
    expect(onRobot).toMatchObject({ status: "welcome" });
    if (onRobot.status === "welcome") {
      expect(onRobot.welcome.text).toContain("Kiwi");
      expect(onRobot.welcome.examples).toHaveLength(3);
    }
    const elsewhere = await askAssistant(
      db,
      { userId: USER, robotId: null, question: "Bonjour" },
      deps([{ model: "never", llm: never }]),
    );
    expect(elsewhere).toMatchObject({
      status: "welcome",
      welcome: { language: "fr" },
    });
    expect(await db.assistantQuestion.count({ where: { userId: USER } })).toBe(
      0,
    );
  });

  it('recommends on "What can I build?" from the catalogue only', async () => {
    const { id } = await robot();
    await index(id);
    const seen: Messages[] = [];
    const result = await askAssistant(
      db,
      {
        userId: USER,
        robotId: null,
        question: "I have a Raspberry Pi 5, what can I build?",
      },
      deps([
        {
          model: "scripted",
          llm: scripted(
            "STATUS: answer\nKiwi fits: its parts list has a Raspberry Pi 5.\nSOURCES: D1\nFOLLOW-UPS: What does Kiwi cost?",
            seen,
          ),
        },
      ]),
    );
    expect(result).toMatchObject({
      status: "answered",
      followUps: ["What does Kiwi cost?"],
    });
    if (result.status === "answered") {
      expect(result.citations).toMatchObject([
        { robotSlug: "assistant-test-kiwi", kind: "catalogue" },
      ]);
    }
    // Only catalogue pieces, never a README, with the person's parts read.
    expect(latest(seen)).toContain('kind="catalogue"');
    expect(latest(seen)).toContain(
      "raspberrypi: in its parts list (Raspberry Pi 5)",
    );
    expect(latest(seen)).not.toContain('kind="guide"');
  });

  // The owner's request (2026-10-25): "how much does it cost?" follows on.
  it("sends the earlier exchanges, and streams the answer as it is written", async () => {
    const { id } = await robot();
    await index(id);
    const seen: Messages[] = [];
    const shown: string[] = [];
    const result = await askAssistant(
      db,
      {
        userId: USER,
        robotId: id,
        question: "how much does it cost?",
        history: [
          { question: "what is this robot?", answer: "A small rover." },
        ],
      },
      {
        ...deps([
          {
            model: "scripted",
            llm: scripted(
              "STATUS: answer\nKiwi's parts list gives no prices yet. Its parts are a Raspberry Pi 5 and a 12V battery.\nSOURCES: D1",
              seen,
            ),
          },
        ]),
        onText: (text) => shown.push(text),
      },
    );
    expect(seen[0].map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    expect(seen[0][0].content).toBe("what is this robot?");
    expect(latest(seen)).toContain("Latest question: how much does it cost?");
    expect(shown.length).toBeGreaterThan(1);
    if (result.status === "answered") {
      expect(shown.join("").trim()).toBe(result.answer);
    }
  });

  it("starts again with the next model when one fails half-way", async () => {
    const { id } = await robot();
    await index(id);
    let resets = 0;
    const result = await askAssistant(
      db,
      {
        userId: USER,
        robotId: id,
        question: "How is the Raspberry Pi 5 powered?",
      },
      {
        ...deps([
          {
            model: "qwen3.6-35b-a3b",
            llm: scripted(
              "STATUS: answer\nThe Pi is powered by a converter. It is fed by the battery. More text follows here.\nSOURCES: D1",
              [],
              60,
            ),
          },
          {
            model: "mistral-small-3.2-24b-instruct-2506",
            llm: fakeProvider(),
          },
        ]),
        onReset: () => resets++,
      },
    );
    expect(resets).toBe(1);
    expect(result).toMatchObject({
      status: "answered",
      model: "mistral-small-3.2-24b-instruct-2506",
      fallback: [{ model: "qwen3.6-35b-a3b", reason: "timeout: no more text" }],
    });
  });

  it("shows Robotheca's own text when the model finds nothing", async () => {
    const { id } = await robot();
    await index(id);
    const result = await askAssistant(
      db,
      {
        userId: USER,
        robotId: id,
        question: "How is the Raspberry Pi 5 powered?",
      },
      deps([
        {
          model: "scripted",
          llm: scripted(
            "STATUS: not_found\nThe provided documents do not say.\nSOURCES: none",
          ),
        },
      ]),
    );
    expect(result).toEqual({ status: "not_in_documents", repository: REPO });
  });

  it("leaves an answer that leaks its fields for the next model", async () => {
    const { id } = await robot();
    await index(id);
    const result = await askAssistant(
      db,
      {
        userId: USER,
        robotId: id,
        question: "How is the Raspberry Pi 5 powered?",
      },
      deps([
        {
          model: "qwen3.6-35b-a3b",
          llm: scripted(
            "STATUS: answer\nCheck the Robotheca website, as the guidelines say.\nSOURCES: D1",
          ),
        },
        { model: "mistral-small-3.2-24b-instruct-2506", llm: fakeProvider() },
      ]),
    );
    expect(result).toMatchObject({
      status: "answered",
      model: "mistral-small-3.2-24b-instruct-2506",
      fallback: [{ model: "qwen3.6-35b-a3b", reason: "unusable answer" }],
    });
  });

  // A general question ("what is PID?") may get a general tip
  // (2026-10-25): the model is asked even when no guide part matches, with
  // the robot's facts only.
  it("asks the model with the robot's facts when nothing matches", async () => {
    const { id } = await robot();
    await index(id);
    const seen: Messages[] = [];
    expect(
      await askAssistant(
        db,
        {
          userId: USER,
          robotId: id,
          question: "Quelle est la capitale du Japon ?",
        },
        deps([
          {
            model: "scripted",
            llm: scripted("STATUS: not_found\nSOURCES: none", seen),
          },
        ]),
      ),
    ).toEqual({ status: "not_in_documents", repository: REPO });
    expect(latest(seen)).toContain('kind="facts"');
    expect(latest(seen)).not.toContain('kind="guide"');
  });

  it("stops at the daily limit, and refuses empty and long questions", async () => {
    const { id } = await robot();
    await db.assistantQuestion.createMany({
      data: Array.from({ length: 20 }, () => ({
        userId: USER,
        robotId: id,
        question: "q",
        outcome: "answered",
        createdAt: new Date("2026-11-03T08:00:00Z"),
      })),
    });
    expect(
      await askAssistant(
        db,
        { userId: USER, robotId: id, question: "One more?" },
        deps(),
      ),
    ).toEqual({
      status: "daily_limit",
      resetsAt: new Date("2026-11-04T00:00:00Z"),
    });
    expect(
      await askAssistant(
        db,
        { userId: USER, robotId: id, question: "  " },
        deps(),
      ),
    ).toEqual({ status: "empty" });
    expect(
      await askAssistant(
        db,
        { userId: USER, robotId: id, question: "x".repeat(501) },
        deps(),
      ),
    ).toEqual({ status: "too_long" });
  });

  it("rests when the month's budget is spent", async () => {
    const { id } = await robot();
    await db.llmSpend.create({
      data: {
        scope: "assistant",
        kind: "assistant.answer",
        model: "qwen3.6-35b-a3b",
        inputTokens: 1,
        outputTokens: 1,
        amount: 20,
        currency: "EUR",
        createdAt: new Date("2026-11-02T00:00:00Z"),
      },
    });
    expect(
      await askAssistant(
        db,
        { userId: USER, robotId: id, question: "How is the Pi powered?" },
        deps(),
      ),
    ).toEqual({
      status: "budget",
      resetsAt: new Date("2026-12-01T00:00:00Z"),
    });
  });

  it("deletes questions after 30 days", async () => {
    await db.assistantQuestion.createMany({
      data: [
        {
          userId: USER,
          question: "old",
          outcome: "answered",
          createdAt: new Date("2026-10-01T00:00:00Z"),
        },
        {
          userId: USER,
          question: "recent",
          outcome: "answered",
          createdAt: new Date("2026-10-20T00:00:00Z"),
        },
      ],
    });
    await deleteOldQuestions(db, new Date("2026-11-03T00:00:00Z"));
    const left = await db.assistantQuestion.findMany({
      where: { userId: USER },
      select: { question: true },
    });
    expect(left).toEqual([{ question: "recent" }]);
  });
});
