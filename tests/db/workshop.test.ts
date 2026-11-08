import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { saveWorkshop } from "@/lib/workshop-store";
import { TEST_DATABASE_URL } from "./setup";

// My workshop (track C, docs/ACCOUNTS_PLAN.md b): the budget in Workshop,
// the tools beside the parts "What can I build?" saved; nothing kept for an
// empty workshop; everything removed with the account.

const db = createPrismaClient(TEST_DATABASE_URL);
const USER = "test-workshop-user";

const clean = () => db.user.deleteMany({ where: { id: USER } });

beforeEach(async () => {
  await clean();
  await db.user.create({
    data: { id: USER, name: USER, email: `${USER}@example.com` },
  });
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

const workshop = () => db.workshop.findUnique({ where: { userId: USER } });
const owned = () => db.ownedParts.findUnique({ where: { userId: USER } });

describe("My workshop's saves", () => {
  it("keeps the budget, changes it, and clears it when left empty", async () => {
    await saveWorkshop(db, USER, {
      budget: { amount: 300, currency: "USD" },
      tools: [],
    });
    expect(await workshop()).toMatchObject({
      budgetAmount: 300,
      budgetCurrency: "USD",
    });
    await saveWorkshop(db, USER, {
      budget: { amount: 150, currency: "EUR" },
      tools: [],
    });
    expect(await workshop()).toMatchObject({
      budgetAmount: 150,
      budgetCurrency: "EUR",
    });
    await saveWorkshop(db, USER, { budget: null, tools: [] });
    expect(await workshop()).toBeNull();
    // No parts and no tools: no list kept either.
    expect(await owned()).toBeNull();
  });

  it("saves the tools beside the parts already listed, never touching them", async () => {
    const parts = [{ key: "STS3215", label: "STS3215", quantity: 6 }];
    await db.ownedParts.create({
      data: { userId: USER, parts, tools: ["multimeter"] },
    });
    await saveWorkshop(db, USER, {
      budget: null,
      tools: ["3d-printer", "soldering-iron"],
    });
    expect(await owned()).toMatchObject({
      parts,
      tools: ["3d-printer", "soldering-iron"],
    });
    // Every tool unticked: the parts stay.
    await saveWorkshop(db, USER, { budget: null, tools: [] });
    expect(await owned()).toMatchObject({ parts, tools: [] });
  });

  it("goes with the account", async () => {
    await saveWorkshop(db, USER, {
      budget: { amount: 99, currency: "GBP" },
      tools: ["3d-printer"],
    });
    await db.user.delete({ where: { id: USER } });
    expect(await workshop()).toBeNull();
    expect(await owned()).toBeNull();
  });
});
