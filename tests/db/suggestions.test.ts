import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  ensureRobothecaUser,
  ROBOTHECA_USER,
} from "@/lib/import/robotheca-user";
import { createPrismaClient } from "@/lib/prisma-client";
import { generateRobotYaml, parseRobotYaml } from "@/lib/robot-yaml";
import {
  acceptSuggestion,
  createSuggestion,
  creditsFor,
  declineSuggestion,
  forgetOldSuggestions,
  forgetSuggestionsOf,
  GONE_USER,
} from "@/lib/suggestions/store";
import { PER_DAY, readSuggestion } from "@/lib/suggestions/suggestion";
import { TEST_DATABASE_URL } from "./setup";

// "Suggest a correction" (track A, B12): a signed-in person suggests, an
// admin accepts (the robot's robotheca.yaml and page change) or declines;
// credits, account deletion and the one-year limit.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "track-a-suggest-rover";
const OWNED = "track-a-suggest-owned";
const REPO = "https://github.com/track-a/suggest-rover";
const USER = { id: "track-a-suggester", name: "Ada Tester" };
const ADMIN = "track-a-suggest-admin";

const yaml = generateRobotYaml({
  format_version: "1.0",
  name: "Suggest Rover",
  summary: "A rover whose facts a reader corrects.",
  category: "rover",
  difficulty: "beginner",
  license: { hardware: "CERN-OHL-S-2.0", software: "MIT" },
  source: { repository: REPO },
  estimated_cost: {
    amount: 200,
    currency: "EUR",
    amount_max: 260,
    note: "old",
  },
  tools: ["Soldering iron"],
  build_time_hours: 4,
});

async function robot(slug: string, extra: object = {}) {
  await db.robot.deleteMany({ where: { slug } });
  return db.robot.create({
    data: {
      slug,
      robotYaml: yaml,
      name: "Suggest Rover",
      summary: "A rover whose facts a reader corrects.",
      category: "rover",
      difficulty: "beginner",
      estimatedCost: 200,
      estimatedCostCurrency: "EUR",
      tools: ["Soldering iron"],
      handsOnHours: 4,
      hardwareLicense: "CERN-OHL-S-2.0",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: `${REPO}-${slug}`,
      sourceRef: "a".repeat(40),
      status: "PUBLISHED",
      addedVia: "SUGGESTION",
      suggestedById: ROBOTHECA_USER.id,
      ...extra,
    },
  });
}

function read(fields: Record<string, string>, credit = false) {
  const r = readSuggestion({
    field: "",
    source: "The creator's README, line 12",
    credit,
    ...fields,
  });
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  return r;
}

async function clean() {
  await db.correctionSuggestion.deleteMany({
    where: { robotSlug: { in: [SLUG, OWNED] } },
  });
}

beforeEach(async () => {
  await ensureRobothecaUser(db);
  await db.user.upsert({
    where: { id: USER.id },
    create: { ...USER, email: "track-a-suggester@example.test" },
    update: { name: USER.name },
  });
  await clean();
});
afterAll(async () => {
  await clean();
  await db.robot.deleteMany({ where: { slug: { in: [SLUG, OWNED] } } });
  await db.user.deleteMany({ where: { id: USER.id } });
  await db.$disconnect();
});

describe("suggesting a correction", () => {
  it("stores it, ten a day per person at most", async () => {
    const r = await robot(SLUG);
    const now = new Date("2026-11-08T12:00:00Z");
    for (let i = 0; i < PER_DAY; i++) {
      const saved = await createSuggestion(
        db,
        r,
        USER.id,
        read({ field: "level", level: "intermediate" }),
        now,
      );
      expect(saved.ok).toBe(true);
    }
    const refused = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "level", level: "advanced" }),
      now,
    );
    expect(refused).toEqual({ ok: false, error: "too_many" });
    const tomorrow = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "level", level: "advanced" }),
      new Date("2026-11-09T12:00:01Z"),
    );
    expect(tomorrow.ok).toBe(true);
  });
});

