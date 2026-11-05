import { describe, expect, it } from "vitest";
import { bomToCsv } from "@/lib/bom/csv";
import { displayedCost, lotsCount, partsTotal } from "@/lib/robots/cost";
import { libraryNumbers, percent } from "@/lib/robots/numbers";
import {
  exploreRobots,
  parseExploreQuery,
  type RobotSummary,
} from "@/lib/robots/explore";
import {
  archiveUrl,
  fileUrl,
  rawUrl,
  spdxUrl,
  treeUrl,
} from "@/lib/robots/links";
import { formatSpecs } from "@/lib/robots/specs";

const line = (
  quantity: number | null,
  unitPrice: number | null,
  currency = "EUR",
) => ({
  quantity,
  unitPrice,
  totalPrice: null,
  currency: unitPrice === null ? null : currency,
});

describe("displayed cost", () => {
  // LeKiwi: 16 lines, all priced; the README figure is €545.80.
  const lekiwi = [line(3, 24.5), line(1, 23.5), line(12, 13.38), line(2, 12)];

  it("uses the parts total when every line is priced", () => {
    expect(partsTotal(lekiwi)).toEqual({ amount: 281.56, currency: "EUR" });
  });

  // The creator's own figure first (the owner, 2026-11-04): LeKiwi showed
  // its list's sum before its creator's total.
  it("shows the creator's figure first when the parts total differs", () => {
    expect(displayedCost({ amount: 300, currency: "EUR" }, lekiwi)).toEqual({
      amount: 300,
      currency: "EUR",
      source: "readme",
      note: "The parts list adds up to €281.56, €18.44 less",
    });
    // Another currency: the sum, without a difference.
    expect(displayedCost({ amount: 300, currency: "USD" }, lekiwi)).toEqual({
      amount: 300,
      currency: "USD",
      source: "readme",
      note: "The parts list adds up to €281.56",
    });
  });

  it("explains the gap when the creator also counted the optional parts", () => {
    const lines = [
      line(1, 100),
      line(1, 50),
      { ...line(1, 20), group: "optional" },
      { ...line(1, 10), group: "tools" },
    ];
    expect(displayedCost({ amount: 180, currency: "EUR" }, lines)).toEqual({
      amount: 180,
      currency: "EUR",
      source: "readme",
      note: "The parts list adds up to €150, €30 less: the creator's figure also counts the optional parts and tools",
    });
  });

  it("shows the README figure when the parts total is far from it", () => {
    // Microban, before 2026-10-21: $7,442.20 read against the README's $600.
    expect(displayedCost({ amount: 545.8, currency: "EUR" }, lekiwi)).toEqual({
      amount: 545.8,
      currency: "EUR",
      source: "readme",
      note: "The parts list adds up to €281.56; it may cover only part of the robot, or count packs, spares or prices per line",
    });
  });

  // Item 17, decision 5 (the owner, 2026-10-30): "Jumper Wires | Several |
  // 3.80 €" is one priced lot, but the creator's own figure stays the cost
  // shown; the lot is then for the score only.
  it("counts a price without a count as one lot, unless the creator states a figure", () => {
    const libre = [
      line(1, 3.4),
      line(1, 2.5),
      line(1, 3.5),
      line(null, 3.8),
      line(null, 1),
    ];
    // Without lots, 3 of 5 lines are priced: too few for a "from" total.
    expect(partsTotal(libre)).toBeNull();
    expect(partsTotal(libre, true)).toEqual({ amount: 14.2, currency: "EUR" });
    // No figure from the creator: the lots count.
    expect(displayedCost(null, libre)).toEqual({
      amount: 14.2,
      currency: "EUR",
      source: "parts",
    });
    // LibreRover's "~17 to 27 €": the creator's range stays.
    expect(
      displayedCost(null, libre, {
        min: 17,
        max: 27,
        currency: "EUR",
        path: "README.md",
      }),
    ).toMatchObject({ amount: 27, min: 17, source: "stated" });
  });

  // Agrofelis: nine lots adding up to €485 against the creator's
  // €3,729.58 (the owner, 2026-10-30): the lots don't count for the score.
  it("counts lots for the score unless they add up to far less than the creator's total", () => {
    const lots = [line(null, 300), line(null, 100), line(null, 85.34)];
    const creator = { amount: 3729.58, currency: "EUR" };
    expect(lotsCount(creator, lots)).toBe(false);
    expect(lotsCount({ amount: 500, currency: "EUR" }, lots)).toBe(true);
    expect(lotsCount(null, lots)).toBe(true);
  });

  it("leaves out optional parts and tools, and counts the cheapest option", () => {
    const grouped = [
      { ...line(2, 10), group: null, section: "Robot" },
      { ...line(1, 100), group: "optional", section: "Optional Components" },
      { ...line(1, 50), group: "tools", section: "Configuration Tools" },
      { ...line(1, 8), group: "option", section: "Option A – S2 Mini" },
      { ...line(1, 30), group: "option", section: "Option B – Distro board" },
    ];
    expect(partsTotal(grouped)).toEqual({
      amount: 28,
      currency: "EUR",
      option: "Option A – S2 Mini",
    });
    expect(displayedCost(null, grouped)).toEqual({
      amount: 28,
      currency: "EUR",
      source: "parts",
      note: "With the cheapest options: Option A – S2 Mini",
    });
  });

  it("counts the cheapest option of each separate choice", () => {
    // JetBot: the camera and the Wi-Fi are two choices, each with options.
    const jetbot = [
      { ...line(1, 99), group: null },
      {
        ...line(1, 29),
        group: "option",
        section: "Option 1 - Leopard camera",
        choice: "Camera",
      },
      {
        ...line(1, 25),
        group: "option",
        section: "Option 1 - M.2 card",
        choice: "WiFi",
      },
      {
        ...line(1, 38),
        group: "option",
        section: "Option 2 - USB dongle",
        choice: "WiFi",
      },
    ];
    expect(partsTotal(jetbot)).toEqual({
      amount: 153,
      currency: "EUR",
      option: "Option 1 - M.2 card",
    });
  });

  it("shows a partial total as 'from' when most parts are priced", () => {
    // LibreRover: 7 of 9 lines priced, no figure in the README.
    const libre = [
      ...Array.from({ length: 7 }, () => line(1, 5)),
      line(1, null),
      line(1, null),
    ];
    expect(displayedCost(null, libre)).toEqual({
      amount: 35,
      currency: "EUR",
      source: "parts",
      partial: true,
      note: "7 of 9 parts have a price; the real cost is higher",
    });
    // Half priced: no total at all.
    expect(
      displayedCost(null, [...libre, line(1, null), line(1, null)]),
    ).toBeNull();
    expect(
      displayedCost(null, [line(1, 5), line(1, 5), line(1, null)]),
    ).toBeNull();
  });

  it("no note when they agree", () => {
    const cost = displayedCost({ amount: 281.56, currency: "EUR" }, lekiwi);
    expect(cost).toEqual({ amount: 281.56, currency: "EUR", source: "parts" });
  });

  it("uses the README figure when a line has no price, and says so", () => {
    const partial = [...lekiwi, line(1, null)];
    expect(displayedCost({ amount: 673, currency: "EUR" }, partial)).toEqual({
      amount: 673,
      currency: "EUR",
      source: "readme",
      note: "1 part has no listed price; the real cost may be higher",
    });
    const koch = [...lekiwi, ...Array.from({ length: 5 }, () => line(1, null))];
    expect(displayedCost({ amount: 673, currency: "EUR" }, koch)?.note).toBe(
      "5 parts have no listed price; the real cost may be higher",
    );
  });

  it("no note on a README figure when there is no parts list", () => {
    expect(displayedCost({ amount: 400, currency: "USD" }, [])).toEqual({
      amount: 400,
      currency: "USD",
      source: "readme",
    });
  });

  it("shows the creator's stated cost, a range, when nothing else is known", () => {
    // Sesame Robot: "$50-60 in hardware components" in its README.
    const sesame = { min: 50, max: 60, currency: "USD", path: "README.md" };
    expect(displayedCost(null, [], sesame)).toEqual({
      amount: 60,
      min: 50,
      currency: "USD",
      source: "stated",
      path: "README.md",
    });
    // robot.yaml's figure comes first.
    expect(
      displayedCost({ amount: 55, currency: "USD" }, [], sesame)?.source,
    ).toBe("readme");
  });

  it("checks a parts total against the stated total, as against the README's", () => {
    const stated = { min: 567, max: 567, currency: "USD", path: "docs/bom.md" };
    const parts = [line(19, 23.9, "USD"), line(1, 113.25, "USD")];
    expect(displayedCost(null, parts, stated)).toEqual({
      amount: 567,
      currency: "USD",
      source: "stated",
      path: "docs/bom.md",
      note: "The parts list adds up to $567.35, $0.35 more",
    });
    const wrong = [line(100, 30, "USD"), line(19, 23.9, "USD")];
    expect(displayedCost(null, wrong, stated)).toMatchObject({
      amount: 567,
      source: "stated",
      note: "The parts list adds up to $3,454.10; it may cover only part of the robot, or count packs, spares or prices per line",
    });
    // Inside a stated range: no note.
    const range = { min: 40, max: 55, currency: "USD", path: "docs/bom.md" };
    expect(displayedCost(null, [line(1, 48, "USD")], range)).toEqual({
      amount: 48,
      currency: "USD",
      source: "parts",
    });
  });

  it("shows a stated upper bound as 'under', as its creator wrote it", () => {
    // Open Duck Mini v2: "The full BOM cost should be under $400".
    const duck = {
      min: 0,
      max: 400,
      currency: "USD",
      path: "README.md",
      under: true,
    };
    expect(displayedCost(null, [], duck)).toEqual({
      amount: 400,
      currency: "USD",
      source: "stated",
      under: true,
      path: "README.md",
    });
    // NanoLoong: robot.yaml says 15,000 RMB; the README says "less than".
    const nano = {
      min: 0,
      max: 15000,
      currency: "CNY",
      path: "README.md",
      under: true,
    };
    expect(
      displayedCost({ amount: 15000, currency: "CNY" }, [], nano),
    ).toMatchObject({ amount: 15000, under: true, source: "stated" });
    // A different robot.yaml figure stays robot.yaml's.
    expect(displayedCost({ amount: 12000, currency: "CNY" }, [], nano)).toEqual(
      { amount: 12000, currency: "CNY", source: "readme" },
    );
  });

  it("never adds up different currencies", () => {
    const mixed = [line(1, 10, "EUR"), line(1, 10, "USD")];
    expect(partsTotal(mixed)).toBeNull();
    expect(
      displayedCost({ amount: 972.06, currency: "USD" }, mixed)?.source,
    ).toBe("readme");
  });

  it("uses a line total when given, and needs a quantity otherwise", () => {
    const total = {
      quantity: 2,
      unitPrice: null,
      totalPrice: 30,
      currency: "USD",
    };
    expect(partsTotal([total])).toEqual({ amount: 30, currency: "USD" });
    // Without a count, a price is a lot: counted only when asked for
    // (decision 5: when the creator states no figure, 2026-10-30).
    const lot = { ...total, quantity: null };
    expect(partsTotal([lot])).toBeNull();
    expect(partsTotal([lot], true)).toEqual({ amount: 30, currency: "USD" });
    expect(partsTotal([line(null, 5)])).toBeNull();
  });

  it("no cost at all", () => {
    expect(displayedCost(null, [])).toBeNull();
  });
});

