import { afterAll, describe, expect, it } from "vitest";
import {
  ensureRobothecaUser,
  ROBOTHECA_USER,
} from "@/lib/import/robotheca-user";
import { enqueue } from "@/lib/jobs/queue";
import { createPrismaClient } from "@/lib/prisma-client";
import { cleanForRelease } from "@/lib/release";
import { TEST_DATABASE_URL } from "./setup";

// The release copy (public beta step 8): local test data never reaches
// production. Run on the test database (the lock refuses any other).

const db = createPrismaClient(TEST_DATABASE_URL);

const person = (id: string, githubId?: string) =>
  db.user.create({
    data: { id, name: id, email: `${id}@example.com`, githubId },
  });

const robot = (slug: string, data: object) =>
  db.robot.create({
    data: {
      slug,
      robotYaml: "test",
      name: slug,
      summary: "Test",
      category: "arm",
      difficulty: "beginner",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: `https://github.com/robot-org/${slug}`,
      sourceRef: "c".repeat(40),
      status: "PUBLISHED",
      ...data,
    },
  });

afterAll(async () => {
  await db.robot.deleteMany({ where: { slug: { startsWith: "release-" } } });
  await db.user.deleteMany({ where: { id: { startsWith: "release-" } } });
  await db.$disconnect();
});

describe("the release copy", () => {
  it("keeps real robots and the people they need, drops local test data", async () => {
    await ensureRobothecaUser(db);
    await person("release-tester");
    await person("release-owner");
    await person("release-stranger");
    await person("release-admin", "release-9999");
    await robot("release-local", {
      localOnly: true,
      ownerId: "release-tester",
    });
    const kept = await robot("release-real", { ownerId: "release-owner" });
    await robot("release-suggested", { suggestedById: ROBOTHECA_USER.id });
    await db.importJob.create({
      data: {
        userId: "release-tester",
        repoUrl: "https://github.com/robot-org/release-local",
        repoOwner: "robot-org",
        repoName: "release-local",
        status: "PUBLISHED",
        aiFields: [],
        localOnly: true,
      },
    });
    await db.session.create({
      data: {
        id: "release-session",
        token: "release-token",
        userId: "release-owner",
        expiresAt: new Date(Date.now() + 3600_000),
      },
    });
    await db.verification.create({
      data: {
        id: "release-link",
        identifier: "release-link",
        value: "{}",
        expiresAt: new Date(Date.now() + 600_000),
      },
    });
    await db.report.create({
      data: {
        robotId: kept.id,
        robotSlug: kept.slug,
        url: "u",
        reason: "OTHER_ILLEGAL",
        explanation: "A test report, never for production.",
      },
    });
    await enqueue(db, "robot.score", { robotId: kept.id } as never);

    const removed = await cleanForRelease(db, {
      adminGithubIds: ["release-9999"],
    });
    expect(removed.robots).toBeGreaterThanOrEqual(1);
    expect(removed.importJobs).toBeGreaterThanOrEqual(1);

    const slugs = (
      await db.robot.findMany({
        where: { slug: { startsWith: "release-" } },
        select: { slug: true },
      })
    ).map((r) => r.slug);
    expect(slugs.sort()).toEqual(["release-real", "release-suggested"]);
    const people = (
      await db.user.findMany({
        where: { id: { startsWith: "release-" } },
        select: { id: true },
      })
    ).map((u) => u.id);
    // The owner of a robot that stays, and the admin; not the tester whose
    // only robot was a local test, nor someone with no robot at all.
    expect(people.sort()).toEqual(["release-admin", "release-owner"]);
    expect(
      await db.user.findUnique({ where: { id: ROBOTHECA_USER.id } }),
    ).not.toBeNull();
    expect(await db.importJob.count({ where: { localOnly: true } })).toBe(0);
    expect(await db.session.count()).toBe(0);
    expect(await db.verification.count()).toBe(0);
    expect(await db.report.count()).toBe(0);
    expect(await db.processingJob.count()).toBe(0);
  });
});
