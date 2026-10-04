import { describe, expect, it } from "vitest";
import {
  CATEGORIES,
  DIFFICULTIES,
  robotSchema,
  type RobotYaml,
} from "@/lib/robot-yaml";

// The TypeScript types in src/lib/robot-yaml/types.ts must describe exactly
// what spec/robot.schema.json describes.

describe("types match spec/robot.schema.json", () => {
  it("categories", () => {
    expect([...CATEGORIES]).toEqual(robotSchema.properties.category.enum);
  });

  it("difficulties", () => {
    expect([...DIFFICULTIES]).toEqual(robotSchema.properties.difficulty.enum);
  });

  it("top-level fields", () => {
    // `satisfies` fails to compile if a key of RobotYaml is missing or extra.
    const fields = {
      format_version: true,
      name: true,
      summary: true,
      category: true,
      difficulty: true,
      license: true,
      source: true,
      estimated_cost_eur: true,
      build_time_hours: true,
      print_time_hours: true,
      tools: true,
      files: true,
      software: true,
      ai_models: true,
      specs: true,
      build_steps: true,
      part_links: true,
      tested: true,
      maintainers: true,
    } satisfies Record<keyof RobotYaml, true>;
    expect(Object.keys(fields).sort()).toEqual(
      Object.keys(robotSchema.properties).sort(),
    );
  });

  it("required fields", () => {
    const required: Array<keyof RobotYaml> = [
      "format_version",
      "name",
      "summary",
      "category",
      "difficulty",
      "license",
      "source",
    ];
    expect(robotSchema.required).toEqual(required);
  });
});