describe("GitHub links at the pinned commit", () => {
  const repo = {
    sourceRepo: "https://github.com/Source-Robotics/PAROL6-Desktop-robot-arm",
    sourceRef: "45a7502d71d7ec6e0721c711a8642941b0667115",
  };

  it("files, folders, raw images and the archive", () => {
    expect(fileUrl(repo, "BOM/BOM.md")).toBe(
      `${repo.sourceRepo}/blob/${repo.sourceRef}/BOM/BOM.md`,
    );
    expect(fileUrl(repo, "Building instructions/")).toBe(
      `${repo.sourceRepo}/tree/${repo.sourceRef}/Building%20instructions`,
    );
    expect(rawUrl(repo, "Images/img3.png")).toBe(
      `https://raw.githubusercontent.com/Source-Robotics/PAROL6-Desktop-robot-arm/${repo.sourceRef}/Images/img3.png`,
    );
    expect(treeUrl(repo)).toBe(`${repo.sourceRepo}/tree/${repo.sourceRef}`);
    expect(archiveUrl(repo)).toBe(
      `${repo.sourceRepo}/archive/${repo.sourceRef}.zip`,
    );
  });

  it("links single SPDX ids, not expressions", () => {
    expect(spdxUrl("CERN-OHL-W-2.0")).toBe(
      "https://spdx.org/licenses/CERN-OHL-W-2.0.html",
    );
    expect(spdxUrl("MIT OR Apache-2.0")).toBeNull();
    expect(spdxUrl("LicenseRef-Mine")).toBeNull();
  });
});

