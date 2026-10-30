import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  adminStats,
  countSignIn,
  countSignInLink,
  LINK_COUNTS_MIGRATION,
} from "@/lib/admin/stats";
import { createPrismaClient } from "@/lib/prisma-client";
import { TEST_DATABASE_URL } from "./setup";

// What happened to each sign-in link request, per day (docs/SIGNUP_SPAM.md,
// the owner, 2026-10-30): numbers only, beside the sign-ins.

const db = createPrismaClient(TEST_DATABASE_URL);
// A day no other test writes to.
const DAY = new Date(Date.UTC(2001, 0, 1));
const AT = new Date(Date.UTC(2001, 0, 1, 23, 59));
const clean = () => db.signInDay.deleteMany({ where: { day: DAY } });

beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("countSignInLink", () => {
  it("counts each outcome in its own column, on the UTC day", async () => {
    await countSignInLink(db, "linksSent", AT);
    await countSignInLink(db, "linksSent", AT);
    await countSignInLink(db, "linksHeld", AT);
    await countSignInLink(db, "linksRefused", AT);
    await countSignInLink(db, "formsStopped", AT);
    await countSignInLink(db, "formsStopped", AT);
    await countSignInLink(db, "formsStopped", AT);
    await countSignInLink(db, "throwaway", AT);
    await countSignIn(db, AT);
    expect(
      await db.signInDay.findUniqueOrThrow({ where: { day: DAY } }),
    ).toEqual({
      day: DAY,
      count: 1,
      linksSent: 2,
      linksHeld: 1,
      linksRefused: 1,
      formsStopped: 3,
      throwaway: 1,
    });
  });

  it("starts a day with the first request", async () => {
    await countSignInLink(db, "throwaway", AT);
    expect(
      await db.signInDay.findUniqueOrThrow({ where: { day: DAY } }),
    ).toMatchObject({ count: 0, linksSent: 0, throwaway: 1 });
  });
});

describe("adminStats' link counts", () => {
  it("count from the day their migration ran, never before", async () => {
    const [migration] = await db.$queryRaw<Array<{ finished_at: Date }>>`
      SELECT finished_at FROM "_prisma_migrations"
       WHERE migration_name = ${LINK_COUNTS_MIGRATION}`;
    const from = migration.finished_at;
    const fromDay = Date.UTC(
      from.getUTCFullYear(),
      from.getUTCMonth(),
      from.getUTCDate(),
    );
    const stats = await adminStats(db);
    expect(stats.linksCountedFrom).toEqual(from);
    for (const row of stats.signIns) {
      expect(row.linksCounted, row.day.toISOString()).toBe(
        row.day.getTime() >= fromDay,
      );
    }
  });
});
