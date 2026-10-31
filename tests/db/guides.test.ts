import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { GitHubReader } from "@/lib/github/types";
import { publishedGuide, publishGuide, rejectGuide } from "@/lib/guides/review";
import type { GuideSpec, GuideStep } from "@/lib/guides/types";
import { GuideError, writeGuide } from "@/lib/guides/write";
import type { ExtractRequest, LlmProvider } from "@/lib/llm/types";
import { createPrismaClient } from "@/lib/prisma-client";
import { repoTree } from "@/lib/robots/executables";
import { TEST_DATABASE_URL } from "./setup";

// Step-by-step guides (docs/GUIDES_PLAN.md): the job reads the sources at
// pinned commits, refuses licences that do not allow adaptations, writes
// and checks each section, fixes a stronger instruction in a round, stores
// a DRAFT with its cost; a person publishes (never with problems left) or
// rejects it; the robot page reads the published one.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "test-guides-robot";
const SHA = "c".repeat(40);
const REPO = "guide-test/arm";
const README = [
  "# Arm",
  "## Joint 1",
  "- Secure the top horn with a M3x6mm screw. No screws are required for the bottom horn.",
  "- See [the wiring](docs/wiring.md).",
  "",
  "## License",
  "MIT",
].join("\n");

const MIT = "SPDX-License-Identifier: MIT\n";
let licenceText = MIT;

function reader(): GitHubReader {
  const files: Record<string, string> = {
    "README.md": README,
    LICENSE: licenceText,
    "docs/wiring.md": "wires",
  };
  return {
    async repo() {
      return {
        owner: { login: "guide-test", id: 1, type: "User" },
        name: "arm",
        url: `https://github.com/${REPO}`,
        defaultBranch: "main",
        description: null,
        licenseSpdx: null,
        fork: false,
        archived: false,
        createdAt: null,
        pushedAt: null,
        stars: null,
      };
    },
    async commit(_o, _n, ref) {
      return ref;
    },
    async tree() {
      return repoTree(Object.keys(files).map((path) => ({ path, size: 10 })));
    },
    async file(_o, _n, _s, path) {
      return new TextEncoder().encode(
        files[path === "LICENSE" ? "LICENSE" : path] ?? "",
      );
    },
    async lfsPointer() {
      return null;
    },
    async isPublicMember() {
      return false;
    },
    async loginOf() {
      return null;
    },
  };
}

const step = (actions: string[]): GuideStep => ({
  title: "Joint 1",
  time: "",
  needs: ["M3x6mm screw"],
  actions,
  commands: [],
  expected: [],
  tables: [],
  warnings: [],
  media: [],
});

/** A model that first makes the instruction stronger, then keeps the creator's words. */
function model() {
  const calls: string[] = [];
  let writes = 0;
  const llm: LlmProvider = {
    name: "fake",
    async extract(request: ExtractRequest) {
      calls.push(request.schemaName);
      const usage = {
        provider: "anthropic",
        model: "claude-sonnet-5-5",
        inputTokens: 1000,
        outputTokens: 500,
      };
      if (request.schemaName === "guide_steps") {
        writes++;
        // The section the writer sees has its relative link made full.
        expect(request.user).toContain(
          `https://github.com/${REPO}/blob/${SHA}/docs/wiring.md`,
        );
        const actions =
          writes === 1
            ? [
                "Secure the top horn with a M3x6mm screw.",
                "Do not use screws for the bottom horn.",
              ]
            : [
                "Secure the top horn with a M3x6mm screw.",
                "No screws are required for the bottom horn.",
                `See [the wiring](https://github.com/${REPO}/blob/${SHA}/docs/wiring.md).`,
              ];
        return { json: { steps: [step(actions)] }, usage };
      }
      return { json: { differences: [] }, usage };
    },
    async complete() {
      throw new Error("not used");
    },
    async *stream() {
      throw new Error("not used");
    },
  } as unknown as LlmProvider;
  return { llm, calls };
}

const spec = (ref = SHA): GuideSpec => ({
  robot: SLUG,
  sources: [
    {
      repo: REPO,
      ref,
      path: "README.md",
      sections: [{ from: "## Joint 1", to: "## License" }],
    },
  ],
});

async function clean() {
  await db.robot.deleteMany({ where: { slug: SLUG } });
}

beforeAll(async () => {
  await clean();
  await db.robot.create({
    data: {
      slug: SLUG,
      status: "PUBLISHED",
      robotYaml: "name: Test",
      name: "Guide Test Arm",
      summary: "A robot for the guide tests.",
      category: "arm",
      difficulty: "beginner",
      sourceRepo: `https://github.com/${REPO}`,
      sourceOwner: "guide-test",
      sourceRef: SHA,
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
    },
  });
});

