import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Recommendation } from "@/lib/software/recommendations";
import { checkReview, type ReviewInput } from "@/lib/software/review";

// Phase 10, step 6: a person's review on /admin/software. The values are
// checked before anything is saved; every error names its field.

const input = (fields: Partial<ReviewInput> = {}): ReviewInput => ({
  codeLicense: "EPL-2.0 OR Apache-2.0",
  weightsLicense: "",
  weightsSource: "",
  assetsLicense: "",
  closedParts: "",
  commercialUseOverride: "",
  commercialUseNote: "",
  difficulty: "INTERMEDIATE",
  note: "",
  dismissConflicts: false,
  perPackage: false,
  ...fields,
});

const errorsOf = (fields: Partial<ReviewInput>) => {
  const result = checkReview(input(fields));
  return result.ok ? {} : result.errors;
};

describe("checking a review", () => {
  it("accepts a dual license, closed parts and a reading with its note", () => {
    const result = checkReview(
      input({
        codeLicense: " EPL-2.0 or Apache-2.0 ",
        closedParts: "Unreal Engine 5 | Epic Games' terms\n\n",
        commercialUseOverride: "UNKNOWN",
        commercialUseNote: "Needs Unreal Engine, under Epic's own terms.",
        weightsLicense: "LicenseRef-Gemma-Terms-of-Use",
        weightsSource: "https://github.com/example/openpi/blob/main/LICENSE",
      }),
    );
    expect(result).toEqual({
      ok: true,
      data: {
        codeLicense: "EPL-2.0 OR Apache-2.0",
        weightsLicense: "LicenseRef-Gemma-Terms-of-Use",
        weightsSource: "https://github.com/example/openpi/blob/main/LICENSE",
        assetsLicense: null,
        closedParts: [{ name: "Unreal Engine 5", note: "Epic Games' terms" }],
        commercialUseOverride: "UNKNOWN",
        commercialUseNote: "Needs Unreal Engine, under Epic's own terms.",
        difficulty: "INTERMEDIATE",
        note: null,
        dismissConflicts: false,
        perPackage: false,
      },
    });
  });

  it("accepts NONE for a project without a license, or licensed per package", () => {
    expect(checkReview(input({ codeLicense: "NONE" })).ok).toBe(true);
    expect(
      checkReview(input({ codeLicense: "NONE", perPackage: true })).ok,
    ).toBe(true);
  });

  it.each([
    ["no code license", { codeLicense: " " }, "codeLicense"],
    ["a license that is not SPDX", { codeLicense: "MIT or" }, "codeLicense"],
    [
      "a weights license without its source",
      { weightsLicense: "Apache-2.0" },
      "weightsSource",
    ],
    [
      "a weights source that is not https",
      { weightsLicense: "MIT", weightsSource: "ftp://x" },
      "weightsSource",
    ],
    [
      "a closed part without a note",
      { closedParts: "Isaac Gym" },
      "closedParts",
    ],
    [
      "a reading without saying why",
      { commercialUseOverride: "NO", commercialUseNote: "NC." },
      "commercialUseNote",
    ],
    [
      "a note without a reading",
      { commercialUseNote: "Some explanation here." },
      "commercialUseNote",
    ],
    [
      "an unknown reading",
      { commercialUseOverride: "MAYBE" },
      "commercialUseOverride",
    ],
    ["no difficulty", { difficulty: "" }, "difficulty"],
    [
      "per package with a root license",
      { codeLicense: "Apache-2.0", perPackage: true },
      "codeLicense",
    ],
  ] as const)("refuses %s", (_name, fields, field) => {
    expect(Object.keys(errorsOf(fields))).toEqual([field]);
  });
});

describe("seed/software-review.json (the lead's recommendations, 2026-10-16)", () => {
  const root = path.resolve(import.meta.dirname, "../../..");
  const recommendations = JSON.parse(
    readFileSync(path.join(root, "seed/software-review.json"), "utf8"),
  ) as Recommendation[];
  const seed = new Map(
    (
      JSON.parse(
        readFileSync(path.join(root, "seed/software.json"), "utf8"),
      ) as Array<{ slug: string; difficulty?: string }>
    ).map((e) => [e.slug, e]),
  );

  it("has the 21 entries the weekly check left for a person, the 10 of 2026-11-04 and the 6 of 2026-11-05", () => {
    expect(recommendations).toHaveLength(37);
    for (const r of recommendations) {
      expect(seed.has(r.slug), r.slug).toBe(true);
      expect(r.reason, r.slug).toBeTruthy();
      expect(r.evidence.length, r.slug).toBeGreaterThan(0);
    }
  });

  it("every recommendation can be confirmed as it is", () => {
    for (const r of recommendations) {
      const result = checkReview({
        codeLicense: r.codeLicense,
        weightsLicense: r.weightsLicense ?? "",
        weightsSource: r.weightsSource ?? "",
        assetsLicense: r.assetsLicense ?? "",
        closedParts: (r.closedParts ?? [])
          .map((p) => `${p.name} | ${p.note}`)
          .join("\n"),
        commercialUseOverride: r.commercialUseOverride,
        commercialUseNote: r.commercialUseNote ?? "",
        difficulty: r.difficulty ?? seed.get(r.slug)?.difficulty ?? "",
        note: "",
        dismissConflicts: r.dismissConflicts,
        perPackage: Boolean(r.perPackage),
      });
      expect(result.ok ? [] : Object.entries(result.errors), r.slug).toEqual(
        [],
      );
    }
  });
});
