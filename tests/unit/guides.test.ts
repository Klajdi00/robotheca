import { describe, expect, it } from "vitest";
import {
  blockingCount,
  codeCheck,
  digitTokens,
  realDifferences,
  strengthLevels,
} from "@/lib/guides/check";
import {
  adaptationRefused,
  guideLicence,
  isShareAlike,
  licenceSentence,
} from "@/lib/guides/licence";
import {
  cutSection,
  PARTS_TABLE_NOTE,
  resolveLinks,
  SectionError,
} from "@/lib/guides/sections";
import type { GuideDifference, GuideStep } from "@/lib/guides/types";

// Step-by-step guides (docs/GUIDES_PLAN.md, the owner's additions and
// corrections of 2026-10-31): the sections, the code check, the licences.

const step = (fields: Partial<GuideStep> = {}): GuideStep => ({
  title: "Joint 1",
  time: "",
  needs: [],
  actions: [],
  commands: [],
  expected: [],
  tables: [],
  warnings: [],
  media: [],
  ...fields,
});

describe("cutSection", () => {
  const lines = [
    "# Robot",
    "## Sourcing Parts",
    "Buy these.",
    "| Part | Qty | Price |",
    "| --- | --- | --- |",
    "| STS3215 | 6 | $13.89 |",
    "Screwdrivers: #0 and #1.",
    "",
    "## Printing the Parts",
    "Use 0.2mm layers.",
    "",
    "",
  ];

  it("runs from its heading to the next one, with its line numbers", () => {
    expect(cutSection(lines, "## Printing the Parts", null)).toEqual({
      heading: "Printing the Parts",
      firstLine: 9,
      lastLine: 10,
      text: "## Printing the Parts\nUse 0.2mm layers.",
    });
  });

  it("matches a heading by its start, and leaves the parts table to the page", () => {
    const parts = cutSection(lines, "## Sourcing", "## Printing", true);
    expect(parts.text).toBe(
      [
        "## Sourcing Parts",
        "Buy these.",
        PARTS_TABLE_NOTE,
        "Screwdrivers: #0 and #1.",
      ].join("\n"),
    );
    expect(parts.lastLine).toBe(7);
    // Other tables stay (the printing section lists the files to print).
    expect(cutSection(lines, "## Sourcing", "## Printing").text).toContain(
      "| STS3215 | 6 | $13.89 |",
    );
  });

  it("says which heading it cannot find", () => {
    expect(() => cutSection(lines, "## Calibrate", null)).toThrow(SectionError);
    expect(() => cutSection(lines, "## Sourcing Parts", "## Nope")).toThrow(
      "Heading not found: ## Nope",
    );
  });
});

describe("resolveLinks", () => {
  const where = {
    repo: "acme/arm",
    sha: "a".repeat(40),
    file: "docs/source/arm.mdx",
  };
  const paths = new Set([
    "docs/source/installation.mdx",
    "docs/source/img/joint.png",
    "README.md",
    "STL/Gauges/Gauge_0.STL",
  ]);

  it("makes relative links full at the pinned commit, and lists the ones not found", () => {
    const { text, unresolved } = resolveLinks(
      [
        "See [the installation](./installation#pip).",
        "![Joint](img/joint.png)",
        '<img src="img/missing.png">',
        "[Home](../../README.md) and [elsewhere](https://example.org/x) and [up](#top)",
        "[Gauges](../../STL/Gauges) and [outside](../../../etc/passwd)",
      ].join("\n"),
      where,
      paths,
    );
    const sha = "a".repeat(40);
    expect(text).toContain(
      `[the installation](https://github.com/acme/arm/blob/${sha}/docs/source/installation.mdx#pip)`,
    );
    expect(text).toContain(
      `![Joint](https://raw.githubusercontent.com/acme/arm/${sha}/docs/source/img/joint.png)`,
    );
    expect(text).toContain(
      `[Home](https://github.com/acme/arm/blob/${sha}/README.md)`,
    );
    expect(text).toContain("[elsewhere](https://example.org/x)");
    expect(text).toContain("[up](#top)");
    expect(text).toContain(
      `[Gauges](https://github.com/acme/arm/tree/${sha}/STL/Gauges)`,
    );
    // Markdown links first, then HTML.
    expect(unresolved).toEqual(["../../../etc/passwd", "img/missing.png"]);
  });

  it("reads encoded spaces, and keeps a path with spaces one address", () => {
    const sha = "b".repeat(40);
    const { text, unresolved } = resolveLinks(
      "![Layout](../assets/3d%20print/leader.png) and [Wheel](Print%20Wheel.md)",
      { repo: "acme/rover", sha, file: "docs/Print Overview.md" },
      new Set(["assets/3d print/leader.png", "docs/Print Wheel.md"]),
    );
    expect(unresolved).toEqual([]);
    expect(text).toBe(
      `![Layout](https://raw.githubusercontent.com/acme/rover/${sha}/assets/3d%20print/leader.png) and [Wheel](https://github.com/acme/rover/blob/${sha}/docs/Print%20Wheel.md)`,
    );
  });
});

