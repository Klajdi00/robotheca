import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { createPrismaClient } from "@/lib/prisma-client";
import { knownRepos } from "@/lib/scout/run";
import {
  GONE_REASON,
  repositoryProblems,
  runWeeklyTick,
} from "@/lib/updates/weekly";
import { runJob } from "@/worker/loop";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// The weekly look at a robot's repository (track B; ROBOTHECA_YAML_PLAN.md
// c): the newest commit read once a week; changed files start the import's
// re-read; a licence change waits for a person; a creator's robot is only
// noted. Fixture: tests/fixtures/github/robot-org/urdf-package, whose
// newest commit is ddd…; robots here are pinned to an older one.

const db = createPrismaClient(TEST_DATABASE_URL);
const reader = fixtureReader();
const REPO = "https://github.com/robot-org/urdf-package";
const NEWEST = "d".repeat(40);
const OLDER = "e".repeat(40);
const NOW = new Date("2026-11-09T10:00:00Z");
const PREFIX = "weekly-test-";

let tree: Array<[string, number]> = [];

async function clean() {
  const robots = await db.robot.findMany({
    where: { slug: { startsWith: PREFIX } },
    select: { id: true },
  });
  const ids = robots.map((r) => r.id);
  await db.robotUpdate.deleteMany({ where: { robotId: { in: ids } } });
  await db.importJob.deleteMany({ where: { robotId: { in: ids } } });
  await db.robot.deleteMany({ where: { id: { in: ids } } });
}

const robot = (
  name: string,
  over: {
    sourceRef?: string;
    repoTree?: Array<[string, number]>;
    ownerId?: string;
  },
) =>
  db.robot.create({
    data: {
      slug: `${PREFIX}${name}`,
      robotYaml: "test",
      name: `Weekly ${name}`,
      summary: "Test",
      category: "humanoid",
      difficulty: "advanced",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: REPO,
      sourceRef: over.sourceRef ?? OLDER,
      status: "PUBLISHED",
      repoTree: over.repoTree ?? tree,
      ...(over.ownerId && { ownerId: over.ownerId }),
    },
  });

const updatesOf = (robotId: string) =>
  db.robotUpdate.findMany({
    where: { robotId },
    orderBy: { createdAt: "asc" },
  });

