import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { checkSeed, type RepoSource, writeSeed } from "../../scripts/seed/load";
import { TEST_DATABASE_URL } from "./setup";

const prisma = createPrismaClient(TEST_DATABASE_URL);
const SHA = "b".repeat(40);
const SLUG = "db-test-rover";

const yaml = (summary: string) => `format_version: "0.1"
name: DB Test Rover
summary: ${summary}
category: rover
difficulty: intermediate
license: { hardware: CC-BY-NC-SA-4.0, software: MIT }
source: { repository: "https://github.com/test-owner/rover", ref: "${SHA}" }
files:
  bom: BOM.md
  images: ["rover.jpg"]
build_steps:
  - { title: Print, hours: 3 }
  - { title: Assemble }
`;

const bom = `| Part | Qty | Unit Cost (EU) | Buy EU |
|---|---|---|---|
| Wheel | 4 | €5 | [Shop](https://shop.example/w) |
| Raspberry Pi 5 | 1 | €60 | [Shop](https://shop.example/p) |
`;

const repo: RepoSource = {
  async tree() {
    return new Map([
      ["BOM.md", bom.length],
      ["rover.jpg", 50_000],
    ]);
  },
  async file() {
    return new TextEncoder().encode(bom);
  },
};

async function clean() {
  await prisma.robot.deleteMany({ where: { slug: SLUG } });
}

beforeAll(clean);
afterAll(async () => {
  await clean();
  await prisma.$disconnect();
});

describe("writing a seed to PostgreSQL", () => {
  it("creates the robot with its parts list and build steps", async () => {
    const check = await checkSeed(
      "rover.robot.yaml",
      yaml("A test rover."),
      repo,
    );
    expect(check.ok).toBe(true);
    await writeSeed(prisma, check);

    const robot = await prisma.robot.findUniqueOrThrow({
      where: { slug: SLUG },
      include: {
        bomItems: { orderBy: { position: "asc" } },
        buildSteps: { orderBy: { position: "asc" } },
      },
    });
    expect(robot).toMatchObject({
      status: "PUBLISHED",
      ownerId: null,
      sourceRepo: "https://github.com/test-owner/rover",
      sourceOwner: "test-owner",
      sourceRef: SHA,
      hardwareLicense: "CC-BY-NC-SA-4.0",
      commercialUse: "NO",
      category: "rover",
    });
    expect(robot.robotYaml).toContain("A test rover.");
    expect(
      robot.bomItems.map((i) => [
        i.position,
        i.name,
        i.quantity,
        i.unitPrice,
        i.currency,
        i.category,
      ]),
    ).toEqual([
      [1, "Wheel", 4, 5, "EUR", "MECHANICAL"],
      [2, "Raspberry Pi 5", 1, 60, "EUR", "ELECTRONICS"],
    ]);
    expect(robot.bomItems[0].euSupplierUrl).toBe("https://shop.example/w");
    expect(robot.buildSteps.map((s) => [s.position, s.title, s.hours])).toEqual(
      [
        [1, "Print", 3],
        [2, "Assemble", null],
      ],
    );
  });

  it("running the seed again updates the robot instead of duplicating it", async () => {
    const check = await checkSeed(
      "rover.robot.yaml",
      yaml("An updated test rover."),
      repo,
    );
    await writeSeed(prisma, check);

    const robots = await prisma.robot.findMany({
      where: { slug: SLUG },
      include: { bomItems: true, buildSteps: true },
    });
    expect(robots).toHaveLength(1);
    expect(robots[0].summary).toBe("An updated test rover.");
    expect(robots[0].bomItems).toHaveLength(2);
    expect(robots[0].buildSteps).toHaveLength(2);
  });
});

describe("cost, closed parts and the commercial-use override", () => {
  const ARM = "db-test-arm";
  const armYaml = `format_version: "0.1"
name: DB Test Arm
summary: A test arm.
category: arm
difficulty: advanced
license: { hardware: CERN-OHL-W-2.0, software: Apache-2.0 }
source: { repository: "https://github.com/test-owner/arm", ref: "${SHA}" }
estimated_cost: { amount: 972.06, currency: USD }
closed_parts:
  - { name: Control board, note: Sold only by the maker. }
`;
  const noFiles: RepoSource = {
    async tree() {
      return new Map();
    },
    async file() {
      throw new Error("no files");
    },
  };
  const override = {
    value: "UNKNOWN" as const,
    note: "The README asks to contact the creator for commercial use.",
  };

  beforeAll(() => prisma.robot.deleteMany({ where: { slug: ARM } }));
  afterAll(() => prisma.robot.deleteMany({ where: { slug: ARM } }));

  it("stores the cost with its currency and the closed parts", async () => {
    await writeSeed(
      prisma,
      await checkSeed("arm.robot.yaml", armYaml, noFiles),
    );
    const robot = await prisma.robot.findUniqueOrThrow({
      where: { slug: ARM },
    });
    expect(robot).toMatchObject({
      estimatedCost: 972.06,
      estimatedCostCurrency: "USD",
      closedParts: [{ name: "Control board", note: "Sold only by the maker." }],
      commercialUse: "YES",
      commercialUseOverride: null,
    });
  });

  it("applies the override from the seed options", async () => {
    const check = await checkSeed("arm.robot.yaml", armYaml, noFiles, {
      commercialUse: override,
    });
    await writeSeed(prisma, check);
    const robot = await prisma.robot.findUniqueOrThrow({
      where: { slug: ARM },
    });
    expect(robot).toMatchObject({
      hardwareLicense: "CERN-OHL-W-2.0",
      commercialUse: "UNKNOWN",
      commercialUseOverride: "UNKNOWN",
      commercialUseNote: override.note,
    });
  });

  it("keeps an override already in the database when the seed runs again", async () => {
    await writeSeed(
      prisma,
      await checkSeed("arm.robot.yaml", armYaml, noFiles),
    );
    const robot = await prisma.robot.findUniqueOrThrow({
      where: { slug: ARM },
    });
    expect(robot.commercialUse).toBe("UNKNOWN");
    expect(robot.commercialUseNote).toBe(override.note);
  });
});