describe("specs", () => {
  it("labels known keys and units", () => {
    expect(
      formatSpecs({
        dof: 6,
        gripper: true,
        payload_kg: 1.5,
        reach_mm: 767,
        height_cm: 42,
        payload_1d_g: 340,
        cable_length: "over 6 m",
      }),
    ).toEqual([
      { label: "Degrees of freedom", value: "6" },
      { label: "Gripper", value: "Yes" },
      { label: "Payload", value: "1.5 kg" },
      { label: "Reach", value: "767 mm" },
      { label: "Height", value: "42 cm" },
      { label: "Payload (1D)", value: "340 g" },
      { label: "Cable length", value: "over 6 m" },
    ]);
  });
});

const robot = (
  name: string,
  extra: Partial<RobotSummary> = {},
): RobotSummary => ({
  slug: name.toLowerCase(),
  name,
  summary: `${name} summary`,
  category: "arm",
  difficulty: "beginner",
  tools: [],
  printable: false,
  hasUrdf: false,
  commercialUse: "YES",
  cost: null,
  costEur: null,
  image: null,
  createdAt: new Date("2026-10-04"),
  labels: [],
  sensors: [],
  noLicense: false,
  noCost: false,
  noBuildPhoto: false,
  photoWithheld: false,
  openSource: true,
  englishGuide: true,
  guideFrom: null,
  buildability: null,
  unfinished: false,
  origin: null,
  ...extra,
});

