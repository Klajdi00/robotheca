import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Prisma } from "@/generated/prisma/client";
import { fixtureReader } from "@/lib/github/fixtures";
import type { Analysis } from "@/lib/import/analyse";
import { publishAsRobotheca, runBatch } from "@/lib/import/batch";
import type { Draft } from "@/lib/import/draft";
import type { WorkerDeps } from "@/lib/import/jobs";
import { rereadCard, startReread } from "@/lib/import/reread";
import {
  ensureRobothecaUser,
  ROBOTHECA_USER,
} from "@/lib/import/robotheca-user";
import type { SurveyEntry } from "@/lib/import/survey";
import { fakeProvider } from "@/lib/llm/fake";
import { createPrismaClient } from "@/lib/prisma-client";
import { generateRobotYaml } from "@/lib/robot-yaml";
import { listKey, planFolder } from "@/lib/robots/folder";
import {
  folderOf,
  publicSiblingsOf,
  robotsInRepo,
  setFolder,
} from "@/lib/robots/folder-store";
import { drainQueue } from "@/worker/loop";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// Several robots in one repository (track A, 1.1), the case of a robot
// that is on Robotheca as its whole repository when a second robot of the
// repository arrives (the reBot B601-DM page before the RS arm): it is
// given its folder (as `npm run robots:folder` does), read again, and the
// second robot is then imported from its own folder. Through the real
// import, worker and publish, on tests/fixtures/github/folder-org/two-arms.
// Runs after folder-import.test.ts (one file at a time), which leaves the
// repository without robots.

const db = createPrismaClient(TEST_DATABASE_URL);
const deps: WorkerDeps = {
  db,
  reader: fixtureReader(),
  llm: fakeProvider(),
  run: childRunner,
};
const ID = "test-folder-give";
const REPO = "https://github.com/folder-org/two-arms";
/** The fixture repository's commit (its _repo.json). */
const SHA = "2".repeat(40);

const entry = (card: string, path?: string): SurveyEntry => ({
  name: card,
  url: REPO,
  ...(path && { path }),
  platform: "github",
  category: "arm",
  card_name: card,
  status: "unclear",
});
const drain = async () => {
  await drainQueue(deps);
  return { done: true };
};

async function clean() {
  const jobs = await db.importJob.findMany({
    where: { repoUrl: { startsWith: REPO } },
    select: { id: true },
  });
  const robots = await db.robot.findMany({
    where: { sourceRepo: { startsWith: REPO } },
    select: { id: true },
  });
  const jobIds = jobs.map((j) => j.id);
  const robotIds = robots.map((r) => r.id);
  await db.llmSpend.deleteMany({
    where: {
      OR: [{ importJobId: { in: jobIds } }, { robotId: { in: robotIds } }],
    },
  });
  await db.robotFolder.deleteMany({ where: { robotId: { in: robotIds } } });
  await db.importJobFolder.deleteMany({
    where: { importJobId: { in: jobIds } },
  });
  await db.robot.deleteMany({ where: { id: { in: robotIds } } });
  await db.candidate.deleteMany({
    where: {
      OR: [{ survey: { startsWith: ID } }, { url: { startsWith: REPO } }],
    },
  });
  await db.importJob.deleteMany({ where: { id: { in: jobIds } } });
}

