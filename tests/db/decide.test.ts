import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  ensureRobothecaUser,
  ROBOTHECA_USER,
} from "@/lib/import/robotheca-user";
import type { Email, Mailer } from "@/lib/mail";
import { createPrismaClient } from "@/lib/prisma-client";
import {
  decideReport,
  deleteOldModeration,
  restoreRobot,
} from "@/lib/reports/decide";
import { TEST_DATABASE_URL } from "./setup";

// Decisions on reports (public beta step 3): the robot unpublished and
// published again, the outcome and the statement of reasons by email, and
// everything deleted two years after the decision.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "decide-test-robot";
const OWNER = { id: "decide-owner", email: "owner@example.com" };
const ADMIN = { id: "decide-admin", email: "admin@example.com" };
const site = "https://robotheca.org";

function recordingMailer(): Mailer & { sent: Email[] } {
  const sent: Email[] = [];
  return {
    name: "test-outbox",
    sent,
    async send(e) {
      sent.push(e);
    },
  };
}

async function setup(owned: boolean) {
  for (const u of [OWNER, ADMIN]) {
    await db.user.upsert({
      where: { id: u.id },
      create: { id: u.id, name: u.id, email: u.email },
      update: {},
    });
  }
  await ensureRobothecaUser(db);
  const robot = await db.robot.create({
    data: {
      slug: SLUG,
      robotYaml: "test",
      name: "Decide test robot",
      summary: "Test",
      category: "arm",
      difficulty: "beginner",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: "https://github.com/robot-org/decide-test",
      sourceRef: "b".repeat(40),
      status: "PUBLISHED",
      ...(owned ? { ownerId: OWNER.id } : { suggestedById: ROBOTHECA_USER.id }),
    },
  });
  const report = await db.report.create({
    data: {
      robotId: robot.id,
      robotSlug: SLUG,
      url: `${site}/robots/${SLUG}`,
      reason: "COPYRIGHT",
      explanation: "These meshes are mine, published without my permission.",
      name: "Ana",
      email: "ana@example.com",
    },
  });
  return { robot, report };
}

const unpublish = {
  action: "UNPUBLISH",
  change: "",
  ground: "ILLEGAL",
  groundDetail: "Copyright: the meshes are the reporter's own design.",
  facts: "The reporter showed their 2024 repository with the same meshes.",
};
const admin = { id: ADMIN.id, admin: true };

async function clean() {
  await db.moderationDecision.deleteMany({ where: { robotSlug: SLUG } });
  await db.report.deleteMany({ where: { robotSlug: SLUG } });
  await db.robot.deleteMany({ where: { slug: SLUG } });
}
beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.user.deleteMany({ where: { id: { in: [OWNER.id, ADMIN.id] } } });
  await db.$disconnect();
});

describe("deciding a report", () => {
  it("unpublishes, tells the reporter, and sends the owner the statement", async () => {
    const { robot, report } = await setup(true);
    const mailer = recordingMailer();
    const result = await decideReport(
      { db, mailer, siteUrl: site },
      admin,
      report.id,
      unpublish,
    );
    expect(result).toMatchObject({
      ok: true,
      statementSent: true,
      reporterNotified: true,
    });
    expect(
      (await db.robot.findUniqueOrThrow({ where: { id: robot.id } })).status,
    ).toBe("DRAFT");
    expect(
      (await db.report.findUniqueOrThrow({ where: { id: report.id } })).status,
    ).toBe("DECIDED");
    expect(mailer.sent.map((m) => m.to)).toEqual([
      "ana@example.com",
      OWNER.email,
    ]);
    const decision = await db.moderationDecision.findUniqueOrThrow({
      where: { reportId: report.id },
    });
    expect(decision).toMatchObject({
      action: "UNPUBLISH",
      ground: "ILLEGAL",
      decidedById: ADMIN.id,
      recipientEmail: OWNER.email,
    });
    expect(decision.statementSentAt).not.toBeNull();
    expect(decision.reporterNotifiedAt).not.toBeNull();

    // Decided once only.
    expect(
      await decideReport(
        { db, mailer, siteUrl: site },
        admin,
        report.id,
        unpublish,
      ),
    ).toEqual({ ok: false, error: "decided" });
    // Not an admin: refused.
    expect(
      await decideReport(
        { db, mailer, siteUrl: site },
        { id: "x", admin: false },
        report.id,
        unpublish,
      ),
    ).toEqual({ ok: false, error: "not_allowed" });

    // After a review, published again; the owner is told.
    const back = await restoreRobot(
      { db, mailer, siteUrl: site },
      admin,
      decision.id,
      "The reporter withdrew the claim: the meshes are licensed MIT.",
    );
    expect(back).toMatchObject({ ok: true, told: true });
    expect(
      (await db.robot.findUniqueOrThrow({ where: { id: robot.id } })).status,
    ).toBe("PUBLISHED");
    expect(mailer.sent.at(-1)?.subject).toContain("is published again");
  });

  it("no action: only the reporter hears; a robot Robotheca added has no one to tell", async () => {
    const { robot, report } = await setup(false);
    const mailer = recordingMailer();
    const result = await decideReport(
      { db, mailer, siteUrl: site },
      admin,
      report.id,
      {
        ...unpublish,
        action: "NO_ACTION",
        ground: "",
        groundDetail: "",
      },
    );
    expect(result).toMatchObject({
      ok: true,
      statementSent: false,
      reporterNotified: true,
    });
    expect(mailer.sent.map((m) => m.to)).toEqual(["ana@example.com"]);
    expect(
      (await db.robot.findUniqueOrThrow({ where: { id: robot.id } })).status,
    ).toBe("PUBLISHED");
  });

  it("refuses an incomplete decision without changing anything", async () => {
    const { robot, report } = await setup(true);
    const result = await decideReport(
      { db, mailer: recordingMailer(), siteUrl: site },
      admin,
      report.id,
      {
        ...unpublish,
        ground: "",
      },
    );
    expect(result).toMatchObject({
      ok: false,
      errors: { ground: expect.any(String) },
    });
    expect(
      (await db.robot.findUniqueOrThrow({ where: { id: robot.id } })).status,
    ).toBe("PUBLISHED");
    expect(
      (await db.report.findUniqueOrThrow({ where: { id: report.id } })).status,
    ).toBe("NEW");
  });

  it("reports and decisions go two years after the decision", async () => {
    const { report } = await setup(true);
    await decideReport(
      { db, mailer: null, siteUrl: site },
      admin,
      report.id,
      unpublish,
    );
    expect(await deleteOldModeration(db)).toEqual({ reports: 0, decisions: 0 });
    const later = new Date(Date.now() + 2 * 366 * 24 * 60 * 60 * 1000);
    expect(await deleteOldModeration(db, later)).toEqual({
      reports: 1,
      decisions: 1,
    });
    expect(await db.report.findUnique({ where: { id: report.id } })).toBeNull();
  });
});
