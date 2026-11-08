import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { createPrismaClient } from "@/lib/prisma-client";
import { pasteLinks } from "@/lib/scout/paste";
import { runJob } from "@/worker/loop";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// The owner's paste box (BUILD_PLAN 2c): new GitHub repositories into the
// survey queue as "paste-YYYY-MM-DD", read by the worker (scout.read) like
// scout finds; x.com links set aside, never opened. Fixture repository:
// tests/fixtures/github/scout-org/new-arm.

const db = createPrismaClient(TEST_DATABASE_URL);
const NOW = new Date("2026-11-08T15:00:00Z");
const ARM = "https://github.com/scout-org/new-arm";
const QUEUED = "https://github.com/scout-org/in-queue";

async function clean() {
  await db.candidate.deleteMany({
    where: { url: { in: [ARM, QUEUED] } },
  });
  await db.processingJob.deleteMany({ where: { kind: "scout.read" } });
}
beforeEach(async () => {
  await clean();
  await db.candidate.create({
    data: {
      survey: "scout-2026-11-07",
      url: QUEUED,
      platform: "github",
      name: "in-queue",
    },
  });
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("the owner's paste box", () => {
  it("adds new repositories, reports known ones, sets x.com aside, and the worker reads them", async () => {
    const outcome = await pasteLinks(
      db,
      `https://x.com/someone/status/1\n${ARM}\n${QUEUED}`,
      NOW,
    );
    expect(outcome).toEqual({
      survey: "paste-2026-11-08",
      added: [ARM],
      known: [{ url: QUEUED, why: "in_queue" }],
      setAside: [{ link: "https://x.com/someone/status/1", reason: "x" }],
      tooMany: 0,
    });
    const row = await db.candidate.findUniqueOrThrow({ where: { url: ARM } });
    expect(row).toMatchObject({
      survey: "paste-2026-11-08",
      notes: "Pasted by the owner on 2026-11-08.",
      license: null,
    });

    const job = await db.processingJob.findFirstOrThrow({
      where: { kind: "scout.read" },
    });
    expect(job.input).toEqual({ urls: [ARM] });
    await runJob(
      { db, reader: fixtureReader(), llm: null, run: childRunner },
      { id: job.id, kind: job.kind, input: job.input, attempts: 1 },
    );
    const read = await db.candidate.findUniqueOrThrow({ where: { url: ARM } });
    expect(read.license).toMatch(/Non-commercial$/);
    expect(read.notes).toMatch(/^Pasted by the owner on 2026-11-08\. Read at /);
  }, 120_000);

  it("queues nothing when nothing is new", async () => {
    const outcome = await pasteLinks(db, `${QUEUED}`, NOW);
    expect(outcome.added).toEqual([]);
    expect(
      await db.processingJob.count({ where: { kind: "scout.read" } }),
    ).toBe(0);
  });
});
