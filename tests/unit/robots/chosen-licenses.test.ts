import { describe, expect, it } from "vitest";
import { chosenOnRobotheca } from "@/lib/robots/chosen-licenses";

// The robot page's note "The creator chose the … license on Robotheca"
// (2026-10-16): UniQuad and the UGV LiDAR Platform, suggested by Robotheca
// from repositories without license files, said their creators had chosen.

const creator = { from: "creator" };

describe("licenses chosen on Robotheca", () => {
  it("an owner's choice without a license file is shown", () => {
    expect(
      chosenOnRobotheca({
        addedVia: "OWNER",
        hardwareLicense: "CERN-OHL-S-2.0",
        softwareLicense: "MIT",
        licenseSources: {
          hardware: creator,
          software: { from: "file", path: "LICENSE" },
        },
      }),
    ).toEqual(["hardware"]);
  });

  it("a suggestion without license files is not a choice", () => {
    expect(
      chosenOnRobotheca({
        addedVia: "SUGGESTION",
        hardwareLicense: "NONE",
        softwareLicense: "NONE",
        licenseSources: { hardware: creator, software: creator },
      }),
    ).toEqual([]);
  });

  it("NONE is never a chosen license, even for an owner", () => {
    expect(
      chosenOnRobotheca({
        addedVia: "OWNER",
        hardwareLicense: "NONE",
        softwareLicense: "MIT",
        licenseSources: { hardware: creator, software: creator },
      }),
    ).toEqual(["software"]);
  });
});
