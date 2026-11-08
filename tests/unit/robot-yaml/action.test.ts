import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseRobotYaml } from "@/lib/robot-yaml";
import { EXAMPLE_ROBOT_YAML } from "@/app/robotheca-yaml/example";
import {
  checkRobotYaml as check,
  FILE_NAMES,
  versionOf,
} from "../../../tools/validate-robot-yaml/validate.mjs";
import { exampleYaml, minimal, root } from "./helpers";

// The robot.yaml GitHub Action (tools/validate-robot-yaml, step A3 of
// docs/RELIABILITY_PLAN.md) checks a file as robotheca.org does: the same
// schema, the same verdict, each problem on its line.

describe("the robot.yaml GitHub Action", () => {
  it("carries an exact copy of spec/robot.schema.json", () => {
    const read = (file: string) =>
      JSON.parse(readFileSync(path.join(root, file), "utf8"));
    expect(read("tools/validate-robot-yaml/robot.schema.json")).toEqual(
      read("spec/robot.schema.json"),
    );
  });

  it("accepts what robotheca.org accepts", () => {
    for (const text of [exampleYaml, minimal]) {
      expect(parseRobotYaml(text).ok).toBe(true);
      expect(check(text)).toEqual([]);
    }
  });

  it("rejects what robotheca.org rejects, on the right line", () => {
    const cases: Array<[string, number, RegExp]> = [
      [minimal.replace("category: rover", "category: toaster"), 4, /category/],
      [minimal.replace("name: Test Bot\n", ""), 1, /missing field "name"/],
      [`${minimal}colour: red\n`, 11, /unknown field "colour"/],
      [minimal.replace("  software: MIT\n", ""), 6, /"software"/],
      [
        `${minimal}estimated_cost: { amount: -5, currency: EUR }\n`,
        11,
        /amount/,
      ],
      // The YAML reader notices the missing "]" at the end of the file.
      ["name: [unclosed\n", 2, /Not valid YAML/],
    ];
    for (const [text, line, message] of cases) {
      expect(parseRobotYaml(text).ok).toBe(false);
      const problems = check(text);
      expect(problems.length).toBeGreaterThan(0);
      expect(problems.some((p) => message.test(p.message))).toBe(true);
      expect(problems.find((p) => message.test(p.message))?.line).toBe(line);
    }
  });
});

// Version 1.1 of the Action (proposed 2026-11-08): robotheca.yaml 1.0 and
// both file names. Publishing it waits for the owner.
describe("the Action and robotheca.yaml 1.0", () => {
  const v1 = minimal.replace('format_version: "0.1"', 'format_version: "1.0"');

  it("carries an exact copy of spec/robotheca.schema.json", () => {
    const read = (file: string) =>
      JSON.parse(readFileSync(path.join(root, file), "utf8"));
    expect(read("tools/validate-robot-yaml/robotheca.schema.json")).toEqual(
      read("spec/robotheca.schema.json"),
    );
  });

  it("looks for robotheca.yaml first, then robot.yaml", () => {
    expect(FILE_NAMES).toEqual(["robotheca.yaml", "robot.yaml"]);
  });

  it("accepts the 1.0 example and the guide's example, as robotheca.org does", () => {
    const example = readFileSync(
      path.join(root, "spec/examples/desk-arm-01.robotheca.yaml"),
      "utf8",
    );
    for (const text of [example, EXAMPLE_ROBOT_YAML, v1]) {
      expect(parseRobotYaml(text).ok).toBe(true);
      expect(check(text)).toEqual([]);
    }
  });

  it("refuses a 1.0 field in a 0.1 file, as robotheca.org does", () => {
    const text = `${minimal}files:\n  mujoco: mjcf/scene.xml\n`;
    expect(parseRobotYaml(text).ok).toBe(false);
    const problems = check(text);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatchObject({ line: 12 });
    expect(problems[0].message).toMatch(/unknown field "mujoco"/);
  });

  it("refuses a range whose high end is below its low end, on its line", () => {
    const text = `${v1}estimated_cost:\n  amount: 60\n  amount_max: 50\n  currency: USD\n`;
    expect(parseRobotYaml(text).ok).toBe(false);
    expect(check(text)).toEqual([
      {
        line: 13,
        message:
          "/estimated_cost/amount_max: must be at least estimated_cost.amount",
      },
    ]);
  });

  it("names the version a file is checked against", () => {
    expect(versionOf({ format_version: "0.1" })).toBe("0.1");
    expect(versionOf({ format_version: "1.0" })).toBe("1.0");
    expect(versionOf({})).toBe("1.0");
  });
});
