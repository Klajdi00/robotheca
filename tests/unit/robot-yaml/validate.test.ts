import { describe, expect, it } from "vitest";
import { parseRobotYaml, validateRobot } from "@/lib/robot-yaml";
import { errorsOf, exampleYaml, expectError, minimal } from "./helpers";

// robot.yaml additions approved on 2026-10-10: license.documentation, status.
describe("documentation license and status", () => {
  const withFields = minimal
    .replace(
      "  software: MIT",
      "  software: MIT\n  documentation: CC-BY-SA-4.0",
    )
    .replace("difficulty: beginner", "difficulty: beginner\nstatus: built");

  it("accepts them", () => {
    const result = parseRobotYaml(withFields);
    expect(result.ok && result.robot.status).toBe("built");
    expect(result.ok && result.robot.license.documentation).toBe(
      "CC-BY-SA-4.0",
    );
  });

  it("refuses a status outside the list", () => {
    expect(
      errorsOf(withFields.replace("status: built", "status: done")).length,
    ).toBeGreaterThan(0);
  });
});

const replace = (from: string, to: string) => {
  if (!minimal.includes(from)) throw new Error(`not in minimal: ${from}`);
  return minimal.replace(from, to);
};

describe("valid files", () => {
  it("accepts the example from the spec", () => {
    const result = parseRobotYaml(exampleYaml);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.robot.name).toBe("Desk Arm 01");
    expect(result.robot.license).toEqual({
      hardware: "CERN-OHL-P-2.0",
      software: "Apache-2.0",
    });
    expect(result.robot.build_steps).toHaveLength(5);
    expect(result.robot.tested?.date).toBe("2026-09-01");
  });

  it("accepts a minimal file", () => {
    expect(parseRobotYaml(minimal).ok).toBe(true);
  });

  it("validates data that did not come from YAML (forms, JSON)", () => {
    const result = parseRobotYaml(minimal);
    if (!result.ok) throw new Error("minimal should be valid");
    expect(validateRobot(JSON.parse(JSON.stringify(result.robot))).ok).toBe(
      true,
    );
    expect(validateRobot({ ...result.robot, category: "robot" }).ok).toBe(
      false,
    );
  });
});

