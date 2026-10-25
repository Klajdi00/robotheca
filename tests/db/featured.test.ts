import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  featuredCard,
  featuredPicks,
  moveFeatured,
  removeFeatured,
  saveFeatured,
} from "@/lib/robots/featured-store";
import { createPrismaClient } from "@/lib/prisma-client";
import { TEST_DATABASE_URL } from "./setup";

// The home page's featured robots on the database (the owner,
// 2026-10-25): an admin's picks, every rule checked on save and again on
// the home page, up to 3, one each week.

const db = createPrismaClient(TEST_DATABASE_URL);
const PREFIX = "featured-test-";
const USER = "featured-test-admin";
const SHA = "b".repeat(40);
const readSize = async () => ({ width: 1280, height: 634 });

async function robot(name: string, over: object = {}) {
  return db.robot.create({
    data: {
      slug: `${PREFIX}${name}`,
      robotYaml: "test",
      name: `Robot ${name}`,
      summary: "A small walking robot.",
      category: "humanoid",
      difficulty: "advanced",
      hardwareLicense: "CERN-OHL-W-2.0",
      softwareLicense: "GPL-3.0-only",
      commercialUse: "YES",
      sourceRepo: `https://github.com/featured-test/${name}`,
      sourceRef: SHA,
      sourceOwner: "featured-test",
      repoTree: [["assets/kit.jpg", 113542]],
      files: { images: ["assets/kit.jpg"] },
      status: "PUBLISHED",
      bomItems: { create: [{ position: 1, name: "Servo", quantity: 12 }] },
      ...over,
    },
  });
}

const input = (slug: string, over: object = {}) => ({
  slug: `${PREFIX}${slug}`,
  photoPath: "assets/kit.jpg",
  photoAlt: "The robot laid out as a kit, every printed part beside it.",
  photoLicense: "GPL-3.0-only",
  photoLicenseSource: "LICENSES.md",
  notWeapon: true,
  weaponNote: "",
  ...over,
});

const clean = async () => {
  await db.featuredRobot.deleteMany({
    where: { robot: { slug: { startsWith: PREFIX } } },
  });
  await db.robot.deleteMany({ where: { slug: { startsWith: PREFIX } } });
};
beforeEach(async () => {
  await clean();
  await db.user.upsert({
    where: { id: USER },
    create: { id: USER, name: "Admin", email: "featured-test@example.com" },
    update: {},
  });
});
afterAll(async () => {
  await clean();
  await db.user.deleteMany({ where: { id: USER } });
  await db.$disconnect();
});

describe("picking a robot", () => {
  it("saves a robot that passes every rule, with its photo's size", async () => {
    await robot("a");
    expect(await saveFeatured(db, input("a"), USER, { readSize })).toEqual({
      ok: true,
    });
    const [pick] = await featuredPicks(db);
    expect(pick).toMatchObject({
      position: 1,
      photo: { width: 1280, height: 634, license: "GPL-3.0-only" },
      eligibility: { ok: true },
    });
  });

  it("refuses with the reasons: no tick, a weapon, a wrong photo", async () => {
    await robot("fighter", {
      summary: "A beetleweight combat robot with a spinning weapon.",
    });
    const outcome = await saveFeatured(
      db,
      input("fighter", { notWeapon: false, photoLicense: "CC-BY-NC-4.0" }),
      USER,
      { readSize },
    );
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) {
      expect(outcome.reasons).toContain(
        "Confirm that the robot is not designed to injure people or to fight.",
      );
      expect(outcome.reasons.join(" ")).toMatch(/“weapon”/);
      expect(outcome.reasons.join(" ")).toMatch(
        /does not allow commercial use/,
      );
    }
    expect(await db.featuredRobot.count()).toBe(0);
  });

  it("asks for a note when a word needs a look", async () => {
    await robot("rescue", { summary: "A bomb disposal rescue robot." });
    const without = await saveFeatured(db, input("rescue"), USER, {
      readSize,
    });
    expect(without.ok).toBe(false);
    const withNote = await saveFeatured(
      db,
      input("rescue", {
        weaponNote: "It carries a gripper to move bombs, no weapon.",
      }),
      USER,
      { readSize },
    );
    expect(withNote).toEqual({ ok: true });
  });

  it("keeps at most 3, and each robot once", async () => {
    for (const name of ["a", "b", "c", "d"]) await robot(name);
    for (const name of ["a", "b", "c"]) {
      expect(await saveFeatured(db, input(name), USER, { readSize })).toEqual({
        ok: true,
      });
    }
    expect(await saveFeatured(db, input("a"), USER, { readSize })).toEqual({
      ok: false,
      reasons: ["This robot is already featured."],
    });
    const fourth = await saveFeatured(db, input("d"), USER, { readSize });
    expect(fourth).toEqual({
      ok: false,
      reasons: ["Up to 3 robots: remove one first."],
    });
  });
});

describe("the order and the home page", () => {
  async function three() {
    for (const name of ["a", "b", "c"]) {
      await robot(name);
      await saveFeatured(db, input(name), USER, { readSize });
    }
    return (await featuredPicks(db)).map((p) => p.id);
  }

  it("moves a pick and closes the gap when one is removed", async () => {
    const [a, b, c] = await three();
    await moveFeatured(db, c, "up");
    expect((await featuredPicks(db)).map((p) => p.id)).toEqual([a, c, b]);
    await moveFeatured(db, a, "up"); // already first: nothing moves
    await removeFeatured(db, a);
    const left = await featuredPicks(db);
    expect(left.map((p) => [p.id, p.position])).toEqual([
      [c, 1],
      [b, 2],
    ]);
  });

  it("shows a pick a week, and skips one that no longer passes", async () => {
    await three();
    const week = (iso: string) => featuredCard(db, new Date(iso));
    const names = new Set(
      (
        await Promise.all(
          ["2026-11-02", "2026-11-09", "2026-11-16"].map((d) =>
            week(`${d}T12:00:00Z`),
          ),
        )
      ).map((card) => card?.name),
    );
    expect(names).toEqual(new Set(["Robot a", "Robot b", "Robot c"]));

    // Robot b loses its license: the others take every week.
    await db.robot.update({
      where: { slug: `${PREFIX}b` },
      data: { hardwareLicense: "NONE", commercialUse: "UNKNOWN" },
    });
    for (const d of ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23"]) {
      expect((await week(`${d}T12:00:00Z`))?.name).not.toBe("Robot b");
    }
    const [card] = await Promise.all([week("2026-11-02T12:00:00Z")]);
    expect(card).toMatchObject({
      creator: "featured-test",
      photo: {
        src: `https://raw.githubusercontent.com/featured-test/${card?.slug.replace(PREFIX, "")}/${SHA}/assets/kit.jpg`,
        width: 1280,
        license: "GPL-3.0-only",
      },
    });
  });

  it("goes with its robot", async () => {
    await robot("a");
    await saveFeatured(db, input("a"), USER, { readSize });
    await db.robot.delete({ where: { slug: `${PREFIX}a` } });
    expect(await db.featuredRobot.count()).toBe(0);
    expect(await featuredCard(db, new Date())).toBeNull();
  });
});
