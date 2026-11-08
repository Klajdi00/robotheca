import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CATEGORIES,
  CLOSED_PART_KINDS,
  DIFFICULTIES,
  EXTERNAL_LINK_TYPES_1_0,
  generateRobotYaml,
  parseRobotYaml,
  PROJECT_STATUSES_1_0,
  robotSchema,
  robotSchema1,
  type RobotYaml,
} from "@/lib/robot-yaml";
import { errorsOf, exampleYaml, expectError, minimal, root } from "./helpers";

// robotheca.yaml 1.0 (spec/robotheca-yaml-v1.0.md), approved by the owner
// on 2026-11-08: every 0.1 file stays valid; the new fields are allowed
// only in files that say "1.0".

const v1 = minimal.replace('format_version: "0.1"', 'format_version: "1.0"');

describe("the 1.0 schema", () => {
  const p = robotSchema1.properties;

  it("keeps every 0.1 field, in the same order, and the same required ones", () => {
    const old = Object.keys(robotSchema.properties);
    expect(Object.keys(p).filter((k) => old.includes(k))).toEqual(old);
    expect(Object.keys(p)).toEqual(old);
    expect(robotSchema1.required).toEqual(robotSchema.required);
  });

  it("keeps 0.1's safety rules exactly", () => {
    expect(robotSchema1.$defs).toEqual(robotSchema.$defs);
  });

  it("matches the TypeScript lists", () => {
    expect([...CATEGORIES]).toEqual(p.category.enum);
    expect([...DIFFICULTIES]).toEqual(p.difficulty.enum);
    expect([...PROJECT_STATUSES_1_0]).toEqual(p.status.enum);
    expect([...EXTERNAL_LINK_TYPES_1_0]).toEqual(
      p.external_links.items.properties.type.enum,
    );
    expect([...CLOSED_PART_KINDS]).toEqual(
      p.closed_parts.items.properties.kind.enum,
    );
  });

  it("adds only the approved fields", () => {
    const keys = (o: { properties: object }) => Object.keys(o.properties);
    const added = (a: { properties: object }, b: { properties: object }) =>
      keys(b).filter((k) => !keys(a).includes(k));
    const o = robotSchema.properties;
    expect(added(o.estimated_cost, p.estimated_cost)).toEqual([
      "amount_max",
      "note",
    ]);
    expect(added(o.files, p.files)).toEqual(["mujoco"]);
    expect(added(o.ai_models.items, p.ai_models.items)).toEqual(["license"]);
    expect(added(o.closed_parts.items, p.closed_parts.items)).toEqual(["kind"]);
    expect(p.files.properties.mujoco.$ref).toBe("#/$defs/repoPath");
  });
});

describe("both versions are read", () => {
  it("a 0.1 file is valid as before", () => {
    expect(parseRobotYaml(minimal).ok).toBe(true);
    expect(parseRobotYaml(exampleYaml).ok).toBe(true);
  });

  it("a 1.0 file with no new field is valid", () => {
    expect(parseRobotYaml(v1).ok).toBe(true);
  });

  it("the 1.0 example uses every new field and is valid", () => {
    const text = readFileSync(
      path.join(root, "spec/examples/desk-arm-01.robotheca.yaml"),
      "utf8",
    );
    const result = parseRobotYaml(text);
    expect(result.ok ? [] : result.errors).toEqual([]);
    if (!result.ok) return;
    const r = result.robot;
    expect(r.format_version).toBe("1.0");
    expect(r.estimated_cost?.amount_max).toBeGreaterThan(
      r.estimated_cost!.amount,
    );
    expect(r.estimated_cost?.note).toBeTruthy();
    expect(r.files?.mujoco).toMatch(/\.xml$/);
    expect(r.ai_models?.[0].license).toBeTruthy();
    expect(r.closed_parts?.some((c) => c.kind === "software")).toBe(true);
    expect(r.external_links?.map((l) => l.type)).toEqual(
      expect.arrayContaining(["code", "dataset"]),
    );
  });

  it("another version is refused, naming both", () => {
    const e = expectError(
      minimal.replace('format_version: "0.1"', 'format_version: "2.0"'),
      "unsupported_version",
      "format_version",
    );
    expect(e.message).toBe(
      'format_version must be "0.1" or "1.0" (in quotes). This file says "2.0".',
    );
  });
});

