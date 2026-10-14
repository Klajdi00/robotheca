import { describe, expect, it } from "vitest";
import { bomToCsv } from "@/lib/bom/csv";
import { displayedCost, partsTotal } from "@/lib/robots/cost";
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

  it("notes the README figure when it differs", () => {
    expect(displayedCost({ amount: 545.8, currency: "EUR" }, lekiwi)).toEqual({
      amount: 281.56,
      currency: "EUR",
      source: "parts",
      note: "The README states €545.80",
    });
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

  it("never adds up different currencies", () => {
    const mixed = [line(1, 10, "EUR"), line(1, 10, "USD")];
    expect(partsTotal(mixed)).toBeNull();
    expect(
      displayedCost({ amount: 972.06, currency: "USD" }, mixed)?.source,
    ).toBe("readme");
  });

  it("uses a line total when given, and needs a quantity otherwise", () => {
    expect(
      partsTotal([
        { quantity: null, unitPrice: null, totalPrice: 30, currency: "USD" },
      ]),
    ).toEqual({ amount: 30, currency: "USD" });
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
  hasUrdf: false,
  commercialUse: "YES",
  cost: null,
  costEur: null,
  image: null,
  createdAt: new Date("2026-10-04"),
  labels: [],
  noLicense: false,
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
    robot("SO-101", { costEur: 226.3, hasUrdf: true, tools: ["3D printer"] }),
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
      `1,"'=HYPERLINK(""x"") servo, ""fast""",motors,2,,12.2,,EUR,Alibaba,https://alibaba.com/a,,`,
    );
  });
});
