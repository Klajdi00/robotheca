import { describe, expect, it } from "vitest";
import { loadingNote } from "@/lib/simulate/wait";

// Measured sizes (docs/SIM_LOAD_TIME.md and MABEL, 2026-11-04).
describe("the size and the wait before Try it loads", () => {
  it("MABEL's 65 MB: one to two minutes", () => {
    expect(loadingNote(65_460_093)).toBe(
      "This robot's files are about 65 MB: loading takes 1 to 2 minutes.",
    );
  });

  it("SO-101's 16 MB: up to a minute", () => {
    expect(loadingNote(16_100_000)).toBe(
      "This robot's files are about 16 MB: loading takes up to a minute.",
    );
  });

  it("a small robot, and the MuJoCo files' upper bound", () => {
    expect(loadingNote(800_000)).toBe(
      "This robot's files are about 800 KB: loading takes a few seconds.",
    );
    expect(loadingNote(50_000_000, true)).toBe(
      "This robot's files are at most 50 MB: loading takes 1 to 2 minutes.",
    );
  });
});