beforeEach(async () => {
  licenceText = MIT;
  const robot = await db.robot.findUniqueOrThrow({ where: { slug: SLUG } });
  await db.robotGuide.deleteMany({ where: { robotId: robot.id } });
  await db.llmSpend.deleteMany({ where: { robotId: robot.id } });
});

afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("writeGuide", () => {
  it("writes, checks, fixes a stronger instruction, and stores a draft with its cost", async () => {
    const { llm, calls } = model();
    const written = await writeGuide(
      db,
      { reader: reader(), llm, model: "claude-sonnet-5-5" },
      spec(),
    );
    // Write, check; the code check found "do not": write again, check again.
    expect(calls).toEqual([
      "guide_steps",
      "guide_differences",
      "guide_steps",
      "guide_differences",
    ]);
    expect(written).toMatchObject({ blocking: 0, steps: 1, differences: 0 });
    expect(written.costUsd).toBeCloseTo(
      (4 * (1000 * 2 + 500 * 10)) / 1_000_000,
    );

    const row = await db.robotGuide.findUniqueOrThrow({
      where: { id: written.id },
    });
    expect(row).toMatchObject({
      status: "DRAFT",
      licence: "MIT",
      shareAlike: false,
      blocking: 0,
    });
    const [section] = row.sections as unknown as Array<Record<string, unknown>>;
    expect(section).toMatchObject({
      heading: "Joint 1",
      firstLine: 2,
      lastLine: 4,
      rounds: 1,
      link: `https://github.com/${REPO}/blob/${SHA}/README.md#L2-L4`,
      unresolvedLinks: [],
    });
    expect(
      await db.llmSpend.count({
        where: {
          robotId: row.robotId,
          kind: { in: ["guide.write", "guide.check"] },
        },
      }),
    ).toBe(4);
  });

  it("refuses a licence that does not allow adaptations, before any AI call", async () => {
    licenceText = "SPDX-License-Identifier: CC-BY-NC-4.0\n";
    const { llm, calls } = model();
    await expect(
      writeGuide(
        db,
        { reader: reader(), llm, model: "claude-sonnet-5-5" },
        spec(),
      ),
    ).rejects.toMatchObject({ code: "licence" });
    expect(calls).toEqual([]);
  });

  it("reads the robot's own repository at the page's pinned commit only", async () => {
    const { llm } = model();
    await expect(
      writeGuide(
        db,
        { reader: reader(), llm, model: "claude-sonnet-5-5" },
        spec("d".repeat(40)),
      ),
    ).rejects.toBeInstanceOf(GuideError);
  });
});

describe("a person publishes or rejects", () => {
  async function draft(blocking = 0) {
    const robot = await db.robot.findUniqueOrThrow({ where: { slug: SLUG } });
    return db.robotGuide.create({
      data: {
        robotId: robot.id,
        sources: [],
        sections: [],
        licence: "MIT",
        shareAlike: false,
        model: "claude-sonnet-5-5",
        costUsd: 0.5,
        blocking,
      },
    });
  }

  it("never publishes a guide with problems left", async () => {
    const guide = await draft(2);
    expect(await publishGuide(db, guide.id, "admin")).toBe("blocked");
    expect(
      (await db.robotGuide.findUniqueOrThrow({ where: { id: guide.id } }))
        .status,
    ).toBe("DRAFT");
  });

  it("publishes, replaces the guide before, and shows the newest on the page", async () => {
    const robot = await db.robot.findUniqueOrThrow({ where: { slug: SLUG } });
    const first = await draft();
    expect(
      await publishGuide(
        db,
        first.id,
        "admin",
        new Date("2026-11-01T10:00:00Z"),
      ),
    ).toBe("ok");
    const second = await draft();
    expect(
      await publishGuide(
        db,
        second.id,
        "admin",
        new Date("2026-11-02T10:00:00Z"),
      ),
    ).toBe("ok");
    expect(
      (await db.robotGuide.findUniqueOrThrow({ where: { id: first.id } }))
        .status,
    ).toBe("REPLACED");
    expect(await publishedGuide(db, robot.id)).toMatchObject({
      licence: "MIT",
      publishedAt: new Date("2026-11-02T10:00:00Z"),
    });
    expect(await publishGuide(db, second.id, "admin")).toBe("not_draft");
  });

  it("rejects with a reason, once", async () => {
    const guide = await draft();
    expect(
      await rejectGuide(db, guide.id, "admin", "  Step 3 reads wrong.  "),
    ).toBe("ok");
    expect(
      await db.robotGuide.findUniqueOrThrow({ where: { id: guide.id } }),
    ).toMatchObject({
      status: "REJECTED",
      rejectReason: "Step 3 reads wrong.",
      reviewedById: "admin",
    });
    expect(await rejectGuide(db, guide.id, "admin", "")).toBe("not_draft");
    expect(await rejectGuide(db, "nothing", "admin", "")).toBe("not_found");
  });
});
