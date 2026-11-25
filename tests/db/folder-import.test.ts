import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { readSources } from "@/lib/guides/write";
import { runBatch } from "@/lib/import/batch";
import type { Analysis } from "@/lib/import/analyse";
import type { WorkerDeps } from "@/lib/import/jobs";
import { startReread } from "@/lib/import/reread";
import type { Actor } from "@/lib/import/service";
import { startImport } from "@/lib/import/service";
import type { SurveyEntry } from "@/lib/import/survey";
import { fakeProvider } from "@/lib/llm/fake";
import { createPrismaClient } from "@/lib/prisma-client";
import { listKey } from "@/lib/robots/folder";
import {
  importFolder,
  robotsInRepo,
  withFolders,
} from "@/lib/robots/folder-store";
import { drainQueue } from "@/worker/loop";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// Several robots in one repository (track A, 1.1), through the real
// import: a batch with one entry per robot, each with the repository's
// address and its own folder, on tests/fixtures/github/folder-org/two-arms.
// The worker is the test itself (drainQueue). The two arms are published,
// each from its own folder; the hand's folder licence differs from the
// root's, so it waits for a person.

const db = createPrismaClient(TEST_DATABASE_URL);
const deps: WorkerDeps = {
  db,
  reader: fixtureReader(),
  llm: fakeProvider(),
  run: childRunner,
};
const ID = "test-folder-import";
const REPO = "https://github.com/folder-org/two-arms";
const user: Actor = { id: "track-a-folder-user", githubId: null, admin: false };

const entry = (name: string, path: string, card: string): SurveyEntry => ({
  name,
  url: REPO,
  path,
  platform: "github",
  category: "arm",
  // The fake AI names every robot "Readme Arm": the batch's name wins.
  card_name: card,
  status: "unclear",
});
const entries = [
  entry("Two Arms DM", "hardware/arm_dm", "Folder Arm DM"),
  entry("Two Arms RS", "hardware/arm_rs/", "Folder Arm RS"),
  entry("Two Arms hand", "hardware/hand_x", "Folder Hand X"),
];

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
    where: { OR: [{ survey: ID }, { url: { startsWith: REPO } }] },
  });
  await db.importJob.deleteMany({ where: { id: { in: jobIds } } });
  await db.user.deleteMany({ where: { id: user.id } });
}

