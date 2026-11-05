import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import type { WorkerDeps } from "@/lib/import/jobs";
import { ROBOTHECA_USER } from "@/lib/import/robotheca-user";
import { readLicenseByHand } from "@/lib/import/custom-license";
import { readStandardLicense } from "@/lib/import/standard-license";
import { approveSuggestion, type Actor } from "@/lib/import/service";
import {
  candidateLabels,
  importCandidates,
  publishStarted,
  readCandidatesAgain,
  skipCandidates,
} from "@/lib/import/survey";
import { fakeProvider } from "@/lib/llm/fake";
import { createPrismaClient } from "@/lib/prisma-client";
import { drainQueue } from "@/worker/loop";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// Phase 7: importing a survey's projects, suggested by Robotheca. The
// fixture repository dave/no-license has no license file: it is published
// as "No license" (NONE), with the labels the survey gave it.

const db = createPrismaClient(TEST_DATABASE_URL);
const deps: WorkerDeps = {
  db,
  reader: fixtureReader(),
  llm: fakeProvider(),
  run: childRunner,
};
const REPO = "https://github.com/dave/no-license";
const admin: Actor = { id: "test-survey-admin", githubId: "9999", admin: true };

async function clean() {
  await db.robot.deleteMany({ where: { sourceRepo: REPO } });
  await db.candidate.deleteMany({ where: { url: REPO } });
  await db.importJob.deleteMany({ where: { userId: ROBOTHECA_USER.id } });
  await db.user.deleteMany({ where: { id: admin.id } });
  await db.processingJob.deleteMany({});
}

