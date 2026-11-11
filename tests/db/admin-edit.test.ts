import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { Actor } from "@/lib/import/service";
import {
  ensureRobothecaUser,
  ROBOTHECA_USER,
} from "@/lib/import/robotheca-user";
import { createPrismaClient } from "@/lib/prisma-client";
import { generateRobotYaml, parseRobotYaml } from "@/lib/robot-yaml";
import {
  editRobothecaRobot,
  ORIGIN_LEFT_EMPTY,
  parseRelated,
} from "@/lib/robots/admin-edit";
import { TEST_DATABASE_URL } from "./setup";

// 2026-10-10: an admin corrects a robot Robotheca suggested (category,
// level…) while its creator has not claimed it; robot.yaml follows.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "admin-edit-test";
const REPO = "https://github.com/robot-org/admin-edit-test";
const admin: Actor = { id: "admin-edit-admin", githubId: "1", admin: true };

const yaml = generateRobotYaml({
  format_version: "0.1",
  name: "Tdrone",
  summary: "A coaxial drone.",
  category: "other",
  difficulty: "advanced",
  license: { hardware: "NONE", software: "NONE" },
  source: { repository: REPO },
});

async function robot(extra: object = {}) {
  await db.robot.deleteMany({ where: { slug: SLUG } });
  return db.robot.create({
    data: {
      slug: SLUG,
      robotYaml: yaml,
      name: "Tdrone",
      summary: "A coaxial drone.",
      category: "other",
      difficulty: "advanced",
      hardwareLicense: "NONE",
      softwareLicense: "NONE",
      commercialUse: "UNKNOWN",
      sourceRepo: REPO,
      sourceRef: "a".repeat(40),
      status: "PUBLISHED",
      addedVia: "SUGGESTION",
      suggestedById: ROBOTHECA_USER.id,
      ...extra,
    },
  });
}

const card = {
  name: "Tdrone",
  summary: "A coaxial twin-rotor drone.",
  category: "drone",
  difficulty: "advanced",
  related:
    "https://github.com/robot-org/tdrone-cad | variant: the CAD files only",
};

beforeEach(async () => {
  await ensureRobothecaUser(db);
});
afterAll(async () => {
  await db.robot.deleteMany({ where: { slug: SLUG } });
  await db.$disconnect();
});

describe("an admin correcting one of Robotheca's robots", () => {
  it("changes the card and robot.yaml, and keeps the page's address", async () => {
    await robot();
    expect(await editRobothecaRobot(db, admin, SLUG, card)).toEqual({
      ok: true,
    });
    const saved = await db.robot.findUniqueOrThrow({ where: { slug: SLUG } });
    expect(saved).toMatchObject({
      slug: SLUG,
      category: "drone",
      summary: "A coaxial twin-rotor drone.",
      relatedRepos: [
        {
          url: "https://github.com/robot-org/tdrone-cad",
          note: "variant: the CAD files only",
        },
      ],
    });
    const parsed = parseRobotYaml(saved.robotYaml);
    expect(parsed.ok && parsed.robot.category).toBe("drone");
  });

  it("sets an origin, and an origin it empties stays empty", async () => {
    await robot();
    await editRobothecaRobot(db, admin, SLUG, { ...card, origin: "jp" });
    expect(
      await db.robot.findUniqueOrThrow({ where: { slug: SLUG } }),
    ).toMatchObject({ origin: "JP", originSource: "Set by an admin" });
    // A creator asked for no country: the origin scripts read this source
    // and never fill it again.
    await editRobothecaRobot(db, admin, SLUG, { ...card, origin: "" });
    expect(
      await db.robot.findUniqueOrThrow({ where: { slug: SLUG } }),
    ).toMatchObject({ origin: null, originSource: ORIGIN_LEFT_EMPTY });
  });

  it("is for admins, and only until the creator claims the robot", async () => {
    await robot();
    expect(
      await editRobothecaRobot(db, { ...admin, admin: false }, SLUG, card),
    ).toEqual({ ok: false, error: "not_allowed" });
    const owner = await db.user.upsert({
      where: { id: "admin-edit-owner" },
      create: { id: "admin-edit-owner", name: "owner", email: "o@example.com" },
      update: {},
    });
    await robot({ ownerId: owner.id });
    expect(await editRobothecaRobot(db, admin, SLUG, card)).toEqual({
      ok: false,
      error: "not_allowed",
    });
    await db.robot.deleteMany({ where: { slug: SLUG } });
    await db.user.delete({ where: { id: owner.id } });
  });

  it("refuses what the card does not allow", async () => {
    await robot();
    const result = await editRobothecaRobot(db, admin, SLUG, {
      ...card,
      category: "spaceship",
      related: "https://example.com/not-github",
    });
    expect(result).toMatchObject({
      ok: false,
      errors: { category: "Choose a category." },
    });
    expect(parseRelated("https://example.com/x")).toBe(
      "Not a GitHub repository, OSHWHub or MakerWorld page: https://example.com/x",
    );
  });

  it("takes the robot's page on OSHWHub or MakerWorld as a link", () => {
    expect(
      parseRelated(
        "https://oshwhub.com/txp666/ottorobot | circuit board and parts list\nhttps://makerworld.com/en/models/91498",
      ),
    ).toEqual([
      {
        url: "https://oshwhub.com/txp666/ottorobot",
        note: "circuit board and parts list",
      },
      { url: "https://makerworld.com/en/models/91498", note: "" },
    ]);
    expect(parseRelated("https://oshwhub.com/txp666")).toMatch(/^Not a GitHub/);
  });
});