beforeAll(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe(
  "a batch with several robots of one repository",
  { timeout: 180_000 },
  () => {
    it("publishes each from its own folder, and holds the one whose licences differ", async () => {
      const report = await runBatch(deps, {
        id: ID,
        entries,
        publish: true,
        seed: 3,
        wait: drain,
      });
      // One candidate per robot, all three read.
      expect(report).toMatchObject({ candidates: 3, queued: 3 });
      expect(report.failed).toEqual([]);
      expect(report.published.map((p) => p.slug).sort()).toEqual([
        "folder-arm-dm",
        "folder-arm-rs",
      ]);
      // The hand: its folder's licence (MIT) is not the root's: a person decides.
      expect(report.review).toHaveLength(1);
      expect(report.review[0].reasons.join(" ")).toMatch(/licen[cs]e/i);

      const robots = await robotsInRepo(db, REPO);
      expect(robots.map((r) => [r.slug, r.folder])).toEqual([
        ["folder-arm-dm", "hardware/arm_dm/"],
        ["folder-arm-rs", "hardware/arm_rs/"],
      ]);

      const rs = await db.robot.findUniqueOrThrow({
        where: { slug: "folder-arm-rs" },
        include: { bomItems: true },
      });
      // Its own parts list, licence, files and photo: nothing of the DM arm.
      expect(rs.bomItems.map((b) => b.name)).toEqual([
        "RS motor",
        "Base plate",
        "Power supply",
      ]);
      expect(rs.hardwareLicense).toBe("CERN-OHL-W-2.0");
      expect(rs.sourceRepo).toBe(REPO);
      const files = JSON.stringify(rs.files);
      expect(files).toContain("hardware/arm_rs/");
      expect(files).not.toContain("arm_dm");
      // The files kept with the robot: its folder, the root README and the
      // root licence; never a neighbour's folder or the shared firmware.
      const tree = (rs.repoTree as Array<[string, number]>).map(([p]) => p);
      expect(tree).toContain("hardware/arm_rs/BOM.md");
      expect(tree).toContain("LICENSE");
      expect(tree).toContain("README.md");
      expect(tree.some((p) => p.includes("arm_dm"))).toBe(false);
      expect(tree.some((p) => p.includes("hand_x"))).toBe(false);
      expect(tree).not.toContain("firmware/main.py");

      const dm = await db.robot.findUniqueOrThrow({
        where: { slug: "folder-arm-dm" },
        include: { bomItems: true },
      });
      expect(dm.bomItems.map((b) => b.name)).toEqual([
        "DM motor",
        "Base plate",
      ]);
      expect(dm.id).not.toBe(rs.id);
    });

    it("gives each its own key for the lists kept by hand", async () => {
      const robots = await withFolders(
        db,
        await db.robot.findMany({
          where: { sourceRepo: REPO },
          select: { id: true, slug: true, sourceRepo: true },
          orderBy: { slug: "asc" },
        }),
      );
      expect(robots.map((r) => listKey(r))).toEqual([
        `${REPO}#hardware/arm_dm`,
        `${REPO}#hardware/arm_rs`,
      ]);
    });

    it("reads a guide's licence as the robot's folder has it", async () => {
      const rs = await db.robot.findUniqueOrThrow({
        where: { slug: "folder-arm-rs" },
        select: { sourceRef: true },
      });
      const read = await readSources(db, deps.reader, {
        robot: "folder-arm-rs",
        sources: [
          {
            repo: "folder-org/two-arms",
            ref: rs.sourceRef,
            path: "hardware/arm_rs/README.md",
            sections: [],
          },
        ],
      });
      // The root's licence, which its folder shares; and only its own
      // files beside the shared ones, never a neighbour's.
      expect(read.sources[0].info.licence).toBe("CERN-OHL-W-2.0");
      const paths = [...read.sources[0].paths];
      expect(paths).toContain("hardware/arm_rs/BOM.md");
      expect(paths.some((p) => p.includes("hand_x"))).toBe(false);
    });

    it("reads a robot's own folder again at a re-read", async () => {
      const started = await startReread(deps, "folder-arm-rs");
      if (!started.ok) throw new Error(started.error);
      expect(await importFolder(db, started.jobId)).toBe("hardware/arm_rs/");
      await drainQueue(deps);
      const job = await db.importJob.findUniqueOrThrow({
        where: { id: started.jobId },
      });
      const analysis = job.detectedFiles as unknown as Analysis;
      expect(analysis.folder).toBe("hardware/arm_rs/");
      expect(analysis.bom?.path).toBe("hardware/arm_rs/BOM.md");
      expect(JSON.stringify(analysis)).not.toContain("arm_dm");
    });

    it("then refuses the same folder, the whole repository, and a folder inside one", async () => {
      await db.user.upsert({
        where: { id: user.id },
        create: {
          id: user.id,
          name: "Folder user",
          email: "folder-user@example.test",
        },
        update: {},
      });
      const again = await startImport(deps, user, REPO, {
        folder: "hardware/arm_rs",
      });
      expect(again).toMatchObject({
        ok: false,
        error: "already_on_robotheca",
        robot: { slug: "folder-arm-rs" },
      });
      expect(await startImport(deps, user, REPO)).toMatchObject({
        ok: false,
        error: "already_on_robotheca",
      });
      expect(
        await startImport(deps, user, REPO, { folder: "hardware/arm_rs/v2" }),
      ).toMatchObject({ ok: false, error: "already_on_robotheca" });
      expect(
        await startImport(deps, user, REPO, { folder: "../other" }),
      ).toEqual({ ok: false, error: "invalid_link" });
    });
  },
);