beforeAll(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe(
  "a robot that is its whole repository gets a folder",
  { timeout: 180_000 },
  () => {
    it("is on Robotheca as the whole repository, as an earlier import left it", async () => {
      // Today the whole repository would wait for a person: it holds two
      // hardware licences (the hand's folder has its own).
      const report = await runBatch(deps, {
        id: `${ID}-whole`,
        entries: [entry("Folder Whole Arm")],
        publish: true,
        seed: 3,
        wait: drain,
      });
      expect(report.failed).toEqual([]);
      expect(report.published).toEqual([]);
      expect(report.review.map((r) => r.reasons.join(" "))).toEqual([
        expect.stringMatching(/several licenses for the hardware/),
      ]);
      await clean();

      // The robot as it is on Robotheca: the whole repository's files kept
      // with it, no folder.
      await ensureRobothecaUser(db);
      const tree = await deps.reader.tree("folder-org", "two-arms", SHA);
      const robot = await db.robot.create({
        data: {
          slug: "folder-whole-arm",
          name: "Folder Whole Arm",
          summary: "A small desk arm you print and assemble yourself.",
          category: "arm",
          difficulty: "beginner",
          robotYaml: generateRobotYaml({
            format_version: "1.0",
            name: "Folder Whole Arm",
            summary: "A small desk arm you print and assemble yourself.",
            category: "arm",
            difficulty: "beginner",
            license: { hardware: "CERN-OHL-W-2.0", software: "CERN-OHL-W-2.0" },
            source: { repository: REPO, ref: SHA },
          }),
          hardwareLicense: "CERN-OHL-W-2.0",
          softwareLicense: "CERN-OHL-W-2.0",
          commercialUse: "YES",
          sourceRepo: REPO,
          sourceRef: SHA,
          sourceOwner: "folder-org",
          status: "PUBLISHED",
          addedVia: "SUGGESTION",
          suggestedById: ROBOTHECA_USER.id,
          repoTree: [...tree],
        },
      });
      expect(await folderOf(db, robot.id)).toBeNull();
      const paths = [...tree.keys()];
      expect(paths.some((p) => p.startsWith("hardware/arm_dm/"))).toBe(true);
      expect(paths.some((p) => p.startsWith("hardware/arm_rs/"))).toBe(true);
      // Its lists kept by hand are matched by the repository alone.
      expect(listKey({ sourceRepo: robot.sourceRepo, folder: null })).toBe(
        REPO,
      );
    });

    it("is given its folder, then read again in it", async () => {
      const robot = await db.robot.findUniqueOrThrow({
        where: { slug: "folder-whole-arm" },
      });
      const paths = (robot.repoTree as Array<[string, number]>).map(([p]) => p);
      const others = (await robotsInRepo(db, REPO)).filter(
        (r) => r.id !== robot.id,
      );
      // A folder that does not exist, or one written in other capitals.
      expect(
        planFolder({ asked: "hardware/Arm_DM", current: null, others, paths })
          .problems,
      ).toHaveLength(1);
      const plan = planFolder({
        asked: "hardware/arm_dm",
        current: null,
        others,
        paths,
      });
      expect(plan.problems).toEqual([]);
      expect(plan.folder).toBe("hardware/arm_dm/");
      expect(plan.filesInFolder).toBeGreaterThan(0);
      expect(plan.filesInFolder).toBeLessThan(plan.files);
      await setFolder(db, robot, plan.folder);

      // Read again, as `npm run robots:reread -- <slug> --publish` does.
      const started = await startReread(deps, "folder-whole-arm");
      if (!started.ok) throw new Error(started.error);
      await drainQueue(deps);
      const read = await db.importJob.findUniqueOrThrow({
        where: { id: started.jobId },
      });
      expect(read.status).toBe("ANALYSED");
      const analysis = read.detectedFiles as unknown as Analysis;
      expect(analysis.folder).toBe("hardware/arm_dm/");
      const card = rereadCard((read.prefill ?? {}) as Draft, analysis);
      const job = await db.importJob.update({
        where: { id: started.jobId },
        data: { prefill: card as unknown as Prisma.InputJsonValue },
      });
      expect(await publishAsRobotheca(deps, job)).toEqual([]);
      await drainQueue(deps);
      expect(
        (await db.importJob.findUniqueOrThrow({ where: { id: job.id } }))
          .status,
      ).toBe("PUBLISHED");

      // The same robot, at the same address, now with its folder's files,
      // parts list and nothing of its neighbour's.
      const after = await db.robot.findUniqueOrThrow({
        where: { slug: "folder-whole-arm" },
        include: { bomItems: { orderBy: { position: "asc" } } },
      });
      expect(after.id).toBe(robot.id);
      expect(await folderOf(db, after.id)).toBe("hardware/arm_dm/");
      const kept = (after.repoTree as Array<[string, number]>).map(([p]) => p);
      expect(kept.some((p) => p.startsWith("hardware/arm_dm/"))).toBe(true);
      expect(kept.some((p) => p.startsWith("hardware/arm_rs/"))).toBe(false);
      expect(kept).toContain("README.md");
      expect(after.bomItems.map((b) => b.name)).toEqual([
        "DM motor",
        "Base plate",
      ]);
      expect(
        listKey({ sourceRepo: after.sourceRepo, folder: "hardware/arm_dm/" }),
      ).toBe(`${REPO}#hardware/arm_dm`);
    });

    it("then lets the repository's second robot in, each naming the other", async () => {
      const report = await runBatch(deps, {
        id: `${ID}-second`,
        entries: [entry("Folder Second Arm", "hardware/arm_rs")],
        publish: true,
        seed: 3,
        wait: drain,
      });
      expect(report.failed).toEqual([]);
      expect(report.review.map((r) => r.reasons)).toEqual([]);
      expect(report.published.map((p) => p.slug)).toEqual([
        "folder-second-arm",
      ]);
      expect(
        (await robotsInRepo(db, REPO)).map((r) => [r.slug, r.folder]),
      ).toEqual([
        ["folder-whole-arm", "hardware/arm_dm/"],
        ["folder-second-arm", "hardware/arm_rs/"],
      ]);
      // "Also in this repository", on each page.
      const [first, second] = await db.robot.findMany({
        where: { sourceRepo: REPO },
        select: { id: true, sourceRepo: true },
        orderBy: { createdAt: "asc" },
      });
      expect(await publicSiblingsOf(db, first)).toEqual([
        {
          slug: "folder-second-arm",
          name: "Folder Second Arm",
          category: "arm",
          folder: "hardware/arm_rs/",
        },
      ]);
      expect((await publicSiblingsOf(db, second)).map((s) => s.slug)).toEqual([
        "folder-whole-arm",
      ]);
    });
  },
);
