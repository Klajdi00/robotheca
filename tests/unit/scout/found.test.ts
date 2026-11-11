import { describe, expect, it } from "vitest";
import type { Analysis } from "@/lib/import/analyse";
import { foundText, licenseLine, scoutFound } from "@/lib/scout/found";

// What the scout found, summed up for the survey queue (BUILD_PLAN 2c):
// licences from the licence files only, "Non-commercial" when one says so.

const analysis = (licenses: Partial<Analysis["licenses"]>, over = {}) =>
  ({
    commitSha: "6".repeat(40),
    found: {
      images: ["images/arm.jpg"],
      partsFolders: [],
      cad: { count: 0 },
      electronics: { count: 0 },
      software: [],
      xacros: [],
      docs: null,
    },
    urdfs: [],
    bom: { path: "bom.csv", lines: 2, currencies: ["USD"] },
    robotYaml: null,
    licenses: {
      hardware: null,
      software: null,
      problems: [],
      files: [],
      ...licenses,
    },
    ...over,
  }) as unknown as Analysis;

const finding = (expression: string) => ({ expression, files: ["LICENSE"] });

describe("scoutFound", () => {
  it("labels a non-commercial licence, read from the files", () => {
    const found = scoutFound(
      analysis({
        hardware: finding("CC-BY-NC-SA-4.0"),
        software: finding("MIT"),
      }),
    );
    expect(found).toMatchObject({
      hardware: "CC-BY-NC-SA-4.0",
      software: "MIT",
      nonCommercial: true,
      photo: "images/arm.jpg",
      partsList: "bom.csv",
    });
    expect(licenseLine(found)).toBe("CC-BY-NC-SA-4.0 / MIT · Non-commercial");
  });

  it("writes one licence once, and says so when there is none", () => {
    expect(
      licenseLine(
        scoutFound(
          analysis({ hardware: finding("MIT"), software: finding("MIT") }),
        ),
      ),
    ).toBe("MIT");
    const none = scoutFound(
      analysis({ problems: [{ code: "no_license_file" }] }),
    );
    expect(licenseLine(none)).toBe("No licence found: ask the creator");
    expect(none.nonCommercial).toBe(false);
    expect(foundText(none)).toContain("Licence unclear: no licence file.");
  });

  it("says when nothing was found", () => {
    const found = scoutFound(
      analysis({}, { bom: null, found: { ...analysis({}).found, images: [] } }),
    );
    expect(foundText(found)).toBe(
      "Read at 6666666. No robot files found. No photo found.",
    );
  });
});