describe("schema errors have a code, a path, a line and a readable message", () => {
  it("missing required field", () => {
    const e = expectError(
      replace("name: Test Bot\n", ""),
      "missing_field",
      "name",
    );
    expect(e.message).toBe("name is required.");
    expect(e.line).toBeUndefined(); // missing at the top level
  });

  it("missing nested field points at the parent line", () => {
    const e = expectError(
      replace("  software: MIT\n", ""),
      "missing_field",
      "license.software",
    );
    expect(e.message).toBe("license.software is required.");
    expect(e.line).toBe(6);
  });

  it("bad enum value lists the allowed values", () => {
    const e = expectError(
      replace("category: rover", "category: robot"),
      "invalid_value",
      "category",
    );
    expect(e.line).toBe(4);
    expect(e.params.allowed).toContain("arm");
    expect(e.message).toBe(
      "category must be one of: arm, rover, humanoid, quadruped, hexapod, drone, self_driving_scale, home, other.",
    );
  });

  it("bad difficulty", () => {
    expectError(
      replace("difficulty: beginner", "difficulty: easy"),
      "invalid_value",
      "difficulty",
    );
  });

  it("summary longer than 200 characters", () => {
    const e = expectError(
      replace(
        "summary: A small robot used in tests.",
        `summary: ${"x".repeat(201)}`,
      ),
      "too_long",
      "summary",
    );
    expect(e.params).toMatchObject({ limit: 200, actual: 201 });
    expect(e.message).toBe(
      "summary must be at most 200 characters (it has 201).",
    );
  });

  it("counts characters, not bytes", () => {
    const summary = "机".repeat(200); // 600 bytes, 200 characters
    expect(
      parseRobotYaml(
        replace("summary: A small robot used in tests.", `summary: ${summary}`),
      ).ok,
    ).toBe(true);
  });

  it("empty name", () => {
    const e = expectError(
      replace("name: Test Bot", 'name: ""'),
      "empty_value",
      "name",
    );
    expect(e.message).toBe("name must not be empty.");
  });

  it("unknown top-level field points at its key", () => {
    const e = expectError(minimal + "colour: red\n", "unknown_field", "colour");
    expect(e.line).toBe(11);
    expect(e.message).toBe("colour is not a field of robotheca.yaml 0.1.");
  });

  it("unknown nested field", () => {
    expectError(
      minimal + "files:\n  stl: stl/\n",
      "unknown_field",
      "files.stl",
    );
  });

  it("format_version written as a number", () => {
    const e = expectError(
      replace('format_version: "0.1"', "format_version: 0.1"),
      "unsupported_version",
      "format_version",
    );
    expect(e.message).toBe(
      'format_version must be "0.1" or "1.0" (in quotes). This file says the number 0.1.',
    );
  });

  it("unsupported format_version", () => {
    expectError(
      replace('format_version: "0.1"', 'format_version: "0.2"'),
      "unsupported_version",
      "format_version",
    );
  });

  it("wrong type", () => {
    const e = expectError(
      minimal + "build_time_hours: long\n",
      "wrong_type",
      "build_time_hours",
    );
    expect(e.params.type).toEqual(["number"]);
    expect(e.message).toBe("build_time_hours must be a number.");
  });

  it("NaN and infinity are not numbers", () => {
    expectError(
      minimal + "estimated_cost: { amount: .nan, currency: EUR }\n",
      "wrong_type",
      "estimated_cost.amount",
    );
    expectError(minimal + "build_time_hours: .inf\n", "wrong_type");
  });

  it("negative cost", () => {
    const e = expectError(
      minimal + "estimated_cost: { amount: -5, currency: EUR }\n",
      "below_minimum",
      "estimated_cost.amount",
    );
    expect(e.params.limit).toBe(0);
  });

  it("a cost needs its currency", () => {
    expectError(
      minimal + "estimated_cost: { amount: 150 }\n",
      "missing_field",
      "estimated_cost.currency",
    );
  });

  it.each(["eur", "€", "EURO", "US"])(
    "currency %s is not an ISO 4217 code",
    (code) => {
      const e = expectError(
        minimal + `estimated_cost: { amount: 150, currency: "${code}" }\n`,
        "invalid_currency",
        "estimated_cost.currency",
      );
      expect(e.message).toBe(
        "estimated_cost.currency must be a three-letter ISO 4217 currency code in capitals, like EUR or USD.",
      );
    },
  );

  it("the old estimated_cost_eur field is not part of 0.1 any more", () => {
    expectError(
      minimal + "estimated_cost_eur: 150\n",
      "unknown_field",
      "estimated_cost_eur",
    );
  });

  it("external links: a known type and an http(s) address", () => {
    const link = (item: string) => minimal + `external_links:\n  - ${item}\n`;
    expect(
      parseRobotYaml(
        link(
          '{ type: bom, url: "https://docs.google.com/spreadsheets/d/x", label: Parts spreadsheet }',
        ),
      ).ok,
    ).toBe(true);
    expect(
      parseRobotYaml(link('{ type: video, url: "https://youtu.be/x" }')).ok,
    ).toBe(true);
    const e = expectError(
      link('{ type: blog, url: "https://x.example" }'),
      "invalid_value",
      "external_links[0].type",
    );
    expect(e.params.allowed).toEqual([
      "bom",
      "docs",
      "video",
      "forum",
      "cad",
      "shop",
    ]);
    expectError(
      link('{ type: docs, url: "javascript:alert(1)" }'),
      "unsafe_url",
      "external_links[0].url",
    );
    expectError(
      link("{ type: docs }"),
      "missing_field",
      "external_links[0].url",
    );
    expectError(
      link(
        `{ type: docs, url: "https://x.example", label: "${"x".repeat(81)}" }`,
      ),
      "too_long",
      "external_links[0].label",
    );
  });

  it("closed parts need a name and a short note", () => {
    const closed = (item: string) => minimal + `closed_parts:\n  - ${item}\n`;
    expect(
      parseRobotYaml(
        closed("{ name: Control board, note: Sold only by the maker. }"),
      ).ok,
    ).toBe(true);
    expectError(
      closed("{ name: Control board }"),
      "missing_field",
      "closed_parts[0].note",
    );
    expectError(
      closed(`{ name: Board, note: "${"x".repeat(201)}" }`),
      "too_long",
      "closed_parts[0].note",
    );
  });

  it("part_links must be whole numbers from 1", () => {
    expectError(
      minimal + "part_links:\n  arm: 0\n",
      "below_minimum",
      "part_links.arm",
    );
    expectError(
      minimal + "part_links:\n  arm: 1.5\n",
      "wrong_type",
      "part_links.arm",
    );
  });

  it("specs values are text, numbers or booleans", () => {
    const e = expectError(
      minimal + "specs:\n  dof: [1, 2]\n",
      "wrong_type",
      "specs.dof",
    );
    expect(e.message).toBe(
      "specs.dof must be text, a number or true or false.",
    );
  });

  it("array items get an index in the path", () => {
    const e = expectError(
      minimal + "build_steps:\n  - title: Print\n  - hours: 2\n",
      "missing_field",
      "build_steps[1].title",
    );
    expect(e.line).toBe(13);
  });

  it("free-form keys that are not identifiers are quoted in the path", () => {
    expectError(
      minimal + 'specs:\n  "max speed": [1]\n',
      "wrong_type",
      'specs["max speed"]',
    );
  });

  it("repository must be a URL", () => {
    expectError(
      replace(
        "repository: https://github.com/example/test-bot",
        "repository: github.com/example/test-bot",
      ),
      "invalid_url",
      "source.repository",
    );
  });

  it("tested.date must be a real date", () => {
    expectError(
      minimal + "tested:\n  date: 2026-02-30\n",
      "invalid_date",
      "tested.date",
    );
    expectError(
      minimal + "tested:\n  date: 01/09/2026\n",
      "invalid_date",
      "tested.date",
    );
  });

  it("reports every error at once, sorted by line", () => {
    const errors = errorsOf(
      'format_version: "0.1"\nname: ""\ncategory: robot\nextra: 1\n',
    );
    expect(errors.map((e) => e.code)).toEqual([
      "missing_field", // summary
      "missing_field", // difficulty
      "missing_field", // license
      "missing_field", // source
      "empty_value",
      "invalid_value",
      "unknown_field",
    ]);
  });
});

