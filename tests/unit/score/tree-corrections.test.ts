import { describe, expect, it } from "vitest";
import { correctedTreeFacts } from "@/lib/score/tree-corrections";

const found = {
  printableParts: 312,
  cadFiles: 3,
  simulationFiles: 63,
  code: true,
  partsListDocument: null,
};

describe("a repository's corrected file counts", () => {
  it("MABEL: no print-ready parts, one zipped STEP assembly", () => {
    expect(
      correctedTreeFacts("https://github.com/RobotMabel/open_mabel", found),
    ).toEqual({ ...found, printableParts: 0, cadFiles: 1 });
  });

  it("another repository keeps what was counted", () => {
    expect(correctedTreeFacts("https://github.com/maker/arm", found)).toBe(
      found,
    );
  });
});
