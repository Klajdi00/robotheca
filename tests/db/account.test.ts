import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { accountData } from "@/lib/account/data";
import { deleteExpired } from "@/lib/account/expired";
import { pendingLinks } from "@/lib/mail/sign-in-link";
import { createPrismaClient } from "@/lib/prisma-client";
import { TEST_DATABASE_URL } from "./setup";

// "Download my data", what deleting a user removes and keeps, and the
// cleanup of expired sessions (privacy page, Phase 6).

const db = createPrismaClient(TEST_DATABASE_URL);
const USER = "test-account-user";
const ADMIN = "test-account-admin";
const SLUG = "test-account-robot";

async function clean() {
  await db.robot.deleteMany({ where: { slug: SLUG } });
  await db.user.deleteMany({ where: { id: { in: [USER, ADMIN] } } });
}

beforeAll(async () => {
  await clean();
  for (const id of [USER, ADMIN]) {
    await db.user.create({
      data: { id, name: id, email: `${id}@example.com`, emailVerified: true },
    });
  }
  await db.account.create({
    data: {
      id: `${USER}-google`,
      accountId: "g-42",
      providerId: "google",
      userId: USER,
      accessToken: "encrypted-access-token",
      idToken: "id-token",
    },
  });
  await db.session.create({
    data: {
      id: `${USER}-session`,
      token: `${USER}-token`,
      userId: USER,
      expiresAt: new Date(Date.now() + 86_400_000),
      ipAddress: "203.0.113.7",
      userAgent: "Test browser",
    },
  });
  await db.robot.create({
    data: {
      slug: SLUG,
      status: "PUBLISHED",
      robotYaml: "name: Test",
      name: "Account Test Robot",
      summary: "A robot for the account tests.",
      category: "arm",
      difficulty: "beginner",
      sourceRepo: "https://github.com/someone/arm",
      sourceOwner: "someone",
      sourceRef: "a".repeat(40),
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      ownerId: USER,
      suggestedById: USER,
      addedVia: "SUGGESTION",
    },
  });
  await db.importJob.create({
    data: {
      userId: USER,
      repoUrl: "https://github.com/someone/arm",
      repoOwner: "someone",
      repoName: "arm",
      status: "PUBLISHED",
      prefill: { name: "Account Test Robot" },
      aiFields: [],
      reviewedById: ADMIN,
    },
  });
  await db.ownedParts.create({
    data: {
      userId: USER,
      parts: [{ key: "STS3215", label: "STS3215", quantity: 6 }],
      tools: ["3d-printer"],
    },
  });
  await db.workshop.create({
    data: { userId: USER, budgetAmount: 250, budgetCurrency: "GBP" },
  });
});

afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("Download my data", () => {
  it("holds everything about the person, and no sign-in tokens", async () => {
    const data = (await accountData(db, USER))!;
    expect(data.profile).toMatchObject({
      id: USER,
      email: `${USER}@example.com`,
    });
    expect(data.signInMethods).toEqual([
      expect.objectContaining({ provider: "google", accountId: "g-42" }),
    ]);
    expect(data.sessions).toEqual([
      expect.objectContaining({
        ipAddress: "203.0.113.7",
        userAgent: "Test browser",
      }),
    ]);
    expect(data.imports).toEqual([
      expect.objectContaining({
        repoUrl: "https://github.com/someone/arm",
        robotCard: { name: "Account Test Robot" },
      }),
    ]);
    expect(data.robotsYouManage).toEqual([
      expect.objectContaining({ slug: SLUG }),
    ]);
    expect(data.robotsYouSuggested).toEqual([
      expect.objectContaining({ slug: SLUG }),
    ]);
    expect(data.partsYouOwn).toMatchObject({
      parts: [{ key: "STS3215", label: "STS3215", quantity: 6 }],
      tools: ["3d-printer"],
    });
    // My workshop's budget (track C).
    expect(data.yourWorkshop).toMatchObject({
      budgetAmount: 250,
      budgetCurrency: "GBP",
    });
    const text = JSON.stringify(data);
    expect(text).not.toContain("encrypted-access-token");
    expect(text).not.toContain("id-token");
    expect(text).not.toContain(`${USER}-token`);
    // The admin's export lists the review.
    expect((await accountData(db, ADMIN))!.suggestionsYouReviewed).toHaveLength(
      1,
    );
  });

  it("is null for someone who does not exist", async () => {
    expect(await accountData(db, "nobody")).toBeNull();
  });
});

describe("Deleting a user (as Better Auth does)", () => {
  it("removes sessions, accounts, imports and parts; the robot stays, under its source creator", async () => {
    await db.user.delete({ where: { id: USER } });
    expect(await db.session.count({ where: { userId: USER } })).toBe(0);
    expect(await db.account.count({ where: { userId: USER } })).toBe(0);
    expect(await db.importJob.count({ where: { userId: USER } })).toBe(0);
    expect(await db.ownedParts.count({ where: { userId: USER } })).toBe(0);
    expect(await db.workshop.count({ where: { userId: USER } })).toBe(0);
    expect(
      await db.robot.findUniqueOrThrow({ where: { slug: SLUG } }),
    ).toMatchObject({
      status: "PUBLISHED",
      ownerId: null,
      suggestedById: null,
      sourceOwner: "someone",
    });
  });
});

describe("Expired sessions", () => {
  it("are deleted with their IP address; live ones stay", async () => {
    const past = new Date(Date.now() - 1000);
    await db.session.createMany({
      data: [
        {
          id: `${ADMIN}-old`,
          token: `${ADMIN}-old`,
          userId: ADMIN,
          expiresAt: past,
          ipAddress: "198.51.100.1",
        },
        {
          id: `${ADMIN}-live`,
          token: `${ADMIN}-live`,
          userId: ADMIN,
          expiresAt: new Date(Date.now() + 86_400_000),
        },
      ],
    });
    const removed = await deleteExpired(db);
    expect(removed.sessions).toBeGreaterThanOrEqual(1);
    expect(
      (await db.session.findMany({ where: { userId: ADMIN } })).map(
        (s) => s.id,
      ),
    ).toEqual([`${ADMIN}-live`]);
  });
});

describe("Sign-in links per address", () => {
  it("counts the unexpired links of one address only", async () => {
    const link = (id: string, email: string, minutes: number) => ({
      id,
      identifier: `magic-link-${id}`,
      value: JSON.stringify({ type: "magic-link", email, name: "x" }),
      expiresAt: new Date(Date.now() + minutes * 60_000),
    });
    await db.verification.deleteMany({
      where: { id: { startsWith: "test-link-" } },
    });
    await db.verification.createMany({
      data: [
        link("test-link-1", "ana@example.com", 10),
        link("test-link-2", "ana@example.com", 5),
        link("test-link-3", "ana@example.com", -1), // expired
        link("test-link-4", "anna@example.com", 10),
      ],
    });
    expect(await pendingLinks(db, "ana@example.com")).toBe(2);
    expect(await pendingLinks(db, "anna@example.com")).toBe(1);
    expect(await pendingLinks(db, "bob@example.com")).toBe(0);
    await db.verification.deleteMany({
      where: { id: { startsWith: "test-link-" } },
    });
  });
});
