import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { parseGitHubRepo } from "@/lib/robots/from-yaml";
import {
  checkRobot,
  type RepoSource,
  type EditorialOptions,
} from "@/lib/ingest/check";
import { saveRobot } from "@/lib/ingest/save";
import { buildModel, type PlannedModel } from "@/lib/ingest/model";
import { OPT_OUT_NOTE, setPreviewOptOut } from "@/lib/ingest/opt-out";
import { cubeStl } from "../fixtures/stl";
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
    const check = await checkRobot(
      "rover.robot.yaml",
      yaml("A test rover."),
      repo,
    );
    expect(check.ok).toBe(true);
    await saveRobot(prisma, check);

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
    const check = await checkRobot(
      "rover.robot.yaml",
      yaml("An updated test rover."),
      repo,
    );
    await saveRobot(prisma, check);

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
    await saveRobot(
      prisma,
      await checkRobot("arm.robot.yaml", armYaml, noFiles),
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
    const check = await checkRobot("arm.robot.yaml", armYaml, noFiles, {
      commercialUse: override,
    });
    await saveRobot(prisma, check);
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
    await saveRobot(
      prisma,
      await checkRobot("arm.robot.yaml", armYaml, noFiles),
    );
    const robot = await prisma.robot.findUniqueOrThrow({
      where: { slug: ARM },
    });
    expect(robot.commercialUse).toBe("UNKNOWN");
    expect(robot.commercialUseNote).toBe(override.note);
  });
});

describe("3D model and stored preview", () => {
  const SLUG3D = "db-test-arm-3d";
  const urdf = `<?xml version="1.0"?>
<robot name="arm">
  <link name="base"><visual><geometry><mesh filename="meshes/base.stl"/></geometry></visual></link>
  <link name="arm"><visual><geometry><mesh filename="meshes/arm.stl"/></geometry></visual></link>
  <joint name="j" type="revolute"><parent link="base"/><child link="arm"/><origin xyz="0 0 0.1"/></joint>
</robot>`;
  const stl = cubeStl(0.05);
  const repo3d: RepoSource = {
    async tree() {
      return new Map([
        ["robot/arm.urdf", urdf.length],
        ["robot/meshes/base.stl", stl.byteLength],
        ["robot/meshes/arm.stl", stl.byteLength],
        ["robot/BOM.md", bom.length],
      ]);
    },
    async file(_repo, _sha, path) {
      if (path.endsWith(".md")) return new TextEncoder().encode(bom);
      return path.endsWith(".urdf") ? new TextEncoder().encode(urdf) : stl;
    },
  };
  const armYaml = (hardware: string) => `format_version: "0.1"
name: DB Test Arm 3D
summary: A test arm with a URDF.
category: arm
difficulty: beginner
license: { hardware: ${hardware}, software: MIT }
source: { repository: "https://github.com/test-owner/arm3d", ref: "${SHA}" }
files: { urdf: robot/arm.urdf, bom: robot/BOM.md }
`;

  async function seed(hardware: string, options: EditorialOptions = {}) {
    const check = await checkRobot(
      "arm3d.robot.yaml",
      armYaml(hardware),
      repo3d,
      options,
    );
    expect(check.model && "plan" in check.model).toBe(true);
    const existing = await prisma.robot.findUnique({
      where: { slug: SLUG3D },
      select: { previewOptOut: true },
    });
    const model = await buildModel({
      model: check.model as Extract<PlannedModel, { plan: unknown }>,
      robot: check.robot!,
      github: parseGitHubRepo("https://github.com/test-owner/arm3d")!,
      sha: SHA,
      source: repo3d,
      commercialUse: check.record!.robot.commercialUse,
      previewOptOut: existing?.previewOptOut ?? false,
    });
    await saveRobot(prisma, check, model);
    return prisma.robot.findUniqueOrThrow({
      where: { slug: SLUG3D },
      include: { model: true },
    });
  }

  beforeAll(() => prisma.robot.deleteMany({ where: { slug: SLUG3D } }));
  afterAll(() => prisma.robot.deleteMany({ where: { slug: SLUG3D } }));

  it("stores the original file list and the converted preview", async () => {
    const robot = await seed("CERN-OHL-P-2.0");
    expect(robot.model).toMatchObject({
      kind: "URDF",
      urdfPath: "robot/arm.urdf",
      originalsPath: "robot",
      missing: [],
      converterVersion: "2",
      previewNote: null,
    });
    expect(
      (robot.model!.files as Array<{ path: string }>).map((f) => f.path),
    ).toEqual([
      "robot/arm.urdf",
      "robot/meshes/base.stl",
      "robot/meshes/arm.stl",
    ]);
    expect(robot.model!.previewGlb!.byteLength).toBe(robot.model!.previewBytes);
    // Two files of 12 triangles each.
    expect(robot.model!.previewTriangles).toBe(24);
  });

  it("an opt-out deletes the preview and survives the next seed", async () => {
    expect(await setPreviewOptOut(prisma, SLUG3D, true)).toEqual({
      name: "DB Test Arm 3D",
    });
    let robot = await prisma.robot.findUniqueOrThrow({
      where: { slug: SLUG3D },
      include: { model: true },
    });
    expect(robot.previewOptOut).toBe(true);
    expect(robot.model).toMatchObject({
      previewGlb: null,
      previewBytes: null,
      previewNote: OPT_OUT_NOTE,
    });
    // The original file list stays: the viewer uses it.
    expect(robot.model!.originalBytes).toBeGreaterThan(0);

    robot = await seed("CERN-OHL-P-2.0");
    expect(robot.previewOptOut).toBe(true);
    expect(robot.model?.previewGlb).toBeNull();

    await setPreviewOptOut(prisma, SLUG3D, false);
    robot = await seed("CERN-OHL-P-2.0");
    expect(robot.model?.previewGlb).not.toBeNull();
    expect(await setPreviewOptOut(prisma, "no-such-robot", true)).toBeNull();
  });

  it("stores no preview when commercial use is not allowed", async () => {
    const robot = await seed("CC-BY-NC-SA-4.0");
    expect(robot.commercialUse).toBe("NO");
    expect(robot.model).toMatchObject({
      previewGlb: null,
      previewNote:
        "Commercial use is not confirmed for this robot, so no preview is stored.",
    });
  });

  it("stores part links added by Robotheca apart from the creator's", async () => {
    const partLinks = {
      links: { "base.stl": 2 },
      evidence: "The README lists the base servo.",
    };
    let robot = await seed("CERN-OHL-P-2.0", { partLinks });
    expect(robot.partLinks).toBeNull();
    expect(robot.robothecaPartLinks).toEqual(partLinks);

    // Kept when the seed runs again without the option.
    robot = await seed("CERN-OHL-P-2.0");
    expect(robot.robothecaPartLinks).toEqual(partLinks);

    // A link to a line or a mesh that does not exist stops the seed.
    const check = await checkRobot("arm3d.robot.yaml", armYaml("MIT"), repo3d, {
      partLinks: { links: { "base.stl": 5, "wheel.stl": 1 }, evidence: "x" },
    });
    expect(check.ok).toBe(false);
    expect(check.problems).toEqual([
      "seed option partLinks: base.stl points to line 5, but the parts list has 2 lines",
      "seed option partLinks: wheel.stl is not a link or mesh of the 3D model",
    ]);
  });
});
