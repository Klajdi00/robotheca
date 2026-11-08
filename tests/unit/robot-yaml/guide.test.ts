import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EXAMPLE_ROBOT_YAML } from "@/app/robotheca-yaml/example";
import { parseRobotYaml, robotSchema1 } from "@/lib/robot-yaml";
import { root } from "./helpers";

// The guide's example and the specification's text keep up with the 1.0
// schema (spec/robotheca.schema.json).

type Node = {
  properties?: Record<string, Node>;
  items?: Node;
};

/** Every field path of a schema: "estimated_cost.amount_max", "files.mujoco"… */
function fieldPaths(node: Node, prefix = ""): string[] {
  const props = node.properties ?? node.items?.properties;
  if (!props) return [];
  return Object.entries(props).flatMap(([key, child]) => {
    const here = prefix ? `${prefix}.${key}` : key;
    return [here, ...fieldPaths(child, here)];
  });
}

describe("the guide's example", () => {
  it("is a valid 1.0 file", () => {
    const result = parseRobotYaml(EXAMPLE_ROBOT_YAML);
    expect(result.ok ? [] : result.errors).toEqual([]);
    expect(result.ok && result.robot.format_version).toBe("1.0");
  });

  it("uses every field of 1.0", () => {
    const result = parseRobotYaml(EXAMPLE_ROBOT_YAML);
    if (!result.ok) throw new Error("invalid example");
    const used = new Set(fieldPaths(asNode(result.robot)));
    // Free keys (specs, part_links) are values, not fields.
    const missing = fieldPaths(robotSchema1 as Node).filter(
      (f) => !used.has(f),
    );
    expect(missing).toEqual([]);
  });
});

describe("the specification's text", () => {
  const text = readFileSync(
    path.join(root, "spec/robotheca-yaml-v1.0.md"),
    "utf8",
  );

  it("names every field of the schema", () => {
    const leaves = fieldPaths(robotSchema1 as Node).map((f) =>
      f.split(".").at(-1),
    );
    const missing = [...new Set(leaves)].filter(
      (name) => !text.includes(name!),
    );
    expect(missing).toEqual([]);
  });

  it("carries the licence notice and the changelog", () => {
    expect(text).toContain(
      "published by Robotheca under the\nCreative Commons Attribution 4.0 International licence (CC BY 4.0)",
    );
    expect(text).toContain("## Changelog");
    expect(text).toContain("**1.0**");
    expect(text).toContain("**0.1**");
  });
});

/** The parsed file as a schema-like tree, to list the fields it uses. */
function asNode(value: unknown): Node {
  if (Array.isArray(value)) {
    // Every item's fields count.
    const merged: Record<string, Node> = {};
    for (const item of value) {
      Object.assign(merged, asNode(item).properties ?? {});
    }
    return { items: { properties: merged } };
  }
  if (value && typeof value === "object") {
    return {
      properties: Object.fromEntries(
        Object.entries(value).map(([k, v]) => [k, asNode(v)]),
      ),
    };
  }
  return {};
}
