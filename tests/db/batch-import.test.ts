import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import {
  type BatchNotes,
  decideJob,
  publishAsRobotheca,
  renderReport,
  runBatch,
} from "@/lib/import/batch";
import { startReread } from "@/lib/import/reread";
import type { WorkerDeps } from "@/lib/import/jobs";
import { ROBOTHECA_USER } from "@/lib/import/robotheca-user";
import type { SurveyEntry } from "@/lib/import/survey";
import { fakeProvider } from "@/lib/llm/fake";
import { createPrismaClient } from "@/lib/prisma-client";
import { drainQueue } from "@/worker/loop";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// `npm run batch:import` (docs/IMPORT_PLAN.md §3 item 1) on the GitHub
// fixtures in tests/fixtures/github/batch-org: the worker is the test
// itself (drainQueue). desk-arm and nc-rover pass every check; esc-board is
// a board, readme-mit's README names another license than its file,
// archived-dog is archived, gone does not exist; known-arm is already on
// Robotheca and elsewhere-arm belongs to another survey.

const db = createPrismaClient(TEST_DATABASE_URL);
const deps: WorkerDeps = {
  db,
  reader: fixtureReader(),
  llm: fakeProvider(),
  run: childRunner,
};
const ID = "test-batch-import";
const OTHER = "test-batch-other";
const ORG = "https://github.com/batch-org/";
const repo = (name: string) => `${ORG}${name}`;

const entries: SurveyEntry[] = [
  "desk-arm",
  "nc-rover",
  "esc-board",
  "readme-mit",
  "archived-dog",
  "gone",
  "known-arm",
  "elsewhere-arm",
].map((name) => ({
  name: `Batch ${name}`,
  url: repo(name),
  platform: "github",
  // The fake AI says "arm" and "Readme Arm" for every robot: the batch
  // file's type and tidied name win.
  category: name === "nc-rover" ? "rover" : "arm",
  ...(name === "nc-rover" && { card_name: "NC Rover" }),
  status: "unclear",
}));
entries.push({
  name: "Not on GitHub",
  url: "https://gitee.com/someone/robot",
  platform: "gitee",
});

const drain = async () => {
  await drainQueue(deps);
  return { done: true };
};

async function clean() {
  const jobs = await db.importJob.findMany({
    where: { repoUrl: { startsWith: ORG } },
    select: { id: true },
  });
  const robots = await db.robot.findMany({
    where: { sourceRepo: { startsWith: ORG } },
    select: { id: true },
  });
  await db.llmSpend.deleteMany({
    where: {
      OR: [
        { importJobId: { in: jobs.map((j) => j.id) } },
        { robotId: { in: robots.map((r) => r.id) } },
      ],
    },
  });
  await db.robot.deleteMany({ where: { sourceRepo: { startsWith: ORG } } });
  await db.candidate.deleteMany({
    where: {
      OR: [{ survey: { in: [ID, OTHER] } }, { url: { startsWith: ORG } }],
    },
  });
  await db.importJob.deleteMany({ where: { repoUrl: { startsWith: ORG } } });
}

