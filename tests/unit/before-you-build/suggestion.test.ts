import { afterEach, describe, expect, it, vi } from "vitest";
import type { RobotYaml } from "@/lib/robot-yaml/types";
import { SUGGESTIONS_OPEN, suggestionsShown } from "@/lib/suggestions/fields";
import {
  applyToRobotYaml,
  currentValue,
  describeValue,
  readSuggestion,
  type SuggestionInput,
} from "@/lib/suggestions/suggestion";

// "Suggest a correction" (track A, B12): what a person typed, read the
// way the server reads it, and what an accepted one changes.

const base: SuggestionInput = {
  field: "cost",
  source: "https://example.test/shop",
  credit: false,
};

describe("reading a suggestion", () => {
  it("reads a cost with a comma and a lower-case currency", () => {
    expect(
      readSuggestion({ ...base, amount: " 245,50 ", currency: "eur" }),
    ).toEqual({
      ok: true,
      value: { field: "cost", amount: 245.5, currency: "EUR" },
      source: "https://example.test/shop",
      credit: false,
    });
  });

  it("refuses a cost of zero, a negative one, or a bad currency", () => {
    for (const amount of ["0", "-5", "abc", ""]) {
      const r = readSuggestion({ ...base, amount, currency: "EUR" });
      expect(r.ok).toBe(false);
    }
    const r = readSuggestion({ ...base, amount: "12", currency: "euro" });
    expect(r).toEqual({
      ok: false,
      errors: { value: "A three-letter currency code, like EUR or USD." },
    });
  });

  it("needs a source of 5 to 300 characters", () => {
    const short = readSuggestion({
      ...base,
      amount: "12",
      currency: "EUR",
      source: " a  b ",
    });
    expect(short.ok === false && short.errors.source).toBeTruthy();
    const long = readSuggestion({
      ...base,
      amount: "12",
      currency: "EUR",
      source: "x".repeat(301),
    });
    expect(long.ok === false && long.errors.source).toBe(
      "300 characters at most.",
    );
  });

  it("reads tools by line or comma, once each", () => {
    const r = readSuggestion({
      ...base,
      field: "tools",
      tools: "Soldering iron\n  Hex keys , 3D printer,\nSoldering iron\n",
    });
    expect(r.ok && r.value).toEqual({
      field: "tools",
      tools: ["Soldering iron", "Hex keys", "3D printer"],
    });
    const many = readSuggestion({
      ...base,
      field: "tools",
      tools: Array.from({ length: 13 }, (_, i) => `Tool ${i}`).join("\n"),
    });
    expect(many.ok).toBe(false);
  });

  it("reads a level only from the three", () => {
    expect(
      readSuggestion({ ...base, field: "level", level: "advanced" }).ok,
    ).toBe(true);
    expect(
      readSuggestion({ ...base, field: "level", level: "expert" }),
    ).toEqual({ ok: false, errors: { value: "Choose a level." } });
  });

  it("reads one time or both, never none", () => {
    const one = readSuggestion({ ...base, field: "time", printHours: "1.5" });
    expect(one.ok && one.value).toEqual({
      field: "time",
      handsOnHours: null,
      printHours: 1.5,
    });
    expect(readSuggestion({ ...base, field: "time" }).ok).toBe(false);
    expect(
      readSuggestion({ ...base, field: "time", handsOnHours: "six" }).ok,
    ).toBe(false);
  });

  it("refuses any other detail (licences, files, photos)", () => {
    expect(readSuggestion({ ...base, field: "license" })).toMatchObject({
      ok: false,
      errors: { field: "Choose what to correct." },
    });
  });
});

const robot: RobotYaml = {
  format_version: "1.0",
  name: "Rover",
  summary: "A rover.",
  category: "rover",
  difficulty: "beginner",
  license: { hardware: "CERN-OHL-S-2.0", software: "MIT" },
  source: { repository: "https://github.com/track-a/rover" },
  estimated_cost: { amount: 200, currency: "EUR", amount_max: 260, note: "x" },
  build_time_hours: 4,
  print_time_hours: 10,
};

describe("an accepted suggestion", () => {
  it("replaces the cost, its range and note", () => {
    const next = applyToRobotYaml(robot, {
      field: "cost",
      amount: 245,
      currency: "USD",
    });
    expect(next.estimated_cost).toEqual({ amount: 245, currency: "USD" });
    expect(next.license).toEqual(robot.license);
  });

  it("changes only the time it was given", () => {
    const next = applyToRobotYaml(robot, {
      field: "time",
      handsOnHours: 6,
      printHours: null,
    });
    expect(next.build_time_hours).toBe(6);
    expect(next.print_time_hours).toBe(10);
  });

  it("is described in the admin's words", () => {
    expect(describeValue({ field: "level", level: "intermediate" })).toBe(
      "Intermediate",
    );
    expect(
      describeValue({ field: "time", handsOnHours: 6, printHours: 1.5 }),
    ).toBe("6 h hands-on, 1.5 h printing");
    expect(
      currentValue(
        {
          estimatedCost: null,
          estimatedCostCurrency: null,
          tools: [],
          difficulty: "beginner",
          handsOnHours: null,
          printHours: null,
        },
        "cost",
      ),
    ).toBe("none in robotheca.yaml");
  });
});

describe("the switch", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("is open since the owner's yes to the /privacy lines", () => {
    expect(SUGGESTIONS_OPEN).toBe(true);
    vi.stubEnv("SUGGESTIONS_PREVIEW", "");
    expect(suggestionsShown()).toBe(true);
  });
});