describe("the code check", () => {
  it("reads numbers, sizes, IDs and ports, not page code, addresses or list numbering", () => {
    const tokens = digitTokens(
      [
        "6. Use 4 M2x6mm screws at 12V on /dev/ttyACM0 (so101_follower).",
        '<video width="600"><source src="https://x.org/v1.mp4" type="video/mp4"></video>',
      ].join("\n"),
    );
    expect([...tokens].sort()).toEqual(
      ["/dev/ttyACM0", "12V", "4", "M2x6mm", "so101_follower"].sort(),
    );
  });

  it("flags a stronger instruction (the owner's correction 1), not a word of the same strength", () => {
    const original =
      "Secure the top horn with a M3x6mm screw. No screws are required for the bottom horn.";
    const stronger = codeCheck(original, [
      step({
        actions: [
          "Secure the top horn with a M3x6mm screw.",
          "Do not use screws for the bottom horn.",
        ],
      }),
    ]);
    expect(stronger.strength).toEqual(['"do not" (forbidden)']);
    const same = codeCheck(original, [
      step({
        actions: [
          "Secure the top horn with a M3x6mm screw.",
          "No screws are needed for the bottom horn.",
        ],
      }),
    ]);
    expect(same.strength).toEqual([]);
    // "need to" is as strong as "must" (SO-101's motor IDs, 2026-10-31);
    // "you don't need to" is "not required", never a prohibition.
    expect(
      codeCheck("All the motors need to be configured.", [
        step({ title: "Why the ids must be set", actions: [] }),
      ]).strength,
    ).toEqual([]);
    expect(strengthLevels("You don't need to glue it.")).toEqual(
      new Map([["not required", "do not need to"]]),
    );
    expect(strengthLevels("You must not, and you should.")).toEqual(
      new Map([
        ["forbidden", "must not"],
        ["recommended", "should"],
      ]),
    );
  });

  it("flags a count the original does not give (the owner's correction 2)", () => {
    const check = codeCheck("Secure the top horn with a M3x6mm screw.", [
      step({
        needs: ["M3x6mm screw (1)"],
        actions: ["Secure the top horn with a M3x6mm screw."],
      }),
    ]);
    expect(check.added).toEqual(["1"]);
    expect(check.missing).toEqual([]);
  });

  it("wants commands, output and table cells copied exactly (correction 3: tables stay tables)", () => {
    const original = [
      "| Axis | Motor | Gear Ratio |",
      "| Shoulder Lift | 2 | 1 / 345 |",
      "```bash",
      "lerobot-setup-motors --robot.port=/dev/ttyACM0",
      "```",
    ].join("\n");
    const good = codeCheck(original, [
      step({
        tables: [
          {
            caption: "",
            header: ["Axis", "Motor", "Gear Ratio"],
            rows: [["Shoulder Lift", "2", "1 / 345"]],
          },
        ],
        commands: [
          {
            label: "Command",
            code: "lerobot-setup-motors --robot.port=/dev/ttyACM0",
          },
        ],
      }),
    ]);
    expect(good).toMatchObject({ added: [], missing: [], notExact: [] });
    const bad = codeCheck(original, [
      step({
        tables: [
          {
            caption: "",
            header: ["Axis", "Motor", "Gear Ratio"],
            rows: [["Shoulder Lift", "2", "1/345"]],
          },
        ],
        commands: [
          {
            label: "",
            code: "Command: lerobot-setup-motors --robot.port=/dev/ttyACM0",
          },
        ],
      }),
    ]);
    expect(bad.notExact).toEqual([
      "Command: lerobot-setup-motors --robot.port=/dev/ttyACM0",
      "1/345",
    ]);
  });

  it("finds pictures and videos left out or added", () => {
    const original =
      'Watch <source src="https://hf.co/a.mp4" /> and https://hf.co/page';
    const check = codeCheck(original, [
      step({ media: ["https://hf.co/b.mp4"] }),
    ]);
    expect(check.badMedia).toEqual(["https://hf.co/b.mp4"]);
    expect(check.lostMedia).toEqual(["https://hf.co/a.mp4"]);
  });

  // The owner, 2026-11-04: the JPL rover's figure captions put back by hand.
  it("counts a picture's caption as part of the steps", () => {
    const original =
      '| <img src="https://example.org/a.jpg"> |\n|:-:|\n| Figure 3.18: 5V regulator headers installed |';
    const without = codeCheck(original, [
      step({ media: ["https://example.org/a.jpg"] }),
    ]);
    expect(without.missing).toContain("3.18");
    const withCaption = codeCheck(original, [
      step({
        media: ["https://example.org/a.jpg"],
        captions: ["Figure 3.18: 5V regulator headers installed"],
      }),
    ]);
    expect(withCaption.missing).not.toContain("3.18");
  });

  it("counts what blocks publishing: the code check, and what changes a fact or leaves content out", () => {
    const code = codeCheck("Use 4 screws.", [
      step({ title: "Fasten the base", actions: ["Use 4 screws."] }),
    ]);
    expect(blockingCount(code, [])).toBe(0);
    const difference = (
      kind: GuideDifference["kind"],
      changesFact: boolean,
    ) => ({
      step: 1,
      kind,
      original: "a",
      adapted: "b",
      changesFact,
      note: "",
    });
    // The owner, 2026-11-05: the second check's points about style (how
    // strong a sentence reads, the order of steps) never block.
    expect(
      blockingCount(code, [
        difference("meaning", false),
        difference("strength", true),
        difference("order", true),
        difference("changed", true),
        difference("missing", true),
      ]),
    ).toBe(2);
    // A stronger word is the code check's to catch, whatever the model says.
    const stronger = codeCheck("No screws are required.", [
      step({ title: "Horn", actions: ["Do not use screws."] }),
    ]);
    expect(blockingCount(stronger, [])).toBe(1);
  });

  it("drops the second check's confirmations: same words are no difference", () => {
    const same = {
      step: 2,
      kind: "strength" as const,
      original: "There should be no supports in the screw holes.",
      adapted: "There should be no  supports in the screw holes.",
      changesFact: false,
      note: "Not a real difference; wording is identical.",
    };
    const left = {
      ...same,
      original: "",
      adapted: "Optionally, clean the parts.",
      kind: "added" as const,
    };
    expect(realDifferences([same, left])).toEqual([left]);
  });

  it("ignores a heading's own numbering", () => {
    expect([
      ...digitTokens(
        [
          "### 1. Find the USB ports",
          "### 2. Set the motors ids",
          "### Step 1: Choose a Printer",
          "### Step 5: Remove Supports",
        ].join("\n"),
      ),
    ]).toEqual([]);
    // A value at the start of a line is still a fact.
    expect([...digitTokens("0.2mm layers\n12V: the power supply")]).toEqual([
      "0.2mm",
      "12V",
    ]);
  });

  // The five false alarms of 2026-11-05 (the owner: fix the checker, tried
  // on the real drafts first), each from a real draft.
  it("reads HTML codes as their characters (JPL rover's &rarr;)", () => {
    const original =
      "| Dupont 4p connector. From top to bottom: VCC/5V (white) &rarr; GND (yellow) |";
    const code = codeCheck(original, [
      step({
        tables: [
          {
            caption: "",
            header: [],
            rows: [
              [
                "Dupont 4p connector. From top to bottom: VCC/5V (white) → GND (yellow)",
              ],
            ],
          },
        ],
      }),
    ]);
    expect(code.notExact).toEqual([]);
    expect([...digitTokens("4pin &#8594; 2pin")]).toEqual(["4pin", "2pin"]);
  });

  it("reads bold and underline marks out of numbers and strength words", () => {
    // DigiArm: the creator's bold step numbers.
    expect([
      ...digitTokens("**1.** Insert the motor\n**2.** Close it"),
    ]).toEqual([]);
    // The JPL rover: "__Important Note if you are using a Raspberry Pi 5:__".
    const original = "__Important Note if you are using a Raspberry Pi 5:__";
    const code = codeCheck(original, [
      step({
        warnings: ["Important Note if you are using a Raspberry Pi 5:"],
      }),
    ]);
    expect(code.missing).toEqual([]);
    expect(code.strength).toEqual([]);
  });

  it("never reads a table cell as a list's numbering (Sesame)", () => {
    const original = "| 5. Calibrate & finish | 20 min |";
    const code = codeCheck(original, [
      step({
        title: "Calibrate",
        tables: [
          {
            caption: "",
            header: [],
            rows: [["5. Calibrate & finish", "20 min"]],
          },
        ],
      }),
    ]);
    expect(code.missing).toEqual([]);
    expect(code.added).toEqual([]);
  });

  it("leaves a quoted block's > marks out of sample output (JPL rover)", () => {
    const original = [
      "> [roboclaw_wrapper-1] M1 Current Error",
      "> [roboclaw_wrapper-1] M2 Current Error",
    ].join("\n");
    const code = codeCheck(original, [
      step({
        expected: [
          {
            label: "Output",
            text: "[roboclaw_wrapper-1] M1 Current Error\n[roboclaw_wrapper-1] M2 Current Error",
          },
        ],
      }),
    ]);
    expect(code.notExact).toEqual([]);
  });

  it('reads "Phase 4" in a heading as numbering (JetRacer)', () => {
    expect([
      ...digitTokens("## Phase 4 - RC transmitter modification"),
    ]).toEqual([]);
    // A count after such a word in a sentence is still a fact.
    expect([...digitTokens("Repeat the steps for 4 wheels.")]).toEqual(["4"]);
  });

  // The owner, 2026-11-06: the last three blocked guides.
  it("reads a footnote's mark in a table cell as a pointer (LeKiwi)", () => {
    const original =
      "| [Servo wheel hub](https://example.org/hub.stl) | 3 | Use Supports<sup>[1](#footnote1)</sup> |\n| [RasPi case Top](https://example.org/top.stl) | 1 | <sup>[2](#footnote2)</sup> |";
    const code = codeCheck(original, [
      step({
        title: "Print the parts",
        tables: [
          {
            caption: "Parts",
            header: [],
            rows: [
              [
                "Servo wheel hub (https://example.org/hub.stl)",
                "3",
                "Use Supports (footnote 1)",
              ],
              [
                "RasPi case Top (https://example.org/top.stl)",
                "1",
                "(footnote 2)",
              ],
            ],
          },
        ],
      }),
    ]);
    expect(code.notExact).toEqual([]);
  });

  it("reads a footnote's own label as a pointer too (LeKiwi)", () => {
    const original =
      '## Footnotes\n<a name="footnote1">1</a>: Modified from [VEX VersaHub model](https://www.vexrobotics.com/versahubs.html)\n\n<a name="footnote2">2</a>: Modified from [Micro Center model](https://www.printables.com/model/605060-raspberry-pi-5-case-wpower-button-v2)';
    const code = codeCheck(original, [
      step({
        title: "Footnotes",
        warnings: [
          "Footnote 1: Modified from [VEX VersaHub model](https://www.vexrobotics.com/versahubs.html)",
          "Footnote 2: Modified from [Micro Center model](https://www.printables.com/model/605060-raspberry-pi-5-case-wpower-button-v2)",
        ],
      }),
    ]);
    expect(code.added).toEqual([]);
    expect(code.missing).toEqual([]);
  });

  it("reads a screenshot's automatic name as no fact (Open Duck)", () => {
    expect([
      ...digitTokens(
        "![Capture d’écran du 2025-04-25 09-55-34](https://github.com/user-attachments/assets/e3c4)",
      ),
    ]).toEqual([]);
    // A picture's alt text that states a value still counts.
    expect([
      ...digitTokens("![The 12V supply](https://example.org/a.png)"),
    ]).toEqual(["12V"]);
  });

  it("lets a point a person checked against the source stop blocking (DigiArm)", () => {
    const code = codeCheck("Insert the motor.", [
      step({ title: "Wrist", actions: ["Insert the motor."] }),
    ]);
    const point = {
      step: 3,
      kind: "missing" as const,
      original: "Tower with both motors installed",
      adapted: "",
      changesFact: true,
      note: "No step inserts the second motor.",
    };
    expect(blockingCount(code, [point])).toBe(1);
    expect(
      blockingCount(code, [
        {
          ...point,
          checked: {
            by: "review-agent",
            at: "2026-11-06",
            why: "The creator inserts it in the next section.",
            source: "Insert the front motor into the tower.",
          },
        },
      ]),
    ).toBe(0);
  });
});

