import { describe, expect, it } from "vitest";
import { parseRobotYaml } from "@/lib/robot-yaml";
import {
  parseGitHubRepo,
  recordFromRobotYaml,
  slugify,
} from "@/lib/robots/from-yaml";
import { exampleYaml } from "../robot-yaml/helpers";

const SHA = "5f6d2b876a53a4872e405b991dd925556c9e38a4";

function example() {
  const result = parseRobotYaml(exampleYaml);
  if (!result.ok) throw new Error("example must be valid");
  return result.robot;
}

describe("robot.yaml → database record", () => {
  it("records the documentation license and the status (2026-10-10)", () => {
    const robot = {
      ...example(),
      status: "in_progress" as const,
      license: {
        ...example().license,
        documentation: "CC-BY-SA-4.0",
      },
    };
    const { robot: record } = recordFromRobotYaml(robot, exampleYaml, SHA);
    expect(record.documentationLicense).toBe("CC-BY-SA-4.0");
    expect(record.projectStatus).toBe("IN_PROGRESS");
    const plain = recordFromRobotYaml(example(), exampleYaml, SHA).robot;
    expect(plain.documentationLicense).toBeNull();
    expect(plain.projectStatus).toBeNull();
  });

  it("derives every column from robot.yaml", () => {
    const { robot, buildSteps } = recordFromRobotYaml(
      example(),
      exampleYaml,
      SHA,
    );
    expect(robot).toMatchObject({
      slug: "desk-arm-01",
      name: "Desk Arm 01",
      category: "arm",
      difficulty: "beginner",
      estimatedCost: 150,
      estimatedCostCurrency: "EUR",
      closedParts: null,
      externalLinks: null,
      handsOnHours: 8,
      printHours: 10,
      tools: ["3D printer", "screwdriver"],
      hardwareLicense: "CERN-OHL-P-2.0",
      softwareLicense: "Apache-2.0",
      commercialUse: "YES",
      sourceRepo: "https://github.com/example/desk-arm-01",
      sourceOwner: "example",
      sourceRef: SHA,
      testedOnHardware: true,
      robotYaml: exampleYaml,
    });
    expect(robot.lastTestedAt?.toISOString()).toBe("2026-09-01T00:00:00.000Z");
    expect(robot.files?.urdf).toBe("description/arm.urdf");
    expect(buildSteps[0]).toEqual({
      position: 1,
      title: "Print the parts",
      hours: 10,
      docPath: "docs/01-print.md",
      url: null,
    });
  });

  it("stores licenses in canonical form", () => {
    const robot = {
      ...example(),
      license: { hardware: "cern-ohl-s-2.0", software: "GPL-3.0" },
    };
    const { robot: record } = recordFromRobotYaml(robot, exampleYaml, SHA);
    expect(record.hardwareLicense).toBe("CERN-OHL-S-2.0");
    expect(record.softwareLicense).toBe("GPL-3.0-only");
  });

  it("requires a pinned commit", () => {
    expect(() => recordFromRobotYaml(example(), exampleYaml, "v1.0")).toThrow(
      /commit SHA/,
    );
  });

  it("has no owner for repositories outside GitHub", () => {
    const robot = {
      ...example(),
      source: { repository: "https://gitlab.com/a/b" },
    };
    expect(
      recordFromRobotYaml(robot, exampleYaml, SHA).robot.sourceOwner,
    ).toBeNull();
  });
});

describe("helpers", () => {
  it.each([
    ["SO-101", "so-101"],
    ["reBot DevArm B601-DM", "rebot-devarm-b601-dm"],
    ["Koch v1.1", "koch-v1-1"],
    ["Robô Ágil", "robo-agil"],
  ])("slug of %s", (name, slug) => {
    expect(slugify(name)).toBe(slug);
  });

  it("reads GitHub repository URLs", () => {
    expect(
      parseGitHubRepo("https://github.com/TheRobotStudio/SO-ARM100.git/"),
    ).toEqual({
      owner: "TheRobotStudio",
      repo: "SO-ARM100",
      url: "https://github.com/TheRobotStudio/SO-ARM100",
    });
    expect(parseGitHubRepo("https://gitlab.com/a/b")).toBeNull();
    expect(parseGitHubRepo("https://github.com/only-owner")).toBeNull();
  });
});