beforeEach(async () => {
  await clean();
  tree = [...(await reader.tree("robot-org", "urdf-package", NEWEST))];
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("the weekly look", () => {
  it("notes an up-to-date robot, and a newer commit with the same files, without moving the pin", async () => {
    const same = await robot("same", { sourceRef: NEWEST });
    const moved = await robot("moved", {});
    await runWeeklyTick({ db, reader }, NOW);
    expect((await updatesOf(same.id)).map((u) => u.outcome)).toEqual([
      "unchanged",
    ]);
    const [m] = await updatesOf(moved.id);
    expect(m).toMatchObject({
      outcome: "unchanged",
      toCommit: NEWEST,
      reason: "A newer commit with the same files: the page stays pinned.",
    });
    expect(
      (await db.robot.findUniqueOrThrow({ where: { id: moved.id } })).sourceRef,
    ).toBe(OLDER);
    // Looked at this week: not due again before 7 days.
    await runWeeklyTick({ db, reader }, new Date("2026-11-12T10:00:00Z"));
    expect(await updatesOf(same.id)).toHaveLength(1);
    await runWeeklyTick({ db, reader }, new Date("2026-11-17T10:00:00Z"));
    expect(await updatesOf(same.id)).toHaveLength(2);
  });

  it("starts a re-read when files changed, then the batch's checks decide", async () => {
    const changed = await robot("changed", {
      repoTree: tree.map(([p, s]) =>
        p.endsWith("poppy_like.URDF") ? [p, s + 1] : [p, s],
      ),
    });
    await runWeeklyTick({ db, reader }, NOW);
    const [reading] = await updatesOf(changed.id);
    expect(reading).toMatchObject({ outcome: "reading", toCommit: NEWEST });
    expect(reading.reason).toBe(
      "1 file changed (hardware/URDF/robots/poppy_like.URDF).",
    );
    const job = await db.importJob.findUniqueOrThrow({
      where: { id: reading.importJobId! },
    });
    expect(job).toMatchObject({ ref: NEWEST, robotId: changed.id });

    // The worker reads it (the sandboxed child, no AI here).
    const queued = await db.processingJob.findFirstOrThrow({
      where: {
        kind: "import.analyse",
        input: { equals: { importJobId: job.id } },
      },
    });
    await runJob(
      { db, reader, llm: null, run: childRunner },
      { id: queued.id, kind: queued.kind, input: queued.input, attempts: 1 },
    );
    await runWeeklyTick({ db, reader }, new Date("2026-11-09T11:00:00Z"));
    const [after] = await updatesOf(changed.id);
    // The fixture's card is incomplete, so the batch's checks hold it for
    // a person; a complete one would be "publishing".
    expect(["waiting", "publishing"]).toContain(after.outcome);
    if (after.outcome === "waiting")
      expect(after.reason).toMatch(/On \/admin\/suggestions|Not published/);
  }, 120_000);

  it("holds an update whose licence files changed for a person", async () => {
    const licence = await robot("licence", {
      repoTree: tree.map(([p, s]) => (p === "LICENSE" ? [p, s + 10] : [p, s])),
    });
    await runWeeklyTick({ db, reader }, NOW);
    const [reading] = await updatesOf(licence.id);
    expect(reading.reason).toMatch(/^Licence files changed: LICENSE\. /);
    const queued = await db.processingJob.findFirstOrThrow({
      where: {
        kind: "import.analyse",
        input: { equals: { importJobId: reading.importJobId } },
      },
    });
    await runJob(
      { db, reader, llm: null, run: childRunner },
      { id: queued.id, kind: queued.kind, input: queued.input, attempts: 1 },
    );
    await runWeeklyTick({ db, reader }, new Date("2026-11-09T11:00:00Z"));
    const [after] = await updatesOf(licence.id);
    expect(after.outcome).toBe("waiting");
    expect(after.reason).toMatch(/A person checks the licence/);
  }, 120_000);

  it("tells a person when a repository is gone or moved, and never changes the page (the lead, 2026-11-09)", async () => {
    const gone = await db.robot.create({
      data: {
        slug: `${PREFIX}gone`,
        robotYaml: "test",
        name: "Weekly gone",
        summary: "Test",
        category: "humanoid",
        difficulty: "advanced",
        hardwareLicense: "MIT",
        softwareLicense: "MIT",
        commercialUse: "YES",
        sourceRepo: "https://github.com/scout-org/not-there",
        sourceRef: OLDER,
        status: "PUBLISHED",
      },
    });
    const moved = await robot("moved-repo", {});
    // GitHub follows a rename: the answer names the new place.
    const renamed: typeof reader = {
      ...reader,
      async repo(owner, name) {
        const info = await reader.repo(owner, name);
        return owner === "robot-org"
          ? { ...info, url: "https://github.com/new-owner/urdf-package" }
          : info;
      },
    };
    await runWeeklyTick({ db, reader: renamed }, NOW);
    const [g] = await updatesOf(gone.id);
    expect(g).toMatchObject({ outcome: "gone", reason: GONE_REASON });
    const [m] = await updatesOf(moved.id);
    expect(m.outcome).toBe("moved");
    expect(m.movedTo).toBe("https://github.com/new-owner/urdf-package");
    // The scout then knows a find at the new address (the third trial,
    // 2026-11-11: SO-ARM102, renamed, came back as new).
    const known = await knownRepos(db, [
      "https://github.com/New-Owner/urdf-package",
      "https://github.com/someone/else",
    ]);
    expect([...known]).toEqual([
      ["https://github.com/new-owner/urdf-package", "on_robotheca"],
    ]);
    expect(m.reason).toMatch(
      /now answers as https:\/\/github\.com\/new-owner\/urdf-package/,
    );
    // Nothing read again, nothing changed on the pages.
    expect(
      await db.importJob.count({
        where: { robotId: { in: [gone.id, moved.id] } },
      }),
    ).toBe(0);
    expect(
      (await db.robot.findUniqueOrThrow({ where: { id: moved.id } }))
        .sourceRepo,
    ).toBe(REPO);
    const problems = await repositoryProblems(db);
    expect(
      problems
        .filter((p) => p.slug.startsWith(PREFIX))
        .map((p) => [p.slug, p.outcome])
        .sort(),
    ).toEqual([
      [`${PREFIX}gone`, "gone"],
      [`${PREFIX}moved-repo`, "moved"],
    ]);
  });

  it("only notes a newer commit for a creator's own robot", async () => {
    await db.user.upsert({
      where: { id: "weekly-test-owner" },
      create: {
        id: "weekly-test-owner",
        email: "weekly-test-owner@example.com",
        name: "Owner",
      },
      update: {},
    });
    const own = await robot("own", {
      ownerId: "weekly-test-owner",
      repoTree: [],
    });
    await runWeeklyTick({ db, reader }, NOW);
    const [u] = await updatesOf(own.id);
    expect(u).toMatchObject({ outcome: "creator", importJobId: null });
    expect(await db.importJob.count({ where: { robotId: own.id } })).toBe(0);
    await db.robot.delete({ where: { id: own.id } });
    await db.user.delete({ where: { id: "weekly-test-owner" } });
  });
});