describe("an admin deciding a suggestion", () => {
  it("Accept changes the robot's robotheca.yaml and columns", async () => {
    const r = await robot(SLUG);
    const cost = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "cost", amount: "245,50", currency: "usd" }, true),
    );
    const time = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "time", printHours: "12" }),
    );
    const tools = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "tools", tools: "Soldering iron\nHex keys, 3D printer" }),
    );
    for (const s of [cost, time, tools]) {
      if (!s.ok) throw new Error("not saved");
      expect(await acceptSuggestion(db, s.id, ADMIN)).toEqual({
        ok: true,
        slug: SLUG,
      });
    }
    const after = await db.robot.findUniqueOrThrow({ where: { id: r.id } });
    expect(after.estimatedCost).toBe(245.5);
    expect(after.estimatedCostCurrency).toBe("USD");
    expect(after.handsOnHours).toBe(4);
    expect(after.printHours).toBe(12);
    expect(after.tools).toEqual(["Soldering iron", "Hex keys", "3D printer"]);
    const parsed = parseRobotYaml(after.robotYaml);
    if (!parsed.ok) throw new Error("robotheca.yaml unreadable");
    // The old range and note described the old figure.
    expect(parsed.robot.estimated_cost).toEqual({
      amount: 245.5,
      currency: "USD",
    });
    expect(parsed.robot.print_time_hours).toBe(12);
    expect(parsed.robot.build_time_hours).toBe(4);
    expect(parsed.robot.license).toEqual({
      hardware: "CERN-OHL-S-2.0",
      software: "MIT",
    });

    // Once decided, it can't be decided again.
    if (!cost.ok) throw new Error("not saved");
    expect(await acceptSuggestion(db, cost.id, ADMIN)).toMatchObject({
      ok: false,
      error: "decided",
    });
    expect(await declineSuggestion(db, cost.id, ADMIN)).toBe(false);

    const credits = await creditsFor(db, r.id);
    expect(credits.map((c) => [c.field, c.name])).toEqual([
      ["cost", USER.name],
      ["time", null],
      ["tools", null],
    ]);
  });

  it("Decline leaves the page as it is", async () => {
    const r = await robot(SLUG);
    const s = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "level", level: "advanced" }),
    );
    if (!s.ok) throw new Error("not saved");
    expect(await declineSuggestion(db, s.id, ADMIN)).toBe(true);
    const after = await db.robot.findUniqueOrThrow({ where: { id: r.id } });
    expect(after.difficulty).toBe("beginner");
    expect(after.robotYaml).toBe(yaml);
    expect(await creditsFor(db, r.id)).toEqual([]);
  });

  it("never changes a creator's robot", async () => {
    await db.user.upsert({
      where: { id: "track-a-suggest-creator" },
      create: {
        id: "track-a-suggest-creator",
        name: "Creator",
        email: "track-a-suggest-creator@example.test",
      },
      update: {},
    });
    const r = await robot(OWNED, { ownerId: "track-a-suggest-creator" });
    const s = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "level", level: "advanced" }),
    );
    if (!s.ok) throw new Error("not saved");
    expect(await acceptSuggestion(db, s.id, ADMIN)).toMatchObject({
      ok: false,
      error: "cannot_apply",
    });
    const after = await db.robot.findUniqueOrThrow({ where: { id: r.id } });
    expect(after.difficulty).toBe("beginner");
    await db.robot.delete({ where: { id: r.id } });
    await db.user.delete({ where: { id: "track-a-suggest-creator" } });
  });
});

describe("what is kept", () => {
  it("a deleted account: accepted ones stay, as a Robotheca member", async () => {
    const r = await robot(SLUG);
    const kept = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "level", level: "advanced" }, true),
    );
    const waiting = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "time", handsOnHours: "6" }),
    );
    if (!kept.ok || !waiting.ok) throw new Error("not saved");
    await acceptSuggestion(db, kept.id, ADMIN);
    await forgetSuggestionsOf(db, USER.id);
    const rows = await db.correctionSuggestion.findMany({
      where: { robotSlug: SLUG },
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      id: kept.id,
      userId: GONE_USER,
      credit: false,
      source: "",
      status: "ACCEPTED",
    });
    expect((await creditsFor(db, r.id))[0].name).toBeNull();
  });

  it("after a year: only the accepted ones' credits", async () => {
    const r = await robot(SLUG);
    const then = new Date("2025-01-10T12:00:00Z");
    const named = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "level", level: "advanced" }, true),
      then,
    );
    const unnamed = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "time", handsOnHours: "6" }),
      then,
    );
    const declined = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "level", level: "intermediate" }),
      then,
    );
    const recent = await createSuggestion(
      db,
      r,
      USER.id,
      read({ field: "level", level: "intermediate" }),
      new Date("2026-11-01T12:00:00Z"),
    );
    if (!named.ok || !unnamed.ok || !declined.ok || !recent.ok)
      throw new Error("not saved");
    await acceptSuggestion(db, named.id, ADMIN);
    await acceptSuggestion(db, unnamed.id, ADMIN);
    await declineSuggestion(db, declined.id, ADMIN);

    const now = new Date("2026-11-08T12:00:00Z");
    expect(await forgetOldSuggestions(db, now)).toEqual({
      deleted: 1,
      trimmed: 2,
    });
    // A second run changes nothing more.
    expect(await forgetOldSuggestions(db, now)).toEqual({
      deleted: 0,
      trimmed: 0,
    });
    const rows = await db.correctionSuggestion.findMany({
      where: { robotSlug: SLUG },
    });
    const byId = new Map(rows.map((x) => [x.id, x]));
    expect(byId.has(declined.id)).toBe(false);
    expect(byId.get(named.id)).toMatchObject({ userId: USER.id, source: "" });
    expect(byId.get(unnamed.id)).toMatchObject({
      userId: GONE_USER,
      source: "",
    });
    expect(byId.get(recent.id)?.source).not.toBe("");
    expect((await creditsFor(db, r.id)).map((c) => c.name)).toEqual([
      USER.name,
      null,
    ]);
  });
});
