import { afterAll, describe, expect, it } from "vitest";
import { checkRobot, type RepoSource } from "@/lib/ingest/check";
import { saveRobot } from "@/lib/ingest/save";
import { createPrismaClient } from "@/lib/prisma-client";
import { TEST_DATABASE_URL } from "./setup";

// The "Before you build" card's last line (track A, B12): every save of a
// robot records when its facts were read, and at which commit.

const prisma = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "track-a-reading-arm";
const sha = (c: string) => c.repeat(40);

const yaml = (ref: string) => `format_version: "1.0"
name: Track A Reading Arm
summary: An arm saved twice to check when its facts were read.
category: arm
difficulty: beginner
license: { hardware: CERN-OHL-S-2.0, software: MIT }
source: { repository: "https://github.com/track-a/reading-arm", ref: "${ref}" }
`;

const noFiles: RepoSource = {
  async tree() {
    return new Map();
  },
  async file() {
    throw new Error("no file");
  },
};

afterAll(async () => {
  const robot = await prisma.robot.findUnique({ where: { slug: SLUG } });
  if (robot) {
    await prisma.robotReading.deleteMany({ where: { robotId: robot.id } });
    await prisma.robot.delete({ where: { id: robot.id } });
  }
  await prisma.$disconnect();
});

describe("when a robot's facts were read", () => {
  it("is recorded at each save, with the commit", async () => {
    const first = await checkRobot("a.yaml", yaml(sha("d")), noFiles);
    expect(first.ok).toBe(true);
    const saved = await saveRobot(prisma, first, null, {});
    const one = await prisma.robotReading.findUnique({
      where: { robotId: saved.id },
    });
    expect(one?.commit).toBe(sha("d"));

    const second = await checkRobot("a.yaml", yaml(sha("e")), noFiles);
    await saveRobot(prisma, second, null, {});
    const two = await prisma.robotReading.findUnique({
      where: { robotId: saved.id },
    });
    expect(two?.commit).toBe(sha("e"));
    expect(two!.readAt.getTime()).toBeGreaterThanOrEqual(one!.readAt.getTime());
    expect(
      await prisma.robotReading.count({ where: { robotId: saved.id } }),
    ).toBe(1);
  });
});
