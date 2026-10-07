import { describe, expect, it } from "vitest";
import {
  matchRobots,
  partCatalogue,
  type ModelLine,
  type RobotParts,
} from "@/lib/parts/match";
import { partKey } from "@/lib/parts/model-number";
import { readOwned } from "@/lib/parts/owned";
import { robotTools } from "@/lib/parts/tools";

function line(
  position: number,
  label: string,
  quantity: number | null,
  price?: [number, string],
): ModelLine {
  return {
    position,
    name: `${label} part`,
    quantity,
    unitPrice: price?.[0] ?? null,
    currency: price?.[1] ?? null,
    supplier: null,
    supplierUrl: null,
    key: partKey(label),
    label,
  };
}

function robot(
  slug: string,
  lines: ModelLine[],
  tools: RobotParts["tools"] = [],
): RobotParts {
  return {
    slug,
    name: slug,
    image: null,
    lines,
    generic: 4,
    tools,
    otherTools: [],
  };
}

const arm = robot("arm", [
  line(1, "STS3215", 7, [13.89, "USD"]),
  line(2, "STS3215", 5, [13.89, "USD"]),
  line(3, "ESP32-C3", 1, [4, "USD"]),
]);
const rover = robot(
  "rover",
  [line(1, "DRV8833", 2, [1.5, "EUR"]), line(2, "ESP32C3", 1, [5, "EUR"])],
  ["3d-printer"],
);
const car = robot("car", [line(1, "Arduino Mega 2560", null)]);

const own = (parts: Array<[string, number]>, tools: string[] = []) =>
  readOwned({
    parts: parts.map(([label, quantity]) => ({ label, quantity })),
    tools,
  })!;

describe("matchRobots", () => {
  it("needs every line's quantity, summed per model number", () => {
    const { now, almost } = matchRobots(
      [arm],
      own([
        ["STS3215", 12],
        ["ESP32-C3", 1],
      ]),
    );
    expect(now.map((m) => m.robot.slug)).toEqual(["arm"]);
    expect(almost).toEqual([]);

    const short = matchRobots(
      [arm],
      own([
        ["STS3215", 11],
        ["ESP32-C3", 1],
      ]),
    );
    expect(short.now).toEqual([]);
    const missing = short.almost[0].missing[0];
    expect([missing.label, missing.needed, missing.have]).toEqual([
      "STS3215",
      12,
      11,
    ]);
    expect(short.almost[0].missingCost).toEqual({
      amount: 13.89,
      currency: "USD",
    });
  });

  it("matches spellings of the same model number", () => {
    const { almost } = matchRobots([rover], own([["esp32-c3", 1]]));
    expect(almost[0].matched.map((n) => n.label)).toEqual(["ESP32C3"]);
  });

  it("counts missing tools, and never suggests a robot with none of your parts", () => {
    const { now, almost } = matchRobots(
      [arm, rover, car],
      own([
        ["DRV8833", 2],
        ["ESP32C3", 1],
      ]),
    );
    expect(now).toEqual([]);
    expect(almost.map((m) => [m.robot.slug, m.missingTools])).toEqual([
      ["rover", ["3d-printer"]],
      ["arm", []],
    ]);
    expect(
      matchRobots(
        [rover],
        own(
          [
            ["DRV8833", 2],
            ["ESP32C3", 1],
          ],
          ["3d-printer"],
        ),
      ).now,
    ).toHaveLength(1);
  });

  it("counts an unstated quantity as one, and says so", () => {
    const { now } = matchRobots([car], own([["Arduino Mega 2560", 1]]));
    expect(now[0].matched[0].quantityUnstated).toBe(true);
  });

  it("gives no total for missing parts in different currencies or without a price", () => {
    const mixed = robot("mixed", [
      line(1, "MG995", 2, [3, "CNY"]),
      line(2, "SG90", 2, [1, "USD"]),
      line(3, "PCA9685", 1),
    ]);
    const { almost } = matchRobots([mixed], own([["PCA9685", 1]]));
    expect(almost[0].missing).toHaveLength(2);
    expect(almost[0].missingCost).toBeNull();
  });

  it("stops at three missing model numbers and tools", () => {
    const big = robot("big", [
      line(1, "MG995", 1),
      line(2, "SG90", 1),
      line(3, "PCA9685", 1),
      line(4, "DRV8833", 1),
      line(5, "XT30", 1),
    ]);
    expect(matchRobots([big], own([["MG995", 1]])).almost).toEqual([]);
    expect(
      matchRobots(
        [big],
        own([
          ["MG995", 1],
          ["SG90", 1],
        ]),
      ).almost,
    ).toHaveLength(1);
  });
});

describe("partCatalogue", () => {
  it("lists each model number once, most used first, in its usual spelling", () => {
    expect(partCatalogue([arm, rover, car])).toEqual([
      { key: "ESP32C3", label: "ESP32-C3", robots: 2 },
      { key: "ARDUINOMEGA2560", label: "Arduino Mega 2560", robots: 1 },
      { key: "DRV8833", label: "DRV8833", robots: 1 },
      { key: "STS3215", label: "STS3215", robots: 1 },
    ]);
  });
});

describe("readOwned", () => {
  it("keeps valid parts and known tools, recomputing keys", () => {
    expect(
      readOwned({
        parts: [
          { label: " STS3215 ", quantity: 6, key: "WRONG" },
          { label: "MG995", quantity: 0 },
          { label: "SG90", quantity: 2.5 },
          { label: "x".repeat(65), quantity: 1 },
          "nonsense",
        ],
        tools: ["3d-printer", "laser-cutter", "flamethrower", 7],
      }),
    ).toEqual({
      parts: [{ key: "STS3215", label: "STS3215", quantity: 6 }],
      tools: ["3d-printer", "laser-cutter"],
    });
  });

  it("refuses what is not a list", () => {
    expect(readOwned(null)).toBeNull();
    expect(readOwned({ parts: "STS3215" })).toBeNull();
  });

  it("holds the limit of 200 parts", () => {
    const parts = Array.from({ length: 250 }, (_, i) => ({
      label: `PART${i}00`,
      quantity: 1,
    }));
    expect(readOwned({ parts, tools: [] })!.parts).toHaveLength(200);
  });
});

describe("robotTools", () => {
  it("reads the tools it knows, leaves optional ones and the rest as written", () => {
    expect(
      robotTools([
        "3D printer",
        "soldering iron",
        "JLink or STLink (for firmware flashing)",
        "CNC machine (if using STEP files)",
        "screwdriver set",
        "万用表",
      ]),
    ).toEqual({
      required: ["3d-printer", "soldering-iron", "programmer", "multimeter"],
      other: ["CNC machine (if using STEP files)", "screwdriver set"],
    });
  });
});
