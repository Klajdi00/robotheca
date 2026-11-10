import { describe, expect, it } from "vitest";
import {
  type CatalogueEntry,
  type CatalogueRobot,
  catalogueEntry,
  cataloguePiece,
  chooseRobots,
  costLine,
  partsNote,
  wishesOf,
  wishesOfConversation,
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
    expect(piece.text).toContain("Cost: €21. Total of the parts list.");
    expect(piece.text).toContain("Parts list: 3 lines.");
    expect(piece.text).toContain("Buildability: Ready to build (86/100).");
    expect(piece.text).toContain("Robot page: /robots/test-dog");
  });

  // LibreRover (2026-10-25): its card names a 3D printer, its score
  // counted only CAD sources; it was shown to someone without a printer.
  it("needs a printer when the tools name one, whatever the score counted", () => {
    const e = catalogueEntry(
      robot({
        tools: ["3D printer", "soldering iron"],
        buildability: {
          total: 79,
          commitSha: "abc",
          components: [
            { key: "cad", points: 10, max: 20, reason: "4 CAD source files." },
          ],
        },
      }),
    );
    expect(e.printer).toBe(true);
    const text = cataloguePiece(e).text;
    expect(text).toContain("3D printer: needed (printed parts).");
    expect(text).toContain("Tools: 3D printer, soldering iron.");
    expect(costLine(e)).toBe("Cost: €21. Total of the parts list.");
  });

  // LeKiwi (the owner, 2026-11-10): the assistant gave €537.65 where the
  // page shows "€545.80, excluding 3D-printing filament" and the sentence
  // under it. The same figure and the same words as the page.
  it("words the cost as the robot page does", () => {
    const stated = catalogueEntry(
      robot({
        estimatedCost: 50,
        estimatedCostCurrency: "EUR",
        bomItems: [],
        printHours: 34,
        tools: ["3D printer"],
      }),
    );
    expect(costLine(stated)).toBe(
      "Cost: €50, excluding 3D-printing filament. As stated by the creator.",
    );
    // Without a print time or printed parts, no filament line.
    expect(
      costLine(
        catalogueEntry(
          robot({
            estimatedCost: 50,
            estimatedCostCurrency: "EUR",
            bomItems: [],
            printHours: null,
            buildability: null,
          }),
        ),
      ),
    ).toBe("Cost: €50. As stated by the creator.");
    // A filament line in the parts list: the total includes it.
    const withFilament = robot({
      printHours: 10,
      tools: ["3D printer"],
      bomItems: [
        ...robot().bomItems,
        {
          name: "PLA filament 1 kg",
          quantity: 1,
          unitPrice: 20,
          totalPrice: 20,
          currency: "EUR",
        },
      ],
    });
    expect(costLine(catalogueEntry(withFilament))).toBe(
      "Cost: €41. Total of the parts list.",
    );
  });

  it("keeps the old words for a piece made before the change", () => {
    expect(
      costLine(
        entry({ cost: { amount: 100, currency: "EUR", source: "parts" } }),
      ),
    ).toBe("Cost: €100 (total of its parts list).");
    expect(
      costLine(
        entry({ cost: { amount: 60, currency: "USD", source: "readme" } }),
      ),
    ).toBe("Cost: $60 (as stated by its creator).");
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
      printer: null,
      walking: null,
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

describe("wishesOfConversation", () => {
  // The owner's first beginner conversation (2026-10-25).
  it("gathers the wishes of every turn, the latest winning", () => {
    expect(
      wishesOfConversation([
        "I want to build my first robot",
        "I have 100 euros",
        "I don't have a 3D printer",
        "Which one is the easiest?",
      ]),
    ).toEqual({
      budget: { amount: 100, currency: "EUR" },
      level: "beginner",
      printer: false,
      walking: null,
      parts: [],
    });
    expect(
      wishesOfConversation(["no 3D printer", "actually I have a 3D printer"])
        .printer,
    ).toBe(true);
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

  // The owner's fifth conversation (2026-10-25): "I have 4 SG90 servos and
  // an ESP32", then "can I build a walking robot with them?". Niko names
  // its servos in its summary only.
  it("finds a walking robot with the parts, from the summary too", () => {
    const walkers = [
      ...catalogue,
      entry({
        slug: "niko",
        name: "Niko",
        category: "quadruped",
        summary:
          "A 4-DOF quadruped driven by an ESP8266 and four SG90 micro-servos.",
      }),
    ];
    const wishes = wishesOfConversation([
      "I have 4 SG90 servos and an ESP32",
      "what's an ESP32?",
      "can I build a walking robot with them?",
    ]);
    expect(wishes.walking).toBe(true);
    expect(chooseRobots(walkers, wishes, RATES).map((e) => e.slug)).toEqual([
      "niko",
    ]);
  });

  it("tells the model which of the person's parts a robot lists", () => {
    const wishes = wishesOf("I have 4 SG90 servos and an ESP32");
    expect(
      partsNote(
        entry({
          parts: ["AI-Thinker ESP32-CAM (OV2640)", "SG90 micro servo × 2"],
        }),
        wishes,
      ),
    ).toBe(
      "The person's parts, as Robotheca reads them: esp32: in its parts list (AI-Thinker ESP32-CAM (OV2640)); sg90: in its parts list (SG90 micro servo × 2). A different model or board is a different part.",
    );
    expect(
      partsNote(
        entry({ summary: "Driven by an ESP8266 and four SG90s." }),
        wishes,
      ),
    ).toContain("esp32: not in its parts list; sg90: named in its summary");
    expect(partsNote(entry({}), wishesOf("under €100"))).toBeNull();
  });

  it("leaves out robots that need a printer for someone without one", () => {
    const printed = [
      entry({ slug: "printed", name: "Printed", printer: true }),
      entry({ slug: "cardboard", name: "Cardboard", printer: false }),
    ];
    expect(
      chooseRobots(printed, wishesOf("I don't have a 3D printer"), RATES).map(
        (e) => e.slug,
      ),
    ).toEqual(["cardboard"]);
  });

  it("chooses nothing rather than a robot that does not fit", () => {
    expect(chooseRobots(catalogue, wishesOf("under €10"), RATES)).toEqual([]);
  });
});
