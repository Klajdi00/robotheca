import { parse as parseYaml } from "yaml";
import { describe, expect, it } from "vitest";
import {
  generateRobotYaml,
  parseRobotYaml,
  robotSchema,
  RobotYamlInvalidError,
  type RobotYaml,
} from "@/lib/robot-yaml";
import { exampleYaml } from "./helpers";

function read(source: string): RobotYaml {
  const result = parseRobotYaml(source);
  if (!result.ok) {
    throw new Error(result.errors.map((e) => e.message).join("\n"));
  }
  return result.robot;
}

/** Every field, with values that are easy to get wrong in YAML. */
const tricky: RobotYaml = {
  format_version: "0.1",
  name: 'Robo: the #1 "arm"',
  summary: "Line one.\nLine two, with 'quotes', émojis 🤖 and 中文.",
  category: "self_driving_scale",
  difficulty: "advanced",
  license: {
    hardware: "CERN-OHL-S-2.0 OR CC-BY-SA-4.0",
    software: "GPL-2.0-only WITH Classpath-exception-2.0",
  },
  source: {
    repository: "https://github.com/example/robo?tab=readme#top",
    ref: "007",
  },
  estimated_cost: { amount: 1280.5, currency: "EUR" },
  build_time_hours: 0,
  print_time_hours: 1e3,
  tools: ["3D printer", "yes", "no", "on", "off", "null", "~", "true", ""],
  files: {
    urdf: "description/robo.urdf",
    parts_3d: "stl/",
    cad: "cad/",
    electronics: "pcb/",
    bom: "bom.csv",
    docs: "docs/",
    simulation: "sim/",
    images: ["docs/img/a b.jpg", "- dash.png"],
  },
  software: { framework: "ros2", ros_version: "2.0" },
  ai_models: [{ name: "policy", url: "https://huggingface.co/example/policy" }],
  specs: {
    dof: 6,
    "max speed (m/s)": 1.5,
    wifi: true,
    voltage: "12",
    version: "0.1",
    built: "2026-09-01",
    octal: "0o17",
    sexagesimal: "1:30",
    "": "empty key",
  },
  build_steps: [
    { title: "Print", hours: 10, doc: "docs/01.md" },
    { title: "Assemble: carefully" },
    { title: "Calibrate", url: "https://example.com/docs/calibrate#step-2" },
  ],
  part_links: { shoulder_link: 1, "link with spaces": 2 },
  tested: { on_hardware: false, date: "2026-02-28" },
  maintainers: [{ name: "Ada", github: "ada" }, { name: "Grace" }],
  external_links: [
    {
      type: "bom",
      url: "https://docs.google.com/spreadsheets/d/x/edit?usp=sharing",
      label: "Parts spreadsheet",
    },
    { type: "video", url: "https://www.youtube.com/watch?v=abc" },
  ],
  closed_parts: [
    {
      name: "Main board: v2",
      note: 'Sold only by the maker; "no" schematics.',
    },
  ],
};

describe("robot.yaml generator", () => {
  it("round-trips the spec example: read → write → read", () => {
    const robot = read(exampleYaml);
    expect(read(generateRobotYaml(robot))).toEqual(robot);
  });

  it("round-trips every field with tricky values", () => {
    expect(read(generateRobotYaml(tricky))).toEqual(tricky);
  });

  it("is stable: writing twice gives the same text", () => {
    const once = generateRobotYaml(tricky);
    expect(generateRobotYaml(read(once))).toBe(once);
  });

  it("is read the same way by YAML 1.1 parsers (e.g. PyYAML)", () => {
    const text = generateRobotYaml(tricky);
    expect(parseYaml(text, { version: "1.1" })).toEqual(tricky);
  });

  it("quotes values that look like other types", () => {
    const text = generateRobotYaml(tricky);
    expect(text).toContain('format_version: "0.1"');
    expect(text).toContain('date: "2026-02-28"');
    expect(text).toMatch(/- "yes"\n/);
    expect(text).toMatch(/- "on"\n/);
  });

  it("writes fields in the order of the spec", () => {
    const text = generateRobotYaml({
      source: { ref: "v1", repository: "https://github.com/a/b" },
      license: { software: "MIT", hardware: "CERN-OHL-P-2.0" },
      difficulty: "beginner",
      category: "arm",
      summary: "S",
      name: "N",
      format_version: "0.1",
    });
    const topKeys = [...text.matchAll(/^([a-z_]+):/gm)].map((m) => m[1]);
    expect(topKeys).toEqual(
      Object.keys(robotSchema.properties).filter((k) => topKeys.includes(k)),
    );
    expect(text.indexOf("hardware")).toBeLessThan(text.indexOf("software"));
    expect(text.indexOf("repository")).toBeLessThan(text.indexOf("ref"));
  });

  it("starts with a comment and leaves out empty optional fields", () => {
    const robot = read(exampleYaml);
    const text = generateRobotYaml({ ...robot, tools: undefined });
    expect(
      text.startsWith(
        "# Robot description in the robotheca.yaml format, version 0.1.",
      ),
    ).toBe(true);
    expect(text).not.toContain("tools");
  });

  it("refuses to write an invalid robot", () => {
    const robot = {
      ...read(exampleYaml),
      category: "robot",
    } as unknown as RobotYaml;
    expect(() => generateRobotYaml(robot)).toThrow(RobotYamlInvalidError);
    try {
      generateRobotYaml(robot);
    } catch (e) {
      expect((e as RobotYamlInvalidError).errors[0].code).toBe("invalid_value");
    }
  });
});