describe("the new fields", () => {
  const cases: Array<[string, string]> = [
    ["status: end_of_life", "status: end_of_life\n"],
    [
      "a cost range with a note",
      "estimated_cost:\n  amount: 50\n  amount_max: 60\n  currency: USD\n  note: Without the Jetson.\n",
    ],
    ["files.mujoco", "files:\n  mujoco: mjcf/scene.xml\n"],
    [
      "a weights licence",
      "ai_models:\n  - { name: Policy, url: https://huggingface.co/x/y, license: Apache-2.0 }\n",
    ],
    [
      "closed software",
      "closed_parts:\n  - { name: Vendor SDK, note: Binary only., kind: software }\n",
    ],
    [
      "code and dataset links",
      "external_links:\n  - { type: code, url: https://github.com/x/fw }\n  - { type: dataset, url: https://huggingface.co/datasets/x/y }\n",
    ],
  ];

  it.each(cases)("%s is valid in a 1.0 file", (_, lines) => {
    const result = parseRobotYaml(v1 + lines);
    expect(result.ok ? [] : result.errors).toEqual([]);
  });

  it.each(cases)("%s in a 0.1 file says it came in 1.0", (_, lines) => {
    const errors = errorsOf(minimal + lines);
    expect(errors.length).toBeGreaterThan(0);
    for (const e of errors) {
      expect(e.params.since).toBe("1.0");
      expect(e.message).toContain(
        'write format_version: "1.0" at the top of the file',
      );
    }
  });

  it("a 0.1 file with a new field: the words of the error", () => {
    const e = expectError(
      minimal + "files:\n  mujoco: mjcf/scene.xml\n",
      "unknown_field",
      "files.mujoco",
    );
    expect(e.message).toBe(
      'files.mujoco came in version 1.0. To use it, write format_version: "1.0" at the top of the file.',
    );
    const s = expectError(
      minimal + "status: end_of_life\n",
      "invalid_value",
      "status",
    );
    expect(s.message).toBe(
      'status must be one of: idea, in_progress, built, tested. The value you wrote came in version 1.0: to use it, write format_version: "1.0" at the top of the file.',
    );
  });

  it("a real typo in a 0.1 file gets no 1.0 hint", () => {
    const e = expectError(minimal + "colour: red\n", "unknown_field", "colour");
    expect(e.params.since).toBeUndefined();
    expect(e.message).toBe("colour is not a field of robotheca.yaml 0.1.");
  });

  it("an unknown field in a 1.0 file names 1.0", () => {
    const e = expectError(v1 + "colour: red\n", "unknown_field", "colour");
    expect(e.message).toBe("colour is not a field of robotheca.yaml 1.0.");
  });

  it("a range's high end below its low end is refused, with its line", () => {
    const e = expectError(
      v1 + "estimated_cost:\n  amount: 60\n  amount_max: 50\n  currency: USD\n",
      "range_order",
      "estimated_cost.amount_max",
    );
    expect(e.message).toBe(
      "estimated_cost.amount_max must be at least estimated_cost.amount, the low end of the range.",
    );
    expect(e.line).toBe(13);
  });

  it("a range of one figure is valid", () => {
    expect(
      parseRobotYaml(
        v1 +
          "estimated_cost:\n  amount: 50\n  amount_max: 50\n  currency: USD\n",
      ).ok,
    ).toBe(true);
  });

  it("closed_parts kind only takes part or software", () => {
    expectError(
      v1 + "closed_parts:\n  - { name: X, note: Y, kind: firmware }\n",
      "invalid_value",
      "closed_parts[0].kind",
    );
  });

  it("files.mujoco follows the path rules", () => {
    expectError(
      v1 + "files:\n  mujoco: ../outside/scene.xml\n",
      "unsafe_path",
      "files.mujoco",
    );
  });
});

describe("writing a 1.0 file", () => {
  it("keeps the version in its first line and round-trips", () => {
    const robot: RobotYaml = {
      format_version: "1.0",
      name: "N",
      summary: "S",
      category: "arm",
      difficulty: "beginner",
      status: "end_of_life",
      license: { hardware: "CERN-OHL-P-2.0", software: "MIT" },
      source: { repository: "https://github.com/a/b" },
      estimated_cost: {
        note: "Without the camera.",
        currency: "EUR",
        amount_max: 120,
        amount: 100,
      },
    };
    const text = generateRobotYaml(robot);
    expect(
      text.startsWith(
        "# Robot description in the robotheca.yaml format, version 1.0.",
      ),
    ).toBe(true);
    // Keys in the schema's order: amount, amount_max, currency, note.
    expect(text.indexOf("amount:")).toBeLessThan(text.indexOf("amount_max"));
    expect(text.indexOf("amount_max")).toBeLessThan(text.indexOf("currency"));
    expect(text.indexOf("currency")).toBeLessThan(text.indexOf("note"));
    const back = parseRobotYaml(text);
    expect(back.ok && back.robot).toEqual(robot);
  });
});
