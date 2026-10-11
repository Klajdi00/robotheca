import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { Email, Mailer } from "@/lib/mail";
import { createPrismaClient } from "@/lib/prisma-client";
import { createReport } from "@/lib/reports/report";
import { TEST_DATABASE_URL } from "./setup";

// Reports (DSA Art. 16, public beta step 2): stored first, then the receipt
// (Art. 16(4)) and the admins' notice; a mail failure never loses a report.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "report-test-robot";

function recordingMailer(fail = false): Mailer & { sent: Email[] } {
  const sent: Email[] = [];
  return {
    name: "test-outbox",
    sent,
    async send(email) {
      if (fail) throw new Error("Brevo is down");
      sent.push(email);
    },
  };
}

async function robot() {
  return db.robot.create({
    data: {
      slug: SLUG,
      robotYaml: "test",
      name: "Report test robot",
      summary: "Test",
      category: "arm",
      difficulty: "beginner",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: "https://github.com/robot-org/report-test",
      sourceRef: "a".repeat(40),
      status: "PUBLISHED",
    },
  });
}

const input = {
  reason: "COPYRIGHT",
  explanation: "This page copies my photos without permission.",
  location: "the photo",
  name: "Ana",
  email: "ana@example.com",
  goodFaith: true,
};

beforeEach(async () => {
  await db.report.deleteMany({ where: { robotSlug: SLUG } });
  await db.robot.deleteMany({ where: { slug: SLUG } });
});
afterAll(async () => {
  await db.report.deleteMany({ where: { robotSlug: SLUG } });
  await db.robot.deleteMany({ where: { slug: SLUG } });
  await db.$disconnect();
});

describe("a report", () => {
  it("is stored, confirmed to the person who reported, and sent to the admins", async () => {
    const r = await robot();
    const mailer = recordingMailer();
    const done = await createReport(
      { db, mailer, siteUrl: "https://robotheca.org" },
      r,
      input,
      null,
    );
    expect(done.receiptSent).toBe(true);
    const stored = await db.report.findUniqueOrThrow({
      where: { id: done.id },
    });
    expect(stored).toMatchObject({
      robotId: r.id,
      robotSlug: SLUG,
      url: `https://robotheca.org/robots/${SLUG}`,
      reason: "COPYRIGHT",
      location: "the photo",
      name: "Ana",
      email: "ana@example.com",
      status: "NEW",
    });
    expect(stored.receiptSentAt).not.toBeNull();
    expect(mailer.sent.map((m) => m.to)).toEqual([
      "ana@example.com",
      "contact@robotheca.org",
    ]);
  });

  it("is kept when email fails, and when the robot goes", async () => {
    const r = await robot();
    const done = await createReport(
      { db, mailer: recordingMailer(true), siteUrl: "https://robotheca.org" },
      r,
      input,
      null,
    );
    expect(done.receiptSent).toBe(false);
    await db.robot.delete({ where: { id: r.id } });
    const stored = await db.report.findUniqueOrThrow({
      where: { id: done.id },
    });
    expect(stored.receiptSentAt).toBeNull();
    expect(stored.robotId).toBeNull();
    expect(stored.robotSlug).toBe(SLUG);
  });

  it("can be anonymous for child sexual abuse material: no receipt to send", async () => {
    const r = await robot();
    const mailer = recordingMailer();
    const done = await createReport(
      { db, mailer, siteUrl: "https://robotheca.org" },
      r,
      { ...input, reason: "CHILD_ABUSE", name: "", email: "" },
      null,
    );
    expect(done.receiptSent).toBe(false);
    expect(mailer.sent.map((m) => m.to)).toEqual(["contact@robotheca.org"]);
    expect(
      await db.report.findUniqueOrThrow({ where: { id: done.id } }),
    ).toMatchObject({ name: null, email: null });
  });
});
