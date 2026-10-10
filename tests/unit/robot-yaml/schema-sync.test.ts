import { describe, expect, it } from "vitest";
import {
  CATEGORIES,
  DIFFICULTIES,
  PROJECT_STATUSES,
  EXTERNAL_LINK_TYPES,
  robotSchema,
  type RobotYaml,
} from "@/lib/robot-yaml";

// The TypeScript types in src/lib/robot-yaml/types.ts must describe exactly
// what spec/robot.schema.json describes.

describe("types match spec/robot.schema.json", () => {
  it("categories", () => {
    expect([...CATEGORIES]).toEqual(robotSchema.properties.category.enum);
  });

  it("external link types", () => {
    expect([...EXTERNAL_LINK_TYPES]).toEqual(
      robotSchema.properties.external_links.items.properties.type.enum,
    );
  });

  it("difficulties", () => {
    expect([...DIFFICULTIES]).toEqual(robotSchema.properties.difficulty.enum);
  });

  it("project statuses", () => {
    expect([...PROJECT_STATUSES]).toEqual(robotSchema.properties.status.enum);
  });

  it("top-level fields", () => {
    // `satisfies` fails to compile if a key of RobotYaml is missing or extra.
    const fields = {
      format_version: true,
      name: true,
      summary: true,
      category: true,
      difficulty: true,
      status: true,
      license: true,
      source: true,
      estimated_cost: true,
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
      closed_parts: true,
      external_links: true,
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

describe("the safety rules live in the schema (spec v0.1)", () => {
  const p = robotSchema.properties;
  const url = { $ref: "#/$defs/webUrl" };
  const path = { $ref: "#/$defs/repoPath" };
  const freeKey = { $ref: "#/$defs/freeKey" };

  it("web addresses are http(s) only", () => {
    expect(p.source.properties.repository).toEqual(url);
    expect(p.ai_models.items.properties.url).toEqual(url);
    expect(p.external_links.items.properties.url).toEqual(url);
    expect(p.build_steps.items.properties.url.$ref).toBe(url.$ref);
    expect(robotSchema.$defs.webUrl.pattern).toBe("^https?://");
  });

  it("every file path stays inside the repository", () => {
    const { images, ...single } = p.files.properties;
    for (const field of Object.values(single)) expect(field).toEqual(path);
    expect(images.items).toEqual(path);
    expect(p.build_steps.items.properties.doc.$ref).toBe(path.$ref);
  });

  it("currencies are ISO 4217 codes", () => {
    expect(p.estimated_cost.properties.currency).toEqual({
      $ref: "#/$defs/currencyCode",
    });
    expect(robotSchema.$defs.currencyCode.pattern).toBe("^[A-Z]{3}$");
  });

  it("free-form keys cannot be __proto__", () => {
    expect(p.specs.propertyNames).toEqual(freeKey);
    expect(p.part_links.propertyNames).toEqual(freeKey);
  });
});
