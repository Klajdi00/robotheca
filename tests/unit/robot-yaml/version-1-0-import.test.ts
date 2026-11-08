import { describe, expect, it } from "vitest";
import type { Analysis } from "@/lib/import/analyse";
import { applyCard, cardInputOf } from "@/lib/import/card";
import type { Draft } from "@/lib/import/draft";
import { robotYamlOf } from "@/lib/import/robot-yaml";
import {
  generateRobotYaml,
  labelsFromFile,
  oldestVersionFor,
  parseRobotYaml,
  type RobotYaml,
} from "@/lib/robot-yaml";

// A creator's robotheca.yaml 1.0 going through the import (track A, step
// B): its new fields survive the card and the publish, and Robotheca keeps
// writing "0.1" for everything else.

const card: Draft = {
  name: "Arm",
  summary: "A small arm.",
  category: "arm",
  difficulty: "beginner",
  license: { hardware: "MIT", software: "MIT" },
};
const repo = "https://github.com/example/arm";

describe("the version Robotheca writes", () => {
  it("stays 0.1 for a card without 1.0 fields", () => {
    const robot = robotYamlOf(card, repo);
    expect(robot.format_version).toBe("0.1");
    expect(generateRobotYaml(robot)).toContain('format_version: "0.1"');
  });

  it.each<[string, Draft]>([
    ["files.mujoco", { ...card, files: { mujoco: "mjcf/scene.xml" } }],
    ["status end_of_life", { ...card, status: "end_of_life" }],
    [
      "a cost range",
      {
        ...card,
        estimated_cost: { amount: 50, amount_max: 60, currency: "USD" },
      },
    ],
    [
      "a code link",
      {
        ...card,
        external_links: [{ type: "code", url: "https://github.com/x/fw" }],
      },
    ],
  ])("becomes 1.0 for a card with %s, and the file is valid", (_, draft) => {
    const robot = robotYamlOf(draft, repo, "a".repeat(40));
    expect(robot.format_version).toBe("1.0");
    const text = generateRobotYaml(robot);
    expect(parseRobotYaml(text).ok).toBe(true);
  });

  it("names the newest version for data valid in none", () => {
    const { format_version: _v, ...bad } = {
      ...robotYamlOf(card, repo),
      category: "spaceship",
    } as unknown as RobotYaml;
    expect(oldestVersionFor(bad)).toBe("1.0");
  });
});

describe("the card keeps the file's cost range and note", () => {
  const analysis = {
    urdfs: [],
    found: { partsFolders: [], bomCandidates: [], images: [] },
    bom: null,
    licenses: { hardware: null, software: null, problems: [], files: [] },
  } as unknown as Analysis;
  const fromFile: Draft = {
    ...card,
    estimated_cost: {
      amount: 50,
      amount_max: 60,
      currency: "USD",
      note: "Without the camera.",
    },
  };
  const save = (amount: string, currency: string) =>
    applyCard({
      draft: fromFile,
      input: {
        ...cardInputOf(fromFile),
        cost_amount: amount,
        cost_currency: currency,
      },
      kind: "OWNER",
      analysis,
      aiFields: [],
    });

  it("keeps them when the cost is left as it was", () => {
    const { draft, errors } = save("50", "USD");
    expect(errors).toEqual({});
    expect(draft.estimated_cost).toEqual(fromFile.estimated_cost);
  });

  it("drops them when the creator changes the amount", () => {
    expect(save("80", "USD").draft.estimated_cost).toEqual({
      amount: 80,
      currency: "USD",
    });
  });

  it("drops them when the creator changes the currency", () => {
    expect(save("50", "EUR").draft.estimated_cost).toEqual({
      amount: 50,
      currency: "EUR",
    });
  });
});

describe("the End of life label from the file", () => {
  it("is added to the current labels", () => {
    expect(labelsFromFile({ status: "end_of_life" }, ["module"])).toEqual([
      "module",
      "end_of_life",
    ]);
  });

  it("changes nothing when the label is there or the status is another", () => {
    expect(labelsFromFile({ status: "end_of_life" }, ["end_of_life"])).toBe(
      null,
    );
    expect(labelsFromFile({ status: "tested" }, ["end_of_life"])).toBe(null);
    expect(labelsFromFile({}, [])).toBe(null);
  });
});