describe("licences", () => {
  it("allows open licences, never non-commercial, no-derivatives or none", () => {
    expect(adaptationRefused("Apache-2.0")).toBeNull();
    expect(adaptationRefused("CC-BY-SA-4.0")).toBeNull();
    expect(adaptationRefused("CERN-OHL-W-2.0")).toBeNull();
    expect(adaptationRefused("CC-BY-NC-4.0")).toBe("non-commercial licence");
    expect(adaptationRefused("CC-BY-ND-4.0")).toBe("no-derivatives licence");
    expect(adaptationRefused("NONE")).toBe("no licence");
    expect(adaptationRefused(null)).toBe("no licence");
  });

  it("keeps a share-alike licence, says so, and refuses two (the owner's addition 1)", () => {
    expect(isShareAlike("CC-BY-SA-4.0")).toBe(true);
    expect(isShareAlike("GPL-3.0-only")).toBe(true);
    expect(isShareAlike("Apache-2.0")).toBe(false);
    expect(guideLicence(["Apache-2.0", "Apache-2.0"])).toEqual({
      licence: "Apache-2.0",
      shareAlike: false,
      problem: null,
    });
    expect(guideLicence(["CC-BY-SA-4.0", "MIT"])).toMatchObject({
      shareAlike: true,
      problem: null,
    });
    expect(guideLicence(["CC-BY-SA-4.0", "GPL-3.0-only"]).problem).toMatch(
      /two share-alike/,
    );
    expect(licenceSentence("CC-BY-SA-4.0", true)).toBe(
      "This adapted guide is shared under the same licence as the original: CC-BY-SA-4.0.",
    );
    expect(licenceSentence("Apache-2.0", false)).toBe(
      "License of the original: Apache-2.0.",
    );
  });
});