describe("explore", () => {
  const robots = [
    robot("SO-101", {
      costEur: 226.3,
      hasUrdf: true,
      tools: ["3D printer"],
      printable: true,
    }),
    robot("Koriobots", {
      category: "other",
      costEur: 865.98,
      difficulty: "intermediate",
    }),
    robot("LeKiwi", { category: "rover", costEur: 537.65, hasUrdf: true }),
    robot("reBot", {
      commercialUse: "UNKNOWN",
      difficulty: "advanced",
      hasUrdf: true,
    }),
  ];
  // By name unless a test sorts otherwise.
  const names = (params: Record<string, string | string[]>) =>
    exploreRobots(robots, parseExploreQuery({ sort: "name", ...params })).map(
      (r) => r.name,
    );

  it("sorts by name on demand", () => {
    expect(names({ sort: "name" })).toEqual([
      "Koriobots",
      "LeKiwi",
      "reBot",
      "SO-101",
    ]);
  });

  it("filters finished robots, English guides and open-source licenses", () => {
    const survey = [
      ...robots,
      // Phase 7: a robot from the survey, not finished, guide in Chinese.
      robot("Hero", {
        category: "rover",
        labels: ["work_in_progress", "competition"],
        noLicense: true,
        openSource: false,
        englishGuide: false,
      }),
      robot("Dog", { englishGuide: null, openSource: false }),
    ];
    const names = (params: Record<string, string>) =>
      exploreRobots(survey, parseExploreQuery({ sort: "name", ...params })).map(
        (r) => r.name,
      );
    expect(names({ finished: "1" })).toEqual([
      "Dog",
      "Koriobots",
      "LeKiwi",
      "reBot",
      "SO-101",
    ]);
    // Not described yet: not known to read in English.
    expect(names({ english: "1" })).toEqual([
      "Koriobots",
      "LeKiwi",
      "reBot",
      "SO-101",
    ]);
    expect(names({ open: "1", category: "rover" })).toEqual(["LeKiwi"]);
  });

  it("filters by category, level, URDF, commercial use and 3D printing", () => {
    expect(names({ category: ["rover", "other"] })).toEqual([
      "Koriobots",
      "LeKiwi",
    ]);
    expect(names({ level: "advanced" })).toEqual(["reBot"]);
    expect(names({ urdf: "1", commercial: "1" })).toEqual(["LeKiwi", "SO-101"]);
    expect(names({ printable: "1" })).toEqual(["SO-101"]);
    expect(names({ q: "kiwi" })).toEqual(["LeKiwi"]);
  });

  it("budget in euros hides unknown costs", () => {
    expect(names({ max: "600" })).toEqual(["LeKiwi", "SO-101"]);
    expect(names({ max: "900" })).toEqual(["Koriobots", "LeKiwi", "SO-101"]);
  });

  it("budget: robots without a price can be included, at the end", () => {
    expect(names({ max: "600", unpriced: "1" })).toEqual([
      "LeKiwi",
      "SO-101",
      "reBot",
    ]);
    expect(names({ max: "600", unpriced: "1", sort: "cost-desc" })).toEqual([
      "LeKiwi",
      "SO-101",
      "reBot",
    ]);
    // Without a budget the option changes nothing.
    expect(names({ unpriced: "1" })).toEqual(names({}));
  });

  it("sorts by cost with unknown costs last", () => {
    expect(names({ sort: "cost-asc" })).toEqual([
      "SO-101",
      "LeKiwi",
      "Koriobots",
      "reBot",
    ]);
    expect(names({ sort: "cost-desc" })).toEqual([
      "Koriobots",
      "LeKiwi",
      "SO-101",
      "reBot",
    ]);
  });

  it("sorts by buildability, robots not measured yet last", () => {
    const scored = [
      robot("A", { buildability: 40 }),
      robot("B", { buildability: null }),
      robot("C", { buildability: 85 }),
      robot("D", { buildability: 40 }),
    ];
    expect(
      exploreRobots(scored, parseExploreQuery({ sort: "buildability" })).map(
        (r) => r.name,
      ),
    ).toEqual(["C", "A", "D", "B"]);
  });

  it("ignores invalid values", () => {
    const query = parseExploreQuery({
      category: "spaceship",
      max: "-5",
      sort: "random",
    });
    expect(query).toMatchObject({
      categories: [],
      maxEur: null,
      sort: "buildability",
    });
  });
});

