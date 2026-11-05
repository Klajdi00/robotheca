import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { accountData } from "@/lib/account/data";
import {
  createCorrection,
  deleteOldCorrections,
  markCorrectionDone,
} from "@/lib/corrections/correction";
import { createPrismaClient } from "@/lib/prisma-client";
import { generateRobotYaml } from "@/lib/robot-yaml";
import { TEST_DATABASE_URL } from "./setup";

// "Report outdated info" (item 22.16b): stored, marked done once, deleted a
// year after it was sent and with the account; in "Download my data".

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "corrections-test";
const USER = "corrections-test-user";
const ADMIN = "corrections-test-admin";
const DAY = 24 * 60 * 60 * 1000;
const input = {
  area: "cost",
  text: "The servo is now $14.90.",
  email: " ana@example.com ",
};

async function robot() {
  return db.robot.create({
    data: {
      slug: SLUG,
      robotYaml: generateRobotYaml({
        format_version: "0.1",
        name: "Arm",
        summary: "A desktop arm.",
        category: "arm",
        difficulty: "intermediate",
        license: { hardware: "MIT", software: "MIT" },
        source: { repository: "https://github.com/corrections-org/arm" },
      }),
      name: "Arm",
      summary: "A desktop arm.",
      category: "arm",
      difficulty: "intermediate",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: "https://github.com/corrections-org/arm",
      sourceRef: "a".repeat(40),
      status: "PUBLISHED",
    },
  });
}

async function clean() {
  await db.correction.deleteMany({ where: { robotSlug: SLUG } });
  await db.robot.deleteMany({ where: { slug: SLUG } });
  await db.user.deleteMany({ where: { id: { in: [USER, ADMIN] } } });
}

beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("reports of outdated info", () => {
  it("are stored trimmed, and marked done once", async () => {
    const r = await robot();
    const { id } = await createCorrection(db, r, input, null);
    const saved = await db.correction.findUniqueOrThrow({ where: { id } });
    expect(saved).toMatchObject({
      robotId: r.id,
      robotSlug: SLUG,
      area: "cost",
      email: "ana@example.com",
      status: "NEW",
      userId: null,
    });
    expect(await markCorrectionDone(db, id, ADMIN)).toBe(true);
    expect(await markCorrectionDone(db, id, ADMIN)).toBe(false);
    expect(
      await db.correction.findUniqueOrThrow({ where: { id } }),
    ).toMatchObject({ status: "DONE", doneById: ADMIN });
  });

  it("are deleted a year after they were sent", async () => {
    const r = await robot();
    const now = new Date();
    const old = await createCorrection(db, r, input, null);
    const recent = await createCorrection(db, r, input, null);
    await db.correction.update({
      where: { id: old.id },
      data: { createdAt: new Date(now.getTime() - 366 * DAY) },
    });
    await db.correction.update({
      where: { id: recent.id },
      data: { createdAt: new Date(now.getTime() - 364 * DAY) },
    });
    expect(await deleteOldCorrections(db, now)).toBeGreaterThanOrEqual(1);
    const left = await db.correction.findMany({ where: { robotSlug: SLUG } });
    expect(left.map((c) => c.id)).toEqual([recent.id]);
  });

  it("are in Download my data, and go with the account", async () => {
    const r = await robot();
    await db.user.create({
      data: { id: USER, name: "Ana", email: "corrections-test@example.com" },
    });
    await createCorrection(db, r, { ...input, email: "" }, USER);
    const data = await accountData(db, USER);
    expect(data?.outdatedInfoYouReported).toEqual([
      expect.objectContaining({ robotSlug: SLUG, area: "cost", email: null }),
    ]);
    await db.user.delete({ where: { id: USER } });
    expect(await db.correction.count({ where: { robotSlug: SLUG } })).toBe(0);
  });

  it("keep the slug when the robot is deleted", async () => {
    const r = await robot();
    const { id } = await createCorrection(db, r, input, null);
    await db.robot.delete({ where: { id: r.id } });
    expect(
      await db.correction.findUniqueOrThrow({ where: { id } }),
    ).toMatchObject({ robotId: null, robotSlug: SLUG });
  });
});
