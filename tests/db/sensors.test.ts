import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { GitHubReader } from "@/lib/github";
import { createPrismaClient } from "@/lib/prisma-client";
import { generateRobotYaml } from "@/lib/robot-yaml";
import {
  decideSensor,
  pendingSensors,
  storeSensors,
} from "@/lib/robots/sensors-store";
import { TEST_DATABASE_URL } from "./setup";

// Sensor tags (item 22.17): read from the parts list and the README at the
// pinned commit, stored with the admins' answers; only sure or confirmed
// tags are shown, and the admins' list puts the most likely first.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUGS = ["sensors-test-rover", "sensors-test-arm"];
const README: Record<string, string> = {
  "sensors-test-rover": "# Rover\n\nIt keeps its heading with a BNO055.\n",
  "sensors-test-arm": "# Arm\n\nAn accelerometer in the wrist.\n",
};

// Only the README is read, by path, at the robot's commit.
const reader = {
  async file(_owner: string, name: string) {
    return new TextEncoder().encode(README[name] ?? "");
  },
} as unknown as GitHubReader;

async function robot(slug: string, parts: string[]) {
  const repo = `https://github.com/sensors-org/${slug}`;
  return db.robot.create({
    data: {
      slug,
      robotYaml: generateRobotYaml({
        format_version: "0.1",
        name: slug,
        summary: "A robot.",
        category: "rover",
        difficulty: "intermediate",
        license: { hardware: "MIT", software: "MIT" },
        source: { repository: repo },
      }),
      name: slug,
      summary: "A robot.",
      category: "rover",
      difficulty: "intermediate",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: repo,
      sourceRef: "a".repeat(40),
      status: "PUBLISHED",
      readmeFacts: { commitSha: "a".repeat(40), readme: { path: "README.md" } },
      bomItems: {
        create: parts.map((name, position) => ({
          name,
          position,
          quantity: 1,
        })),
      },
    },
  });
}

const clean = () => db.robot.deleteMany({ where: { slug: { in: SLUGS } } });
beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("sensor tags on the robots", () => {
  it("a dry run writes nothing; --apply shows only the sure ones", async () => {
    await robot("sensors-test-rover", ["RPLIDAR C1", "M3 screw"]);
    await robot("sensors-test-arm", ["Load cell 1 kg"]);
    const slugs = SLUGS;
    const dry = await storeSensors(db, reader, { apply: false, slugs });
    expect(dry.changed).toBe(2);
    expect(
      (await db.robot.findUniqueOrThrow({ where: { slug: SLUGS[0] } })).sensors,
    ).toBeNull();

    await storeSensors(db, reader, { apply: true, slugs });
    const rover = await db.robot.findUniqueOrThrow({
      where: { slug: SLUGS[0] },
    });
    expect(rover.sensorTags).toEqual(["lidar"]);
    expect(
      (await db.robot.findUniqueOrThrow({ where: { slug: SLUGS[1] } }))
        .sensorTags,
    ).toEqual([]);
    // Read again, nothing changes.
    expect(
      (await storeSensors(db, reader, { apply: true, slugs })).changed,
    ).toBe(0);
  });

  it("the admins' list puts the most likely first; an answer shows or hides it", async () => {
    await robot("sensors-test-rover", ["RPLIDAR C1"]);
    await robot("sensors-test-arm", ["Load cell 1 kg"]);
    await storeSensors(db, reader, { apply: true, slugs: SLUGS });
    const pending = (await pendingSensors(db)).filter((p) =>
      SLUGS.includes(p.slug),
    );
    // A part's loose name, a model in a README, a word in a README.
    expect(pending.map((p) => [p.slug, p.tag, p.rank])).toEqual([
      ["sensors-test-arm", "force_torque", 3],
      ["sensors-test-rover", "imu", 2],
      ["sensors-test-arm", "imu", 1],
    ]);

    const by = "sensors-test-admin";
    expect(
      await decideSensor(db, {
        slug: SLUGS[0],
        tag: "imu",
        decision: "confirmed",
        by,
      }),
    ).toBe(true);
    await decideSensor(db, {
      slug: SLUGS[1],
      tag: "force_torque",
      decision: "rejected",
      by,
    });
    expect(
      (await db.robot.findUniqueOrThrow({ where: { slug: SLUGS[0] } }))
        .sensorTags,
    ).toEqual(["lidar", "imu"]);
    expect(
      (await pendingSensors(db))
        .filter((p) => SLUGS.includes(p.slug))
        .map((p) => p.tag),
    ).toEqual(["imu"]);
    // A tag the robot does not have is refused.
    expect(
      await decideSensor(db, {
        slug: SLUGS[0],
        tag: "stereo_camera",
        decision: "confirmed",
        by,
      }),
    ).toBe(false);
    // Read again: the answers stay.
    await storeSensors(db, reader, { apply: true, slugs: SLUGS });
    expect(
      (await db.robot.findUniqueOrThrow({ where: { slug: SLUGS[0] } }))
        .sensorTags,
    ).toEqual(["lidar", "imu"]);
  });
});
