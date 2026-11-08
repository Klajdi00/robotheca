import { describe, expect, it } from "vitest";
import {
  guideStepTexts,
  partPhrase,
  stepsNaming,
} from "@/lib/guides/part-steps";
import type { GuideSection, GuideStep } from "@/lib/guides/types";

const step = (title: string, needs: string[], actions: string[]): GuideStep =>
  ({
    title,
    time: null,
    needs,
    actions,
    commands: [],
    expected: [],
    tables: [],
    warnings: [],
    media: [],
  }) as unknown as GuideStep;

// SO-101's published guide (2026-10-31), three of its steps.
const sections = [
  { steps: [step("Print the parts", [], ["Print the Follower file."])] },
  {
    steps: [
      step(
        "Joint 1",
        ["Base", "First motor holder", "Shoulder part"],
        ["Place the first motor into the base."],
      ),
      step(
        "Joint 2",
        ["M3x6mm screw"],
        ["Attach the upper arm with 4 M3x6mm screws on each side."],
      ),
    ],
  },
] as unknown as GuideSection[];

describe("where the guide names a 3D part", () => {
  const steps = guideStepTexts(sections);

  it("numbers the steps as the page does, across sections", () => {
    expect(steps.map((s) => [s.number, s.title])).toEqual([
      [1, "Print the parts"],
      [2, "Joint 1"],
      [3, "Joint 2"],
    ]);
  });

  it("reads a part's name without file and version marks", () => {
    expect(partPhrase("upper_arm_link")).toBe("upper arm");
    expect(partPhrase("moving_jaw_so101_v1_link")).toBe("moving jaw");
    expect(partPhrase("Follower_Base.STL")).toBe("follower base");
    expect(partPhrase("base_link")).toBe("base");
    expect(partPhrase("j2_link")).toBeNull();
  });

  it("finds whole words only, in needs, title and actions", () => {
    expect(stepsNaming(steps, "base").map((s) => s.number)).toEqual([2]);
    expect(stepsNaming(steps, "upper arm").map((s) => s.number)).toEqual([3]);
    // "follower" is in step 1, but "follower base" is nowhere.
    expect(stepsNaming(steps, "follower base")).toEqual([]);
    // The guide says "forearm": a lower arm is never guessed.
    expect(stepsNaming(steps, "lower arm")).toEqual([]);
    // "arm" alone is not inside "forearm" or "upper arm"'s neighbours.
    expect(stepsNaming(steps, "arm").map((s) => s.number)).toEqual([3]);
  });
});
