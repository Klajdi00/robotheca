import { describe, expect, it } from "vitest";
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
      },
    });
  });

  it("accepts NONE for a project without a license", () => {
    expect(checkReview(input({ codeLicense: "NONE" })).ok).toBe(true);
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
  ] as const)("refuses %s", (_name, fields, field) => {
    expect(Object.keys(errorsOf(fields))).toEqual([field]);
  });
});
