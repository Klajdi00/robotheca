import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseRobotYaml } from "@/lib/robot-yaml";
import { checkRobotYaml as check } from "../../../tools/validate-robot-yaml/validate.mjs";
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
