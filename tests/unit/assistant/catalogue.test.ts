import { describe, expect, it } from "vitest";
import {
  type CatalogueEntry,
  type CatalogueRobot,
  catalogueEntry,
  cataloguePiece,
  chooseRobots,
  wishesOf,
} from "@/lib/assistant/catalogue";
import type { EurRates } from "@/lib/money/ecb";

// "What can I build?" (the owner, 2026-10-24): one catalogue piece per
// robot, and the robots a question's budget, level and parts ask for.

const RATES: EurRates = { date: "2026-10-23", perEur: { USD: 1.1, CNY: 7.8 } };

function robot(over: Partial<CatalogueRobot> = {}): CatalogueRobot {
  return {
    slug: "test-dog",
    name: "Test Dog",
    summary: "A small robot dog.",
    category: "quadruped",
    difficulty: "beginner",
    estimatedCost: null,
    estimatedCostCurrency: null,
    statedCost: null,
    buildability: { total: 86, commitSha: "abc", components: [] },
    sourceRef: "abc",
    sourcePlatform: "GITHUB",
    hardwareLicense: "MIT",
    softwareLicense: "MIT",
    projectStatus: null,
    labels: [],
    bomItems: [
      {
        name: "SG90 micro servo",
        quantity: 8,
        unitPrice: 2,
        totalPrice: 16,
        currency: "EUR",
      },
      {
        name: "ESP32-C3 SuperMini",
        quantity: 1,
        unitPrice: 4,
        totalPrice: 4,
        currency: "EUR",
      },
      {
        name: "Screws",
        quantity: 20,
        unitPrice: null,
        totalPrice: 1,
        currency: "EUR",
      },
    ],
    ...over,
  };
}

const entry = (over: Partial<CatalogueEntry>): CatalogueEntry => ({
  slug: "x",
  name: "X",
  category: "arm",
  level: "beginner",
  summary: "",
  cost: { amount: 100, currency: "EUR", source: "parts" },
  label: "Ready to build",
  score: 80,
  parts: [],
  filesOn: null,
  ...over,
});

describe("catalogueEntry and its piece", () => {
  it("gives the cost, the label, the parts that name a model and the page", () => {
    const e = catalogueEntry(robot());
    expect(e).toMatchObject({
      cost: { amount: 21, currency: "EUR", source: "parts" },
      label: "Ready to build",
      score: 86,
      parts: ["SG90 micro servo × 8", "ESP32-C3 SuperMini"],
      filesOn: null,
    });
    const piece = cataloguePiece(e);
    expect(piece.kind).toBe("catalogue");
    expect(piece.text).toContain("Level: beginner.");
    expect(piece.text).toContain("Cost: €21 (total of its parts list).");
    expect(piece.text).toContain("Buildability: Ready to build (86/100).");
    expect(piece.text).toContain("Robot page: /robots/test-dog");
  });

  it("never scores a listing outside GitHub", () => {
    const e = catalogueEntry(
      robot({ sourcePlatform: "OSHWHUB", sourceRef: "", buildability: null }),
    );
    expect(e.score).toBeNull();
    expect(e.filesOn).toBe("OSHWHub");
    expect(cataloguePiece(e).text).toContain("Its files are on OSHWHub.");
  });
});

describe("wishesOf", () => {
  it("reads the owner's two test questions", () => {
    const parts = wishesOf(
      "I have 4 SG90 servos and an ESP32, what can I build?",
    );
    expect(parts.budget).toBeNull();
    expect(parts.level).toBeNull();
    expect([...parts.parts].sort()).toEqual(["esp32", "sg90"]);
    expect(wishesOf("Best robot under €200 for a beginner?")).toEqual({
      budget: { amount: 200, currency: "EUR" },
      level: "beginner",
      parts: [],
    });
  });

  it.each([
    [
      "moins de 150 € pour débuter",
      { amount: 150, currency: "EUR" },
      "beginner",
    ],
    ["under $1,200, advanced", { amount: 1200, currency: "USD" }, "advanced"],
    ["预算 300元 以内", { amount: 300, currency: "CNY" }, null],
  ])("%s", (question, budget, level) => {
    const w = wishesOf(question);
    expect(w.budget).toEqual(budget);
    expect(w.level).toBe(level);
  });
});

describe("chooseRobots", () => {
  const catalogue = [
    entry({
      slug: "cheap-arm",
      name: "Cheap Arm",
      cost: { amount: 90, currency: "EUR", source: "parts" },
      score: 70,
      label: "Buildable with some effort",
    }),
    entry({
      slug: "ready-arm",
      name: "Ready Arm",
      cost: { amount: 180, currency: "EUR", source: "parts" },
      score: 88,
    }),
    entry({
      slug: "dollar-dog",
      name: "Dollar Dog",
      cost: { amount: 210, currency: "USD", source: "stated" },
      score: 82,
    }),
    entry({
      slug: "pricey",
      name: "Pricey",
      cost: { amount: 900, currency: "EUR", source: "parts" },
    }),
    entry({ slug: "unknown", name: "Unknown Cost", cost: null }),
    entry({
      slug: "hard",
      name: "Hard Arm",
      level: "advanced",
      cost: { amount: 50, currency: "EUR", source: "parts" },
    }),
    entry({
      slug: "servo-dog",
      name: "Servo Dog",
      parts: ["SG90 micro servo × 8", "ESP32-C3 SuperMini"],
      cost: null,
      score: 60,
      label: "Buildable with some effort",
    }),
  ];

  it("keeps the budget and the level, Ready to build first", () => {
    const chosen = chooseRobots(
      catalogue,
      wishesOf("Best robot under €200 for a beginner?"),
      RATES,
    ).map((e) => e.slug);
    // $210 is about €191: inside. Unknown costs and €900 are out.
    expect(chosen).toEqual(["ready-arm", "dollar-dog", "cheap-arm"]);
  });

  it("finds the robots that use the parts the person has", () => {
    expect(
      chooseRobots(
        catalogue,
        wishesOf("I have 4 SG90 servos and an ESP32, what can I build?"),
        RATES,
      ).map((e) => e.slug),
    ).toEqual(["servo-dog"]);
  });

  it("chooses nothing rather than a robot that does not fit", () => {
    expect(chooseRobots(catalogue, wishesOf("under €10"), RATES)).toEqual([]);
  });
});
