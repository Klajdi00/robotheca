import { describe, expect, it } from "vitest";
import { classifyLicense, formatSpdx, parseSpdx } from "@/lib/licenses";
import { BASED_ON, basedOnFor } from "@/lib/robots/based-on";

// "Includes" and "Based on" (the owner, 2026-11-05): each part's licenses as
// read from its own repository, pinned to a commit.

describe("the designs a robot is built from", () => {
  it("are found by repository, whatever its case", () => {
    expect(
      basedOnFor("https://github.com/RobotMabel/open_mabel")?.parts.map(
        (p) => p.name,
      ),
    ).toEqual(["OpenArm", "ORCA Hand"]);
    expect(basedOnFor("https://github.com/raspibotics/MABEL")).toBeUndefined();
  });

  it("carry canonical licenses, each with its file at a full commit", () => {
    for (const robot of BASED_ON) {
      for (const part of robot.parts) {
        expect(part.licenses.length).toBeGreaterThan(0);
        for (const l of part.licenses) {
          const parsed = parseSpdx(l.license);
          expect(parsed && formatSpdx(parsed)).toBe(l.license);
          expect(l.commit).toMatch(/^[0-9a-f]{40}$/);
          expect(l.repo).toMatch(/^https:\/\/github\.com\/[^/]+\/[^/]+$/);
        }
      }
    }
  });

  it("MABEL's parts allow commercial use: Ready to build and the score stay", () => {
    const mabel = basedOnFor("https://github.com/robotmabel/open_mabel");
    const uses = mabel?.parts.flatMap((p) =>
      p.licenses.map((l) => classifyLicense(l.license).commercialUse),
    );
    expect(uses).toEqual(["YES", "YES", "YES"]);
  });
});
