import { describe, expect, it } from "vitest";
import {
  commandHref,
  readSimCommand,
  type SimCommand,
  shownCommands,
  toolsFor,
} from "@/lib/simulate/commands";

// The Sim-ready commands (BUILD_PLAN 2b): which tools a robot gets, and
// only approved commands, in their order.

const COMMIT = "5".repeat(40);
const row = (over: Partial<Parameters<typeof readSimCommand>[0]> = {}) => ({
  id: "c1",
  tool: "mujoco",
  position: 0,
  label: "Open a model",
  code: "sim-viewer --model=/path/to/your/model.xml",
  sourceRepo: "sim-org/sim-docs",
  sourcePath: "docs/viewer.md",
  sourceCommit: COMMIT,
  lineStart: 11,
  lineEnd: 11,
  placeholder: "/path/to/your/model.xml",
  status: "approved",
  ...over,
});

describe("readSimCommand", () => {
  it("reads a stored row", () => {
    const c = readSimCommand(row())!;
    expect(c).toMatchObject({ tool: "mujoco", status: "approved" });
    expect(commandHref(c)).toBe(
      `https://github.com/sim-org/sim-docs/blob/${COMMIT}/docs/viewer.md#L11`,
    );
  });

  it("leaves out a malformed row", () => {
    expect(readSimCommand(row({ tool: "gazebo" }))).toBe(null);
    expect(readSimCommand(row({ sourceCommit: "main" }))).toBe(null);
    expect(readSimCommand(row({ lineStart: 0 }))).toBe(null);
    expect(readSimCommand(row({ lineEnd: 5 }))).toBe(null);
    expect(readSimCommand(row({ placeholder: "/elsewhere.xml" }))).toBe(null);
    expect(readSimCommand(row({ code: "  " }))).toBe(null);
  });

  it("treats anything not approved as pending", () => {
    expect(readSimCommand(row({ status: "maybe" }))?.status).toBe("pending");
  });
});

describe("which commands a robot shows", () => {
  it("gives none to a robot that is not Sim-ready", () => {
    expect(toolsFor({ simReady: false, lerobot: true })).toEqual([]);
  });

  it("gives LeRobot's training only to robots LeRobot lists", () => {
    expect(toolsFor({ simReady: true, lerobot: false })).toEqual([
      "mujoco",
      "isaac_lab",
    ]);
    expect(toolsFor({ simReady: true, lerobot: true })).toEqual([
      "mujoco",
      "isaac_lab",
      "lerobot",
      "hf_jobs",
    ]);
  });

  it("shows approved commands only, grouped by tool, in their order", () => {
    const all = [
      row({ id: "a", tool: "isaac_lab", position: 1, label: "Second" }),
      row({ id: "b", tool: "isaac_lab", position: 0, label: "First" }),
      row({ id: "c", tool: "mujoco", status: "pending" }),
      row({ id: "d", tool: "lerobot", placeholder: null, code: "train" }),
    ].map((r) => readSimCommand(r) as SimCommand);
    expect(
      shownCommands({ simReady: true, lerobot: false }, all).map((g) => [
        g.tool,
        g.commands.map((c) => c.label),
      ]),
    ).toEqual([["isaac_lab", ["First", "Second"]]]);
    expect(
      shownCommands({ simReady: true, lerobot: true }, all).map((g) => g.tool),
    ).toEqual(["isaac_lab", "lerobot"]);
  });
});
