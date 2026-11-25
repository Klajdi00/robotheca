import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { relatedFor } from "@/lib/related/load";
import { generateRobotYaml } from "@/lib/robot-yaml";
import { TEST_DATABASE_URL } from "./setup";

// "Related robots" read from the database (track A, B13): the same
// linking framework, or a shared servo or motor brand found in the parts
// lists; only robots anyone can see; never the robot itself.

const db = createPrismaClient(TEST_DATABASE_URL);
const PREFIX = "track-a-related-";

async function robot(
  name: string,
  options: {
    framework?: string;
    parts?: string[];
    status?: "PUBLISHED" | "DRAFT";
    score?: number;
  } = {},
) {
  const slug = `${PREFIX}${name}`;
  const repository = `https://github.com/track-a/${slug}`;
  return db.robot.create({
    data: {
      slug,
      robotYaml: generateRobotYaml({
        format_version: "1.0",
        name,
        summary: "A robot for the related list.",
        category: "arm",
        difficulty: "beginner",
        license: { hardware: "MIT", software: "MIT" },
        source: { repository },
      }),
      name,
      summary: "A robot for the related list.",
      category: "arm",
      difficulty: "beginner",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: repository,
      sourceRef: "a".repeat(40),
      status: options.status ?? "PUBLISHED",
      buildabilityScore: options.score ?? 50,
      ...(options.framework && { software: { framework: options.framework } }),
      bomItems: {
        create: (options.parts ?? []).map((part, i) => ({
          position: i + 1,
          name: part,
          quantity: 1,
        })),
      },
    },
    include: { bomItems: true },
  });
}

async function clean() {
  const robots = await db.robot.findMany({
    where: { slug: { startsWith: PREFIX } },
    select: { id: true },
  });
  const ids = robots.map((r) => r.id);
  await db.bomItem.deleteMany({ where: { robotId: { in: ids } } });
  await db.robot.deleteMany({ where: { id: { in: ids } } });
}

beforeAll(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("the robots related to one", () => {
  it("share its framework or a main part, with the reason, the strongest link first", async () => {
    const self = await robot("self", {
      framework: "lerobot",
      parts: ["Feetech STS3215 servo", "Raspberry Pi 5", "M3 screws"],
    });
    await robot("both", {
      framework: "LeRobot",
      parts: ["STS3215 servo (Feetech)"],
      score: 10,
    });
    await robot("framework", { framework: "lerobot", score: 90 });
    await robot("servos", { parts: ["Feetech STS3250"], score: 20 });
    // A controller links nothing (the owner's rule of 2026-11-21), nor
    // does another framework.
    await robot("pi", { parts: ["Raspberry Pi Zero 2 W"], score: 95 });
    await robot("nothing", { framework: "ros2", parts: ["PicoBlade cable"] });
    // A draft is never offered.
    await robot("draft", { framework: "lerobot", status: "DRAFT" });

    const list = await relatedFor(db, self);
    const mine = list.filter((r) => r.slug.startsWith(PREFIX));
    expect(mine.map((r) => [r.slug.slice(PREFIX.length), r.reason])).toEqual([
      ["both", "Also runs LeRobot and uses Feetech servos"],
      ["framework", "Also runs LeRobot"],
      ["servos", "Also uses Feetech servos"],
    ]);
    expect(list.some((r) => r.slug === self.slug)).toBe(false);
  });

  it("is empty for a robot with no framework and no main part", async () => {
    const plain = await robot("plain", { parts: ["M3 screws", "PLA"] });
    expect(await relatedFor(db, plain)).toEqual([]);
  });
});
