import { describe, expect, it } from "vitest";
import { blockingCount, codeCheck, realDifferences } from "@/lib/guides/check";
import type { GuideDifference, GuideStep } from "@/lib/guides/types";

// The owner, 2026-10-31: "removing false alarms never hides a real change
// of meaning". Every false alarm removed from the guides' check sits here
// beside the real changes it must still stop: a fix that lets a real
// change through fails this file. Keep both lists when the check changes.

const step = (actions: string[], title = "Assemble"): GuideStep => ({
  title,
  time: "",
  needs: [],
  actions,
  commands: [],
  expected: [],
  tables: [],
  warnings: [],
  media: [],
});

const blocks = (original: string, actions: string[], title?: string) =>
  blockingCount(codeCheck(original, [step(actions, title)]), []);

describe("real changes of meaning still stop publishing", () => {
  it.each([
    [
      "the owner's case: not required → forbidden",
      "Secure the top horn with a M3x6mm screw. No screws are required for the bottom horn.",
      [
        "Secure the top horn with a M3x6mm screw.",
        "Do not use screws for the bottom horn.",
      ],
    ],
    [
      "the same with the owner's word",
      "No screws are needed for the bottom horn.",
      ["Do not use screws for the bottom horn."],
    ],
    [
      "not needed → never",
      "You don't need to glue the base.",
      ["Never glue the base."],
    ],
    [
      "recommended → required",
      "We recommend a 5V supply.",
      ["You must use a 5V supply."],
    ],
    [
      "nothing said → always",
      "Check the cabling before pressing Enter.",
      ["Always check the cabling before pressing Enter."],
    ],
    [
      "a count the original does not give",
      "Secure the top horn with a M3x6mm screw.",
      ["Secure the top horn with 1 M3x6mm screw."],
    ],
    [
      "a changed size",
      "Fasten the motor with 4 M2x6mm screws.",
      ["Fasten the motor with 4 M3x6mm screws."],
    ],
  ])("%s", (_name, original, actions) => {
    expect(blocks(original, actions)).toBeGreaterThan(0);
  });

  it("keeps a difference the second check says changes a fact; a point about style is shown, never blocking", () => {
    const code = codeCheck("You can now plug the cable.", [
      step(["Plug the cable."]),
    ]);
    const strength: GuideDifference = {
      step: 1,
      kind: "strength",
      original: "You can now plug the cable.",
      adapted: "Plug the cable.",
      changesFact: true,
      note: "Permission became an instruction.",
    };
    // The owner, 2026-11-05: how strong a sentence reads, or the order of
    // steps, never blocks; only factual errors and missing content do.
    expect(realDifferences([strength])).toEqual([strength]);
    expect(blockingCount(code, realDifferences([strength]))).toBe(0);
    const missing: GuideDifference = {
      ...strength,
      kind: "missing",
      adapted: "",
      note: "The step leaves out the cable's colour.",
    };
    expect(blockingCount(code, [strength, missing])).toBe(1);
  });
});

describe("the false alarms removed on 2026-10-31 stay removed", () => {
  it.each([
    [
      "required and needed are one strength",
      "No screws are required for the bottom horn.",
      ["No screws are needed for the bottom horn."],
      "Joint",
    ],
    [
      "need to is as strong as must",
      "All the motors need to be configured with the same baudrate.",
      ["All the motors must be configured with the same baudrate."],
      "Configure",
    ],
    [
      "a heading's step number is not a fact",
      "### Step 1: Choose a Printer\nUse 0.2mm layers.",
      ["Use 0.2mm layers."],
      "Choose a Printer",
    ],
    [
      "a heading's number is not a fact",
      "### 2. Set the motors ids\nRun the command.",
      ["Run the command."],
      "Set the motor IDs",
    ],
  ])("%s", (_name, original, actions, title) => {
    expect(blocks(original, actions, title)).toBe(0);
  });

  it("drops a confirmation that lists the same words on both sides", () => {
    const same: GuideDifference = {
      step: 2,
      kind: "strength",
      original: "There should be no supports in the screw holes.",
      adapted: "There should be no supports in the screw holes.",
      changesFact: true,
      note: "Not a real difference; wording is identical.",
    };
    expect(realDifferences([same])).toEqual([]);
  });
});

describe("batch 2's checks (2026-10-31): noise removed, real changes kept", () => {
  const withTable = (header: string[], rows: string[][]): GuideStep => ({
    ...step([], "Print the parts"),
    tables: [{ caption: "", header, rows }],
  });

  it("a footnote anchor is not a fact (Koch)", () => {
    const original =
      "Use a 0.2mm layer height<sup>[7](#myfootnote7)</sup> for all parts.";
    expect(
      blocks(original, ["Use a 0.2mm layer height for all parts."], "Print"),
    ).toBe(0);
  });

  // Koch's live draft, run again after the deploy (2026-11-04): the steps
  // wrote the markers out, and 12 blocking problems became 14.
  it("a footnote marker written out in the steps is not a fact either (Koch)", () => {
    const original = [
      "1. Precision: 0.2mm minimum height layer<sup>[7](#myfootnote7)</sup>",
      "power the leader arm using the 5V power supply<sup>[14](#myfootnote14)</sup>",
    ].join("\n");
    const check = codeCheck(original, [
      step(
        [
          "Precision: 0.2mm minimum height layer (footnote 7).",
          "Power the leader arm using the 5V power supply (see footnote 14: myfootnote14).",
        ],
        "Print",
      ),
    ]);
    expect(check.added).toEqual([]);
    expect(check.missing).toEqual([]);
    // A number of its own beside a marker still counts.
    expect(
      codeCheck(original, [
        step(
          [
            "Precision: 0.3mm minimum height layer (footnote 7).",
            "Power the leader arm using the 5V power supply.",
          ],
          "Print",
        ),
      ]).added,
    ).toEqual(["0.3mm"]);
  });

  it("a link written as words and address is the same cell (SO-ARM-102)", () => {
    const url = "https://github.com/acme/arm/blob/abc/models/leader.3mf";
    const original = `| Part | File |\n| --- | --- |\n| Leader | [Leader](${url}) |`;
    const check = codeCheck(original, [
      withTable(["Part", "File"], [["Leader", `Leader (${url})`]]),
    ]);
    expect(check.notExact).toEqual([]);
  });

  it("a cell with a changed value, or a table the creator never wrote, still blocks", () => {
    const original = "| Joint | Motor |\n| --- | --- |\n| Shoulder | 2 |";
    expect(
      codeCheck(original, [withTable(["Joint", "Motor"], [["Shoulder", "3"]])])
        .notExact,
    ).toEqual(["3"]);
    // Koch: a prose list turned into a table with headers of its own.
    const prose = "Use 0.2mm minimum height layer and ~30% infill.";
    expect(
      codeCheck(prose, [
        withTable(
          ["Setting", "Suggestion"],
          [["Layer", "0.2mm minimum height layer"]],
        ),
      ]).notExact,
    ).toEqual(["Setting", "Suggestion", "Layer"]);
  });
});