beforeAll(async () => {
  await clean();
  // Already on Robotheca, and already a candidate of another survey.
  await db.robot.create({
    data: {
      slug: "batch-known-arm",
      robotYaml: "",
      name: "Known arm",
      summary: "Already on Robotheca.",
      category: "arm",
      difficulty: "beginner",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: repo("known-arm"),
      sourceRef: "f".repeat(40),
    },
  });
  await db.candidate.create({
    data: {
      survey: OTHER,
      url: repo("elsewhere-arm"),
      platform: "github",
      name: "Elsewhere arm",
    },
  });
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("a batch import", { timeout: 120_000 }, () => {
  it("a dry run decides without publishing anything", async () => {
    const report = await runBatch(deps, {
      id: ID,
      entries,
      publish: false,
      seed: 7,
      wait: drain,
    });
    expect(report).toMatchObject({
      candidates: 8,
      otherPlatforms: 1,
      queued: 6,
      published: [],
    });
    expect(report.wouldPublish.map((r) => r.repo).sort()).toEqual([
      "batch-org/desk-arm",
      "batch-org/nc-rover",
    ]);
    expect(
      report.wouldPublish.find((r) => r.repo === "batch-org/nc-rover"),
    ).toMatchObject({ commercialUse: "NO", category: "rover" });
    expect(Object.fromEntries(report.review.map((r) => [r.repo, r]))).toEqual({
      "batch-org/esc-board": expect.objectContaining({
        module: true,
        reasons: [
          expect.stringMatching(
            /^looks like a board or module: the name “esc-board” says “esc”/,
          ),
        ],
      }),
      "batch-org/readme-mit": expect.objectContaining({
        reasons: ["README says MIT, the license file says CERN-OHL-S-2.0"],
      }),
      "batch-org/archived-dog": expect.objectContaining({
        reasons: ["archived on GitHub"],
      }),
    });
    expect(report.failed).toEqual([
      expect.objectContaining({ repo: "batch-org/gone", error: "not_found" }),
    ]);
    expect(report.known.map((r) => [r.repo, r.reasons[0]]).sort()).toEqual([
      [
        "batch-org/elsewhere-arm",
        `already a candidate of the survey “${OTHER}”`,
      ],
      ["batch-org/known-arm", "already on Robotheca"],
    ]);
    // Nothing published, nothing written on the imports.
    expect(
      await db.robot.count({
        where: {
          sourceRepo: { startsWith: ORG },
          slug: { not: "batch-known-arm" },
        },
      }),
    ).toBe(0);
    const board = await db.importJob.findFirstOrThrow({
      where: { repoUrl: repo("esc-board") },
    });
    expect(board.labels).not.toContain("module");
    // The other survey keeps its candidate.
    expect(
      await db.candidate.findUniqueOrThrow({
        where: { url: repo("elsewhere-arm") },
      }),
    ).toMatchObject({ survey: OTHER, status: "NEW" });
  });

  it("with the review agent, an archived robot would be published as end of life", async () => {
    const report = await runBatch(deps, {
      id: ID,
      entries,
      publish: false,
      agent: true,
      seed: 7,
      wait: drain,
    });
    expect(report.wouldPublish.map((r) => r.repo).sort()).toEqual([
      "batch-org/archived-dog",
      "batch-org/desk-arm",
      "batch-org/nc-rover",
    ]);
    // Everything else still waits for a person.
    expect(report.review.map((r) => r.repo).sort()).toEqual([
      "batch-org/esc-board",
      "batch-org/readme-mit",
    ]);
  });

  it("a robot the batch file sends to review is never published", async () => {
    // Batch 2 (2026-10-16): the lead held four robots that pass every check.
    const held = entries.map((e) =>
      e.url === repo("desk-arm")
        ? { ...e, review: "SolidWorks files only, no parts list" }
        : e,
    );
    const report = await runBatch(deps, {
      id: ID,
      entries: held,
      publish: false,
      seed: 7,
      wait: drain,
    });
    expect(report.wouldPublish.map((r) => r.repo)).toEqual([
      "batch-org/nc-rover",
    ]);
    expect(
      report.review.find((r) => r.repo === "batch-org/desk-arm"),
    ).toMatchObject({
      reasons: [
        "held for review by the batch file: SolidWorks files only, no parts list",
      ],
    });
  });

  it("--publish publishes what passes every check, as Robotheca", async () => {
    const report = await runBatch(deps, {
      id: ID,
      entries,
      publish: true,
      seed: 7,
      wait: drain,
    });
    // Nothing new to queue: the same imports, decided again.
    expect(report.queued).toBe(0);
    expect(report.published.map((p) => p.repo).sort()).toEqual([
      "batch-org/desk-arm",
      "batch-org/nc-rover",
    ]);
    const byRepo = Object.fromEntries(report.published.map((p) => [p.repo, p]));
    expect(byRepo["batch-org/desk-arm"]).toMatchObject({
      hardware: "MIT",
      software: "MIT",
      commercialUse: "YES",
      photo: "shown",
      automatic: true,
    });
    expect(byRepo["batch-org/nc-rover"]).toMatchObject({
      hardware: "CC-BY-NC-SA-4.0",
      commercialUse: "NO",
      // Photos are shown only when commercial use is allowed.
      photo: "withheld",
      automatic: true,
    });
    expect(byRepo["batch-org/desk-arm"].scoreLabel).toBeTruthy();
    expect(report.review.map((r) => r.repo).sort()).toEqual([
      "batch-org/archived-dog",
      "batch-org/esc-board",
      "batch-org/readme-mit",
    ]);

    // Published the way the admin's Publish does, reviewed by Robotheca.
    const robot = await db.robot.findFirstOrThrow({
      where: { sourceRepo: repo("desk-arm") },
    });
    expect(robot).toMatchObject({
      status: "PUBLISHED",
      addedVia: "SUGGESTION",
      suggestedById: ROBOTHECA_USER.id,
    });
    expect(
      await db.importJob.findFirstOrThrow({
        where: { repoUrl: repo("desk-arm") },
      }),
    ).toMatchObject({ status: "PUBLISHED", reviewedById: ROBOTHECA_USER.id });
    // The batch file's type and tidied name, not the AI's.
    expect(
      await db.robot.findFirstOrThrow({
        where: { sourceRepo: repo("nc-rover") },
      }),
    ).toMatchObject({ category: "rover", name: "NC Rover", slug: "nc-rover" });
    expect(robot.category).toBe("arm");
    expect(
      await db.candidate.findUniqueOrThrow({
        where: { url: repo("desk-arm") },
      }),
    ).toMatchObject({ status: "IMPORTED" });

    // The others wait for an admin, with their reasons and the label.
    const board = await db.importJob.findFirstOrThrow({
      where: { repoUrl: repo("esc-board") },
    });
    expect(board.status).toBe("SUBMITTED");
    expect(board.labels).toContain("module");
    expect((board.errors as unknown as BatchNotes).batchReview?.[0]).toMatch(
      /^looks like a board or module/,
    );
    expect(
      await db.candidate.findUniqueOrThrow({
        where: { url: repo("esc-board") },
      }),
    ).toMatchObject({ status: "QUEUED" });

    // The sample: every published robot (fewer than 5), the seed stated.
    expect(report.sample.map((s) => s.repo).sort()).toEqual([
      "batch-org/desk-arm",
      "batch-org/nc-rover",
    ]);
    // The fill-ins were recorded against the batch (the fake model is free).
    expect(report.cost.usd).toBe(0);
    const text = renderReport(report, {
      file: `docs/batches/${ID}.json`,
      github: { calls: null, note: "not measured" },
    });
    expect(text).toContain(
      "| Published | 2 (2 by Robotheca's checks, 0 by an admin) |",
    );
    expect(text).toContain("Seed **7**");
    expect(text).toContain("(`module`)");
  });

  it("running it again changes nothing", async () => {
    const report = await runBatch(deps, {
      id: ID,
      entries,
      publish: true,
      seed: 7,
      wait: drain,
    });
    expect(report.queued).toBe(0);
    expect(report.published).toHaveLength(2);
    expect(report.review).toHaveLength(3);
    expect(
      await db.robot.count({ where: { sourceRepo: { startsWith: ORG } } }),
    ).toBe(3);
  });

  it("--read-again reads again the imports that failed or ended incomplete", async () => {
    const analyses = () =>
      db.processingJob.count({ where: { kind: "import.analyse" } });
    const before = await analyses();
    const report = await runBatch(deps, {
      id: ID,
      entries,
      publish: false,
      readAgain: true,
      seed: 7,
      wait: drain,
    });
    expect(report.queued).toBe(0);
    // At least "gone" (FAILED) went back to the worker; nothing published.
    expect(await analyses()).toBeGreaterThan(before);
    expect(report.notes.join(" ")).toMatch(/read again/);
    expect(
      await db.robot.count({ where: { sourceRepo: { startsWith: ORG } } }),
    ).toBe(3);
  });

  // A robot Robotheca published, read again at a newer commit (the owner,
  // 2026-11-06: Asimov 1; scripts/robot-reread.ts).
  it("a published robot is read again as Robotheca and updated, keeping its page", async () => {
    const robot = await db.robot.findFirstOrThrow({
      where: { sourceRepo: repo("desk-arm") },
    });
    expect(robot.ownerId).toBeNull();
    const started = await startReread(deps, robot.slug);
    expect(started).toMatchObject({ ok: true });
    await drainQueue(deps);
    const job = await db.importJob.findUniqueOrThrow({
      where: { id: (started as { jobId: string }).jobId },
    });
    expect(job).toMatchObject({
      status: "ANALYSED",
      kind: "SUGGESTION",
      robotId: robot.id,
      userId: ROBOTHECA_USER.id,
    });
    // The card starts from the page.
    expect((job.prefill as { name?: string }).name).toBe(robot.name);
    expect(decideJob({ ...job, status: "SUBMITTED" }).outcome).toBe("publish");
    expect(await publishAsRobotheca(deps, job)).toEqual([]);
    await drainQueue(deps);
    expect(
      (await db.importJob.findUniqueOrThrow({ where: { id: job.id } })).status,
    ).toBe("PUBLISHED");
    const after = await db.robot.findMany({
      where: { sourceRepo: repo("desk-arm") },
    });
    expect(after.map((r) => [r.slug, r.id, r.ownerId])).toEqual([
      [robot.slug, robot.id, null],
    ]);
  });

  it("a creator's own robot or a missing one is never read again as Robotheca", async () => {
    expect(await startReread(deps, "no-such-robot")).toEqual({
      ok: false,
      error: "not_found",
    });
    const robot = await db.robot.findFirstOrThrow({
      where: { sourceRepo: repo("nc-rover") },
    });
    await db.robot.update({
      where: { id: robot.id },
      data: { ownerId: ROBOTHECA_USER.id },
    });
    try {
      expect(await startReread(deps, robot.slug)).toEqual({
        ok: false,
        error: "has_owner",
      });
    } finally {
      await db.robot.update({
        where: { id: robot.id },
        data: { ownerId: null },
      });
    }
  });
});