beforeAll(async () => {
  await clean();
  await db.user.create({
    data: {
      id: admin.id,
      name: "admin",
      email: "survey-admin@example.com",
      githubId: "9999",
    },
  });
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("labels from the survey", () => {
  it("work in progress and competition robots", () => {
    expect(
      candidateLabels({
        name: "SJTU RM2021 hero robot",
        progress: "wip",
        summary: "RoboMaster hero",
        notes: null,
      }),
    ).toEqual(["work_in_progress", "competition"]);
    expect(
      candidateLabels({
        name: "Desk arm",
        progress: "finished",
        summary: null,
        notes: null,
      }),
    ).toEqual([]);
  });
});

describe("importing survey candidates", { timeout: 60_000 }, () => {
  it("only an admin starts imports", async () => {
    expect(
      await importCandidates(db, { ...admin, admin: false }, ["x"]),
    ).toEqual({ error: "not_allowed" });
  });

  it("an unlicensed project goes to review as No license, then is published", async () => {
    const candidate = await db.candidate.create({
      data: {
        survey: "test",
        url: REPO,
        platform: "github",
        name: "No-license walker",
        progress: "wip",
      },
    });
    expect(await importCandidates(db, admin, [candidate.id])).toEqual({
      queued: 1,
      alreadyThere: 0,
      invalid: 0,
    });
    await drainQueue(deps);

    const job = await db.importJob.findFirstOrThrow({
      where: { userId: ROBOTHECA_USER.id, repoUrl: REPO },
    });
    expect(job).toMatchObject({
      status: "SUBMITTED",
      kind: "SUGGESTION",
      labels: ["work_in_progress"],
    });
    expect((job.prefill as { license: unknown }).license).toEqual({
      hardware: "NONE",
      software: "NONE",
    });

    expect(await approveSuggestion(deps, admin, job.id)).toEqual({ ok: true });
    await drainQueue(deps);
    const robot = await db.robot.findFirstOrThrow({
      where: { sourceRepo: REPO },
    });
    expect(robot).toMatchObject({
      hardwareLicense: "NONE",
      softwareLicense: "NONE",
      commercialUse: "UNKNOWN",
      addedVia: "SUGGESTION",
      suggestedById: ROBOTHECA_USER.id,
      labels: ["work_in_progress"],
    });
    expect(
      await db.candidate.findUniqueOrThrow({ where: { id: candidate.id } }),
    ).toMatchObject({ status: "IMPORTED" });
    // The model's work is recorded against the batch, not the public.
    expect(
      await db.llmSpend.count({
        where: { scope: "batch", kind: "import.prefill", importJobId: job.id },
      }),
    ).toBe(1);
  });

  it("does not import a repository twice", async () => {
    await db.candidate.update({
      where: { url: REPO },
      data: { status: "NEW" },
    });
    const candidate = await db.candidate.findUniqueOrThrow({
      where: { url: REPO },
    });
    expect(await importCandidates(db, admin, [candidate.id])).toMatchObject({
      queued: 0,
      alreadyThere: 1,
    });
  });

  it("the batch never uses the public daily allowance", async () => {
    const before = process.env.IMPORT_AI_PER_DAY;
    process.env.IMPORT_AI_PER_DAY = "1";
    try {
      await db.importJob.deleteMany({ where: { userId: ROBOTHECA_USER.id } });
      await db.robot.deleteMany({ where: { sourceRepo: REPO } });
      await db.candidate.update({
        where: { url: REPO },
        data: { status: "NEW", importJobId: null },
      });
      // A public import already used the whole public allowance today.
      await db.importJob.create({
        data: {
          userId: admin.id,
          repoUrl: "https://github.com/alice/arm-readme",
          repoOwner: "alice",
          repoName: "arm-readme",
          status: "ANALYSED",
          aiFields: [],
          llmUsage: { provider: "fake", model: "fake", inputTokens: 1 },
        },
      });
      const candidate = await db.candidate.findUniqueOrThrow({
        where: { url: REPO },
      });
      await importCandidates(db, admin, [candidate.id]);
      await drainQueue(deps);
      const job = await db.importJob.findFirstOrThrow({
        where: { userId: ROBOTHECA_USER.id, repoUrl: REPO },
      });
      expect(job.llmUsage).not.toBeNull();
    } finally {
      if (before === undefined) delete process.env.IMPORT_AI_PER_DAY;
      else process.env.IMPORT_AI_PER_DAY = before;
      await db.importJob.deleteMany({ where: { userId: admin.id } });
    }
  });

  it("stops asking the model once the batch budget is spent", async () => {
    await db.importJob.deleteMany({ where: { userId: ROBOTHECA_USER.id } });
    await db.robot.deleteMany({ where: { sourceRepo: REPO } });
    await db.candidate.update({
      where: { url: REPO },
      data: { status: "NEW", importJobId: null },
    });
    await db.llmSpend.create({
      data: {
        scope: "batch",
        kind: "robot.facts",
        model: "mistral-small-2603",
        inputTokens: 1,
        outputTokens: 1,
        amount: 5,
        currency: "USD",
        usd: 5,
      },
    });
    const candidate = await db.candidate.findUniqueOrThrow({
      where: { url: REPO },
    });
    await importCandidates(db, admin, [candidate.id]);
    await drainQueue(deps);
    const job = await db.importJob.findFirstOrThrow({
      where: { userId: ROBOTHECA_USER.id, repoUrl: REPO },
    });
    expect(job.llmUsage).toBeNull();
    await db.llmSpend.deleteMany({});
  });
});

describe("started projects that need attention", { timeout: 60_000 }, () => {
  const STARTED = "https://github.com/robot-org/started-test";

  async function started(status: "ANALYSED" | "SUBMITTED") {
    await db.candidate.deleteMany({ where: { url: STARTED } });
    const job = await db.importJob.create({
      data: {
        userId: ROBOTHECA_USER.id,
        repoUrl: STARTED,
        repoOwner: "robot-org",
        repoName: "started-test",
        kind: "SUGGESTION",
        status,
      },
    });
    return db.candidate.create({
      data: {
        survey: "test",
        url: STARTED,
        platform: "github",
        name: "Started test",
        status: "QUEUED",
        importJobId: job.id,
      },
    });
  }

  it("can be skipped until they are sent for review", async () => {
    const waiting = await started("ANALYSED");
    expect(await skipCandidates(db, admin, [waiting.id])).toEqual({
      skipped: 1,
    });
    expect(
      await db.candidate.findUniqueOrThrow({ where: { id: waiting.id } }),
    ).toMatchObject({ status: "SKIPPED" });
    expect(
      await db.importJob.findUniqueOrThrow({
        where: { id: waiting.importJobId! },
      }),
    ).toMatchObject({ status: "REJECTED" });

    // Already in the review list: decided there, not here.
    const sent = await started("SUBMITTED");
    expect(await skipCandidates(db, admin, [sent.id])).toEqual({ skipped: 0 });
    expect(
      await db.candidate.findUniqueOrThrow({ where: { id: sent.id } }),
    ).toMatchObject({ status: "QUEUED" });
  });

  it("can be read again by the worker", async () => {
    const waiting = await started("ANALYSED");
    await db.processingJob.deleteMany({});
    expect(
      await readCandidatesAgain(db, { ...admin, admin: false }, [waiting.id]),
    ).toEqual({ error: "not_allowed" });
    expect(await readCandidatesAgain(db, admin, [waiting.id])).toEqual({
      queued: 1,
    });
    expect(
      await db.importJob.findUniqueOrThrow({
        where: { id: waiting.importJobId! },
      }),
    ).toMatchObject({ status: "PENDING" });
    expect(
      await db.processingJob.count({ where: { kind: "import.analyse" } }),
    ).toBe(1);
    await db.processingJob.deleteMany({});
    await db.candidate.deleteMany({ where: { url: STARTED } });
  });
});

describe(
  "publishing a started project in one click",
  { timeout: 60_000 },
  () => {
    const ROVER = "https://github.com/robot-org/rover";
    const tidy = async () => {
      await db.robot.deleteMany({ where: { sourceRepo: ROVER } });
      await db.candidate.deleteMany({ where: { url: ROVER } });
    };

    it("publishes it with the fields the admin checked", async () => {
      await tidy();
      const candidate = await db.candidate.create({
        data: { survey: "test", url: ROVER, platform: "github", name: "Rover" },
      });
      await importCandidates(db, admin, [candidate.id]);
      await drainQueue(deps);
      const { importJobId } = await db.candidate.findUniqueOrThrow({
        where: { id: candidate.id },
      });
      const card = {
        name: "Checked rover",
        summary: "A small rover, checked by an admin before publishing.",
        category: "rover",
        difficulty: "beginner",
      };
      expect(
        await publishStarted(
          deps,
          { ...admin, admin: false },
          importJobId!,
          card,
        ),
      ).toEqual({ ok: false, error: "not_allowed" });

      expect(await publishStarted(deps, admin, importJobId!, card)).toEqual({
        ok: true,
      });
      await drainQueue(deps);
      expect(
        await db.robot.findFirstOrThrow({ where: { sourceRepo: ROVER } }),
      ).toMatchObject({
        name: "Checked rover",
        summary: card.summary,
        category: "rover",
        difficulty: "beginner",
        addedVia: "SUGGESTION",
        suggestedById: ROBOTHECA_USER.id,
      });
      expect(
        await db.candidate.findUniqueOrThrow({ where: { id: candidate.id } }),
      ).toMatchObject({ status: "IMPORTED" });
      await tidy();
    });
  },
);

describe("a license read by hand", { timeout: 60_000 }, () => {
  const ROVER = "https://github.com/robot-org/rover";
  const tidy = async () => {
    await db.robot.deleteMany({ where: { sourceRepo: ROVER } });
    await db.candidate.deleteMany({ where: { url: ROVER } });
  };

  it("lets an admin publish a project under a custom license", async () => {
    await tidy();
    const candidate = await db.candidate.create({
      data: { survey: "test", url: ROVER, platform: "github", name: "Rover" },
    });
    await importCandidates(db, admin, [candidate.id]);
    await drainQueue(deps);
    const { importJobId } = await db.candidate.findUniqueOrThrow({
      where: { id: candidate.id },
    });
    // As if its LICENSE were a custom text Robotheca cannot read.
    const job = await db.importJob.findUniqueOrThrow({
      where: { id: importJobId! },
    });
    const analysis = job.detectedFiles as {
      licenses: Record<string, unknown>;
    };
    await db.importJob.update({
      where: { id: job.id },
      data: {
        status: "ANALYSED",
        detectedFiles: {
          ...analysis,
          licenses: {
            hardware: null,
            software: null,
            problems: [{ code: "unrecognised", path: "LICENSE.md" }],
            files: [{ path: "LICENSE.md", id: null }],
          },
        },
      },
    });

    const reading = {
      name: "Rover Non-Commercial License 1.0",
      appliesTo: "both" as const,
      commercialUse: "NO" as const,
      note: "Sharing and changes allowed with credit; selling needs written permission.",
      url: "https://github.com/robot-org/rover/blob/abc/LICENSE.md",
    };
    expect(
      await readLicenseByHand(db, { ...admin, admin: false }, job.id, reading),
    ).toEqual({ ok: false, error: "not_allowed" });
    expect(await readLicenseByHand(db, admin, job.id, reading)).toEqual({
      ok: true,
      id: "LicenseRef-Rover-Non-Commercial-License-1.0",
    });

    expect(
      await publishStarted(deps, admin, job.id, {
        name: "Rover",
        summary: "A small rover under a custom license.",
        category: "rover",
        difficulty: "beginner",
      }),
    ).toEqual({ ok: true });
    await drainQueue(deps);
    const robot = await db.robot.findFirstOrThrow({
      where: { sourceRepo: ROVER },
    });
    expect(robot).toMatchObject({
      hardwareLicense: "LicenseRef-Rover-Non-Commercial-License-1.0",
      softwareLicense: "LicenseRef-Rover-Non-Commercial-License-1.0",
      commercialUse: "NO",
      commercialUseOverride: "NO",
    });
    expect(robot.commercialUseNote).toContain(
      'Custom license "Rover Non-Commercial License 1.0", read by Robotheca',
    );
    expect(robot.customLicenses).toMatchObject({
      "LicenseRef-Rover-Non-Commercial-License-1.0": {
        name: "Rover Non-Commercial License 1.0",
        commercialUse: "NO",
        url: reading.url,
      },
    });
    expect(robot.robotYaml).not.toContain("customLicenses");
    await tidy();
  });
});

describe("standard licenses recorded by hand", { timeout: 60_000 }, () => {
  const ROVER = "https://github.com/robot-org/rover";
  const tidy = async () => {
    await db.robot.deleteMany({ where: { sourceRepo: ROVER } });
    await db.candidate.deleteMany({ where: { url: ROVER } });
  };

  it("lets an admin settle several license files with the ids they state", async () => {
    await tidy();
    const candidate = await db.candidate.create({
      data: { survey: "test", url: ROVER, platform: "github", name: "Rover" },
    });
    await importCandidates(db, admin, [candidate.id]);
    await drainQueue(deps);
    const { importJobId } = await db.candidate.findUniqueOrThrow({
      where: { id: candidate.id },
    });
    // As COMET's LICENSES/ folder: four texts, the software unsettled.
    const job = await db.importJob.findUniqueOrThrow({
      where: { id: importJobId! },
    });
    const analysis = job.detectedFiles as {
      licenses: Record<string, unknown>;
    };
    await db.importJob.update({
      where: { id: job.id },
      data: {
        status: "ANALYSED",
        detectedFiles: {
          ...analysis,
          licenses: {
            hardware: {
              expression: "CERN-OHL-W-2.0",
              files: ["LICENSES/LICENSE.CERN-OHL-W-2.0.txt"],
            },
            software: null,
            problems: [
              {
                code: "several",
                role: "software",
                ids: ["LGPL-3.0-only", "CC0-1.0"],
              },
              { code: "unrecognised", path: "LICENSE.md" },
            ],
            files: [
              {
                path: "LICENSES/LICENSE.CERN-OHL-W-2.0.txt",
                id: "CERN-OHL-W-2.0",
              },
              { path: "LICENSES/LICENSE.LGPL-3.0.txt", id: "LGPL-3.0-only" },
              { path: "LICENSES/LICENSE.CC0-1.0.txt", id: "CC0-1.0" },
              { path: "LICENSE.md", id: null },
            ],
          },
        },
      },
    });

    const reading = {
      hardware: "",
      software: "LGPL-3.0-only",
      note: "README: hardware CERN-OHL-W-2.0, software LGPL-3.0.",
    };
    expect(
      await readStandardLicense(
        db,
        { ...admin, admin: false },
        job.id,
        reading,
      ),
    ).toEqual({ ok: false, error: "not_allowed" });
    // Only standard SPDX ids: a custom text goes through the other form.
    expect(
      await readStandardLicense(db, admin, job.id, {
        ...reading,
        software: "LicenseRef-Rover",
      }),
    ).toMatchObject({ ok: false });
    expect(
      await readStandardLicense(db, admin, job.id, {
        ...reading,
        software: "Lesser GPL 3",
      }),
    ).toMatchObject({ ok: false });
    expect(await readStandardLicense(db, admin, job.id, reading)).toEqual({
      ok: true,
      id: "CERN-OHL-W-2.0 / LGPL-3.0-only",
    });
    const read = await db.importJob.findUniqueOrThrow({
      where: { id: job.id },
    });
    expect(
      (read.detectedFiles as { licenses: unknown }).licenses,
    ).toMatchObject({
      software: {
        expression: "LGPL-3.0-only",
        files: ["LICENSES/LICENSE.LGPL-3.0.txt"],
      },
      problems: [],
      readByHand: { id: "standard", by: admin.id },
    });

    expect(
      await publishStarted(deps, admin, job.id, {
        name: "Rover",
        summary: "A small rover with its licenses in a LICENSES folder.",
        category: "rover",
        difficulty: "beginner",
      }),
    ).toEqual({ ok: true });
    await drainQueue(deps);
    const robot = await db.robot.findFirstOrThrow({
      where: { sourceRepo: ROVER },
    });
    expect(robot).toMatchObject({
      hardwareLicense: "CERN-OHL-W-2.0",
      softwareLicense: "LGPL-3.0-only",
      commercialUse: "YES",
    });
    expect(robot.licenseSources).toMatchObject({
      software: { from: "file", path: "LICENSES/LICENSE.LGPL-3.0.txt" },
    });
    await tidy();
  });
});
