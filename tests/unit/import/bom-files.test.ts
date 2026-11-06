import { describe, expect, it } from "vitest";
import { bomFileFor, notBomFilesFor } from "@/lib/import/bom-files";

// Parts lists named by hand, and files named like one that are not the
// robot's (Asimov 1's stool, the owner's re-read of 2026-11-06).

describe("parts-list files by repository", () => {
  it("names MABEL's parts list", () => {
    expect(bomFileFor("robotmabel", "open_mabel")).toBe(
      "hardware/bom/data/core.csv",
    );
  });

  it("never reads Asimov 1's stool list as the robot's", () => {
    expect([...notBomFilesFor("menloresearch", "asimov-1")]).toEqual([
      "mechanical/accessories/stool/BOM.csv",
    ]);
    expect([...notBomFilesFor("MenloResearch", "Asimov-1")]).toHaveLength(1);
  });

  it("leaves every other repository alone", () => {
    expect(notBomFilesFor("TheRobotStudio", "SO-ARM100").size).toBe(0);
  });
});
