import { describe, expect, it } from "vitest";
import { classifyTree } from "@/lib/import/classify";
import {
  checkRobothecaYaml,
  fileNameNote,
  MAX_BYTES,
  robothecaYamlRedirects,
  statedCostOf,
  tooLargeResult,
} from "@/lib/robot-yaml";
import { simReadyHint } from "@/lib/robot-yaml/sim-ready-line";
import { errorsOf, minimal } from "./helpers";

// The checker's words (/robotheca-yaml/check) and the new file name
// (docs/tracks/a-standard.md item 1).

describe("YAML mistakes in plain words", () => {
  const cases: Array<[string, string, string, number]> = [
    [
      "a tab",
      minimal.replace("  software: MIT", "\tsoftware: MIT"),
      "This is not valid YAML: a line is indented with a tab. Indent with spaces only.",
      8,
    ],
    [
      "a line indented too little",
      minimal.replace("  software: MIT", " software: MIT"),
      "This is not valid YAML: the lines are not lined up. Fields of the same level must start in the same column, indented with spaces.",
      8,
    ],
    [
      "a line indented too far",
      minimal.replace("  software: MIT", "    software: MIT"),
      'This is not valid YAML: a value holds ": " (a colon and a space), or a line is indented too far. Put such a value in quotes, and start fields of the same level in the same column.',
      7,
    ],
    [
      "an unclosed quote",
      minimal.replace("name: Test Bot", 'name: "Test Bot'),
      "This is not valid YAML: a text in quotes has no closing quote.",
      11,
    ],
    [
      "a field without its colon",
      minimal.replace("difficulty: beginner", "difficulty"),
      'This is not valid YAML: a line has no ":" after its field name. Write each field as name: value.',
      5,
    ],
    [
      "a colon inside a value",
      minimal.replace(
        "summary: A small robot used in tests.",
        "summary: Robot: a small one",
      ),
      'This is not valid YAML: a value holds ": " (a colon and a space), or a line is indented too far. Put such a value in quotes, and start fields of the same level in the same column.',
      3,
    ],
    [
      "a value starting with @",
      minimal.replace("name: Test Bot", "name: @bot"),
      "This is not valid YAML: a value starts with a sign YAML keeps for itself (such as @ or `). Put the value in quotes.",
      2,
    ],
    [
      "an unclosed list",
      minimal + "tags: [arm, small\nfoo: bar\n",
      "This is not valid YAML: a list in [ ] is not closed with ].",
      12,
    ],
  ];

  it.each(cases)("%s", (_, source, message, line) => {
    const errors = errorsOf(source);
    expect(errors[0].code).toBe("yaml_syntax");
    expect(errors[0].message).toBe(message);
    expect(errors[0].line).toBe(line);
  });

  it("says one mistake once", () => {
    const errors = errorsOf("summary: Robot: a thing\n");
    expect(errors).toHaveLength(1);
  });

  it("keeps the library's words for a rare mistake", () => {
    const errors = errorsOf("a: !!binary aGVsbG8=\nb: &x 1\nc: *y\n");
    expect(errors.every((e) => e.message.length > 0)).toBe(true);
  });
});

describe("the checker", () => {
  it("accepts a valid file", () => {
    const check = checkRobothecaYaml(minimal, "robotheca.yaml");
    expect(check.result.ok).toBe(true);
    expect(check.nameNote).toBe("ok");
    expect(check.robocorp).toBe(false);
  });

  it("has no name note for pasted text", () => {
    expect(checkRobothecaYaml(minimal).nameNote).toBeNull();
  });

  it.each([
    ["robotheca.yaml", "ok"],
    ["robot.yaml", "old_name"],
    ["robotheca.yml", "other_name"],
    ["Robot.yaml", "other_name"],
    ["my-robot.yaml", "other_name"],
    ["C:\\fakepath\\robot.yaml", "old_name"],
  ])("names %s as %s", (name, note) => {
    expect(fileNameNote(name)).toBe(note);
  });

  it("recognises Robocorp's robot.yaml", () => {
    const check = checkRobothecaYaml(
      "tasks:\n  Run:\n    shell: python -m robot tasks.robot\ncondaConfigFile: conda.yaml\n",
      "robot.yaml",
    );
    expect(check.result.ok).toBe(false);
    expect(check.robocorp).toBe(true);
  });

  it("does not take an ordinary mistake for Robocorp's file", () => {
    expect(checkRobothecaYaml(minimal + "colour: red\n").robocorp).toBe(false);
  });

  it("explains a file too large to read", () => {
    const result = tooLargeResult();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0].message).toBe(
        `The file is too large. robotheca.yaml files must be at most ${MAX_BYTES / 1024} KB.`,
      );
    }
  });
});

describe("the name robotheca.yaml", () => {
  it("is read first by the import, robot.yaml after", () => {
    const both = new Map([
      ["robot.yaml", 300],
      ["robotheca.yaml", 300],
      ["README.md", 100],
    ]);
    expect(classifyTree(both, []).robotYaml).toBe("robotheca.yaml");
    const old = new Map([["robot.yaml", 300]]);
    expect(classifyTree(old, []).robotYaml).toBe("robot.yaml");
    const nested = new Map([["docs/robotheca.yaml", 300]]);
    expect(classifyTree(nested, []).robotYaml).toBeNull();
  });

  it("keeps the old addresses as permanent redirects", () => {
    expect(robothecaYamlRedirects()).toEqual([
      {
        source: "/robot-yaml",
        destination: "/robotheca-yaml",
        permanent: true,
      },
      {
        source: "/robot-yaml/:path*",
        destination: "/robotheca-yaml/:path*",
        permanent: true,
      },
      {
        source: "/robots/:slug/robot.yaml",
        destination: "/robots/:slug/robotheca.yaml",
        permanent: true,
      },
    ]);
  });
});

describe("the cost a file states", () => {
  it("is written as robot pages write it, never converted", () => {
    expect(statedCostOf({})).toBeNull();
    expect(
      statedCostOf({ estimated_cost: { amount: 150, currency: "EUR" } }),
    ).toEqual({ amount: "€150", note: null });
    expect(
      statedCostOf({
        estimated_cost: {
          amount: 50,
          amount_max: 60,
          currency: "USD",
          note: "Without the camera.",
        },
      }),
    ).toEqual({ amount: "$50–$60", note: "Without the camera." });
    expect(
      statedCostOf({ estimated_cost: { amount: 2400, currency: "CNY" } })
        ?.amount,
    ).toBe("¥2,400");
  });
});

describe("the checker's Sim-ready line", () => {
  it("names the MuJoCo file first, else the URDF, else nothing", () => {
    expect(
      simReadyHint({ files: { urdf: "a.urdf", mujoco: "mjcf/scene.xml" } }),
    ).toEqual({ model: "mjcf/scene.xml", kind: "mujoco" });
    expect(simReadyHint({ files: { urdf: "urdf/arm.urdf" } })).toEqual({
      model: "urdf/arm.urdf",
      kind: "urdf",
    });
    expect(simReadyHint({ files: { cad: "cad/" } })).toEqual({
      model: null,
      kind: null,
    });
    expect(simReadyHint({})).toEqual({ model: null, kind: null });
  });
});
