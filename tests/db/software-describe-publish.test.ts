import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { LlmProvider } from "@/lib/llm";
import { createPrismaClient } from "@/lib/prisma-client";
import { repoTree } from "@/lib/robots/executables";
import {
  describeSoftware,
  undescribedSoftwareIds,
} from "@/lib/software/describe";
import { publishSoftware, REVIEW_AGENT } from "@/lib/software/publish";
import type { SoftwareSource } from "@/lib/software/source";
import { TEST_DATABASE_URL } from "./setup";

// Phase 10, steps 7 and 8: a checked entry is described from its README
// (the answer checked, the spend recorded), kept as it is afterwards, and
// published by the review agent only once ready.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "describe-test-tool";
const SHA = "b".repeat(40);
const README =
  "# Tool\nA motion planning library for robot arms. Needs Ubuntu 24.04.\n";
let id = "";

const source: SoftwareSource = {
  async repo() {
    return {
      archived: false,
      defaultBranch: "main",
      stars: 10,
      homepage: "https://tool.example.org",
    };
  },
  async head() {
    return { sha: SHA, date: null };
  },
  async latestRelease() {
    return null;
  },
  async tree() {
    return repoTree([
      { path: "README.md", size: README.length, mode: "100644" },
    ]);
  },
  async file() {
    return new TextEncoder().encode(README);
  },
};

let calls = 0;
const llm = {
  async extract() {
    calls++;
    return {
      json: {
        summary: "A motion planning library for robot arms.",
        points: ["Plans motions for robot arms.", "Plans 500 paths a second."],
        hardware: "Ubuntu 24.04.",
      },
      usage: {
        model: "claude-haiku-5-5",
        inputTokens: 1000,
        outputTokens: 100,
      },
    };
  },
} as unknown as LlmProvider;

const clean = async () => {
  await db.software.deleteMany({ where: { slug: SLUG } });
  await db.llmSpend.deleteMany({ where: { kind: "software.summary" } });
};
beforeAll(async () => {
  await clean();
  id = (
    await db.software.create({
      data: {
        slug: SLUG,
        name: "Describe test tool",
        category: "ARMS_INDUSTRY",
        type: "LIBRARY",
        sourceUrl: "https://github.com/example/describe-test-tool",
        platform: "GITHUB",
        sourceRef: SHA,
        codeLicense: "BSD-3-Clause",
        commercialUse: "YES",
        licenseSources: { problem: null, conflict: null },
      },
    })
  ).id;
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("describing and publishing a catalogue entry", () => {
  it("not ready without a description or a difficulty", async () => {
    expect(await publishSoftware(db, SLUG, REVIEW_AGENT)).toEqual({
      published: false,
      blockers: ["no description yet", "no difficulty chosen"],
    });
  });

  it("describes from the README, checked, with the spend recorded", async () => {
    expect(await describeSoftware({ db, source, llm }, id)).toBe("described");
    const row = await db.software.findUniqueOrThrow({ where: { id } });
    expect(row.summary).toBe("A motion planning library for robot arms.");
    expect(row.about).toMatchObject({
      // "500 paths a second" is not in the README: left out.
      points: ["Plans motions for robot arms."],
      hardware: "Ubuntu 24.04.",
      howToStart: {
        url: "https://tool.example.org",
        label: "The project's website",
      },
      from: { path: "README.md", commit: SHA },
      dropped: 1,
    });
    expect(
      await db.llmSpend.count({ where: { kind: "software.summary" } }),
    ).toBe(1);
  });

  it("keeps a description it already has (a person may have reviewed it)", async () => {
    expect(await describeSoftware({ db, source, llm }, id)).toBe("up_to_date");
    expect(calls).toBe(1);
  });

  it("the review agent publishes it once ready", async () => {
    await db.software.update({
      where: { id },
      data: { difficulty: "INTERMEDIATE" },
    });
    const now = new Date("2026-10-17T09:00:00Z");
    expect(
      await publishSoftware(db, SLUG, REVIEW_AGENT, new Set(), now),
    ).toEqual({
      published: true,
      blockers: [],
    });
    expect(
      await db.software.findUniqueOrThrow({ where: { id } }),
    ).toMatchObject({
      status: "PUBLISHED",
      publishedAt: now,
      publishedBy: "review-agent",
    });
  });
});

// 2026-11-04: an entry tried in the last week without a summary waits, so
// the hourly queue reaches the others.
describe("the describe queue", () => {
  it("skips an entry tried in the last week, whatever its place", async () => {
    const entry = await db.software.create({
      data: {
        slug: "describe-test-queue",
        name: "Describe queue test",
        category: "ARMS_INDUSTRY",
        type: "LIBRARY",
        sourceUrl: "https://github.com/example/describe-test-queue",
        platform: "GITHUB",
        sourceRef: SHA,
      },
    });
    try {
      expect(await undescribedSoftwareIds(db, 1000)).toContain(entry.id);
      const job = await db.processingJob.create({
        data: {
          kind: "software.describe",
          input: { softwareId: entry.id },
          status: "DONE",
        },
      });
      expect(await undescribedSoftwareIds(db, 1000)).not.toContain(entry.id);
      await db.processingJob.delete({ where: { id: job.id } });
    } finally {
      await db.software.delete({ where: { id: entry.id } });
    }
  });
});