describe("BOM CSV export", () => {
  it("quotes and neutralises formula cells", () => {
    const csv = bomToCsv([
      {
        position: 1,
        name: '=HYPERLINK("x") servo, "fast"',
        category: "MOTORS",
        quantity: 2,
        unit: null,
        unitPrice: 12.2,
        totalPrice: null,
        currency: "EUR",
        supplier: "Alibaba",
        supplierUrl: "https://alibaba.com/a",
        euSupplierUrl: null,
        partFile: null,
      },
    ]);
    const [header, row] = csv.trim().split("\r\n");
    expect(header.startsWith("Position,Component,Category,Quantity")).toBe(
      true,
    );
    expect(row).toBe(
      `1,"'=HYPERLINK(""x"") servo, ""fast""",motors,2,,12.2,,EUR,Alibaba,https://alibaba.com/a,,,,needed`,
    );
    expect(header.endsWith("Part file,Section,Kind")).toBe(true);
  });
});

describe("the Monday numbers (/numbers)", () => {
  const cost = (amount: number, partial = false) => ({
    amount,
    currency: "EUR",
    source: "parts" as const,
    ...(partial && { partial: true }),
  });
  const photo = { src: "x.jpg", alt: "x" };

  it("counts ready robots, those under €200, photos and costs", () => {
    const n = libraryNumbers([
      robot("Cheap", {
        buildability: 90,
        cost: cost(64),
        costEur: 64,
        image: photo,
      }),
      robot("Dear", { buildability: 95, cost: cost(500), costEur: 500 }),
      // A "from" total is a lower bound: not under €200, not a known cost.
      robot("Partial", { buildability: 85, cost: cost(41, true), costEur: 41 }),
      robot("Thin", { buildability: 40, image: photo }),
    ]);
    expect(n).toEqual({
      robots: 4,
      ready: 3,
      readyUnder200: 1,
      withPhoto: 2,
      withCost: 2,
    });
    expect(percent(217, 409)).toBe(53);
    expect(percent(0, 0)).toBe(0);
  });
});
