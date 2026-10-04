import { readFileSync } from "node:fs";
import path from "node:path";
import { expect } from "vitest";
import {
  parseRobotYaml,
  type RobotYamlError,
  type RobotYamlErrorCode,
} from "@/lib/robot-yaml";

export const root = path.resolve(import.meta.dirname, "../../..");

export const exampleYaml = readFileSync(
  path.join(root, "spec/examples/desk-arm-01.robot.yaml"),
  "utf8",
);

/** A minimal valid file; tests append or replace lines. */
export const minimal = `format_version: "0.1"
name: Test Bot
summary: A small robot used in tests.
category: rover
difficulty: beginner
license:
  hardware: CERN-OHL-S-2.0
  software: MIT
source:
  repository: https://github.com/example/test-bot
`;

export function errorsOf(source: string): RobotYamlError[] {
  const result = parseRobotYaml(source);
  if (result.ok) throw new Error("expected the file to be invalid");
  return result.errors;
}

/** Assert the file fails with exactly one error with this code (and path). */
export function expectError(
  source: string,
  code: RobotYamlErrorCode,
  fieldPath?: string,
): RobotYamlError {
  const errors = errorsOf(source);
  expect(errors.map((e) => [e.code, e.path])).toEqual([
    [code, fieldPath ?? errors[0]?.path],
  ]);
  return errors[0];
}
