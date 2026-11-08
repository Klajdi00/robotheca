import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { createPrismaClient } from "@/lib/prisma-client";
import {
  addSimCommand,
  approveSimCommand,
  checkSimCommand,
  SIM_MAX_COMMANDS,
  storedSimCommands,
} from "@/lib/simulate/commands-save";
import { TEST_DATABASE_URL } from "./setup";

// The Sim-ready commands (BUILD_PLAN 2b): saved only when the code is word
// for word in the documentation at a pinned commit, pending until a person
// approves it. The file is the fixture
// tests/fixtures/github/sim-org/sim-docs/docs/viewer.md.

const db = createPrismaClient(TEST_DATABASE_URL);
const reader = fixtureReader();
const REPO = "sim-org/sim-docs";
const COMMIT = "5".repeat(40);
const DOC = `https://github.com/${REPO}/blob/${COMMIT}/docs/viewer.md`;
const VIEW = "sim-viewer --model=/path/to/your/model.xml";

const clean = () => db.simCommand.deleteMany({ where: { sourceRepo: REPO } });
beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

const add = (over: Partial<Parameters<typeof addSimCommand>[2]> = {}) =>
  addSimCommand(db, reader, {
    tool: "mujoco",
    label: "Open a model",
    code: VIEW,
    sourceUrl: DOC,
    placeholder: "/path/to/your/model.xml",
    by: "the lead",
    ...over,
  });

describe("saving a simulation command", () => {
  it("saves a command found word for word, with its lines, as pending", async () => {
    const outcome = await add();
    expect(outcome).toMatchObject({
      ok: true,
      command: {
        tool: "mujoco",
        label: "Open a model",
        code: VIEW,
        placeholder: "/path/to/your/model.xml",
        status: "pending",
        source: {
          repo: REPO,
          path: "docs/viewer.md",
          commit: COMMIT,
          lines: [11, 11],
        },
      },
    });
    expect(await storedSimCommands(db, "approved")).toEqual([]);
  });

  it("finds an indented block and an inline command too", async () => {
    const block = await add({
      tool: "hf_jobs",
      label: "Train on your own account",
      code: "sim-train --dataset=your-name/your-dataset \\\n  --job.target=small",
      placeholder: "your-name/your-dataset",
    });
    expect(block.ok && block.command.source.lines).toEqual([16, 17]);
    const inline = await add({
      label: "Check first",
      code: "sim-check --model=/path/to/your/model.xml",
    });
    expect(inline.ok && inline.command.source.lines).toEqual([19, 19]);
  });

  it("refuses a command written by someone else, a branch, a missing file, a stray placeholder", async () => {
    expect(
      await add({ code: "sim-viewer --model=robot.xml", placeholder: "" }),
    ).toMatchObject({
      ok: false,
      reason: expect.stringMatching(/not word for word/),
    });
    expect(
      await add({
        sourceUrl: `https://github.com/${REPO}/blob/main/docs/viewer.md`,
      }),
    ).toMatchObject({
      ok: false,
      reason: expect.stringMatching(/full commit/),
    });
    expect(
      await add({
        sourceUrl: `https://github.com/${REPO}/blob/${COMMIT}/docs/none.md`,
      }),
    ).toMatchObject({ ok: false, reason: expect.stringMatching(/is not in/) });
    expect(await add({ placeholder: "/elsewhere.xml" })).toMatchObject({
      ok: false,
      reason: expect.stringMatching(/not in the code/),
    });
    expect(await add({ tool: "gazebo" })).toMatchObject({ ok: false });
    expect(await db.simCommand.count({ where: { sourceRepo: REPO } })).toBe(0);
  });

  it("checks without writing for a dry run", async () => {
    const checked = await checkSimCommand(reader, {
      tool: "mujoco",
      label: "Open a model",
      code: VIEW,
      sourceUrl: DOC,
    });
    expect(checked.ok && checked.source.lines).toEqual([11, 11]);
    expect(await db.simCommand.count({ where: { sourceRepo: REPO } })).toBe(0);
  });

  it("saves a command once, and at most a few per tool", async () => {
    expect((await add()).ok).toBe(true);
    expect(await add()).toEqual({
      ok: false,
      reason: "This command is already saved.",
    });
    await db.simCommand.createMany({
      data: Array.from({ length: SIM_MAX_COMMANDS - 1 }, (_, i) => ({
        tool: "isaac_lab",
        label: `Filler ${i}`,
        code: `filler ${i}`,
        sourceRepo: REPO,
        sourcePath: "docs/viewer.md",
        sourceCommit: COMMIT,
        lineStart: 1,
        lineEnd: 1,
        checkedBy: "test",
      })),
    });
    const others = await db.simCommand.count({ where: { tool: "isaac_lab" } });
    // Other tests' rows never exist for this tool: the table is track B's.
    expect(others).toBe(SIM_MAX_COMMANDS - 1);
    expect((await add({ tool: "isaac_lab" })).ok).toBe(true);
    expect(
      await add({
        tool: "isaac_lab",
        label: "Check first",
        code: "sim-check --model=/path/to/your/model.xml",
      }),
    ).toMatchObject({
      ok: false,
      reason: expect.stringMatching(/At most/),
    });
  });

  it("shows a command only once a person approved it", async () => {
    const outcome = await add();
    if (!outcome.ok) throw new Error(outcome.reason);
    expect(await approveSimCommand(db, outcome.command.id, "the lead")).toBe(
      true,
    );
    expect(await approveSimCommand(db, outcome.command.id, "the lead")).toBe(
      false,
    );
    const shown = await storedSimCommands(db, "approved");
    expect(shown.map((c) => [c.label, c.status])).toEqual([
      ["Open a model", "approved"],
    ]);
    const row = await db.simCommand.findUniqueOrThrow({
      where: { id: outcome.command.id },
    });
    expect(row.approvedBy).toBe("the lead");
  });
});