describe("safety rules for untrusted files", () => {
  const withRepository = (url: string) =>
    replace(
      "repository: https://github.com/example/test-bot",
      `repository: "${url}"`,
    );

  it.each([
    "javascript:alert(1)",
    "data:text/html;base64,PHNjcmlwdD4=",
    "file:///etc/passwd",
  ])("rejects the URL %s", (url) => {
    const e = expectError(
      withRepository(url),
      "unsafe_url",
      "source.repository",
    );
    expect(e.message).toBe(
      "source.repository must start with https:// or http://.",
    );
  });

  it("reports one error per field: a malformed unsafe URL is invalid_url", () => {
    expectError(
      withRepository("data:text/html,<script>alert(1)</script>"),
      "invalid_url",
      "source.repository",
    );
  });

  it("rejects unsafe AI model links", () => {
    expectError(
      minimal + 'ai_models:\n  - name: policy\n    url: "javascript:x()"\n',
      "unsafe_url",
      "ai_models[0].url",
    );
  });

  it.each([
    "../secrets.urdf",
    "docs/../../other-repo/x.urdf",
    "/etc/passwd",
    "~/robot.urdf",
    "C:\\\\robot.urdf",
    "C:/robot.urdf",
    "https://example.com/robot.urdf",
  ])("rejects the path %s", (value) => {
    expectError(
      minimal + `files:\n  urdf: "${value}"\n`,
      "unsafe_path",
      "files.urdf",
    );
  });

  it("checks image and build step paths too", () => {
    expectError(
      minimal + 'files:\n  images: ["ok.jpg", "../x.jpg"]\n',
      "unsafe_path",
      "files.images[1]",
    );
    expectError(
      minimal + "build_steps:\n  - title: Print\n    doc: /etc/x.md\n",
      "unsafe_path",
      "build_steps[0].doc",
    );
  });

  it("a step links to its instructions in the repository or on the web, not both", () => {
    const ok = parseRobotYaml(
      minimal +
        "build_steps:\n  - title: Print\n    doc: docs/print.md\n  - title: Assemble\n    url: https://example.com/assembly\n",
    );
    expect(ok.ok && ok.robot.build_steps?.[1].url).toBe(
      "https://example.com/assembly",
    );
    expectError(
      minimal +
        "build_steps:\n  - title: Watch\n    url: javascript:alert(1)\n",
      "unsafe_url",
      "build_steps[0].url",
    );
    expectError(
      minimal +
        "build_steps:\n  - title: Both\n    doc: docs/a.md\n    url: https://example.com/a\n",
      "conflicting_fields",
      "build_steps[0]",
    );
  });

  it.each([
    "stl/",
    "./docs/01-print.md",
    "docs/img/arm photo.jpg",
    "a..b/c.stl",
  ])("accepts the path %s", (value) => {
    expect(
      parseRobotYaml(minimal + `files:\n  parts_3d: "${value}"\n`).ok,
    ).toBe(true);
  });

  it("rejects __proto__ keys and never pollutes prototypes", () => {
    const errors = errorsOf(
      minimal + "specs:\n  __proto__: 1\n  polluted: true\n",
    );
    expect(errors.map((e) => [e.code, e.path])).toEqual([
      ["unsafe_key", "specs.__proto__"],
    ]);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});
