import { describe, expect, it } from "vitest";
import {
  codeLicenseFrom,
  maintenanceStatus,
  softwareCommercialUse,
  softwareLabels,
} from "@/lib/software/facts";

// Phase 10, steps 2 and 3: the code license from the root license files,
// the maintenance status, commercial use by ARCHITECTURE §6 and the labels
// (docs/SOFTWARE_PLAN.md; "Custom weights terms" added on 2026-10-16).

const NOW = new Date("2026-10-16T12:00:00Z");
const daysAgo = (days: number) =>
  new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000);

const licenses = (fields: Record<string, unknown> = {}) => ({
  codeLicense: "Apache-2.0" as string | null,
  weightsLicense: null as string | null,
  assetsLicense: null as string | null,
  closedParts: null as unknown,
  commercialUseOverride: null as "YES" | "NO" | "UNKNOWN" | null,
  ...fields,
});

const entry = (fields: Record<string, unknown> = {}) => ({
  ...licenses(),
  licenseSources: null as unknown,
  archived: false,
  discontinued: null as unknown,
  lastCommitAt: daysAgo(10) as Date | null,
  movedTo: null as string | null,
  ...fields,
});

describe("the code license", () => {
  it("is the license every root file says", () => {
    expect(
      codeLicenseFrom([
        { path: "LICENSE", id: "MIT" },
        { path: "COPYING", id: "MIT" },
      ]),
    ).toEqual({ expression: "MIT", problem: null });
  });

  it("is NONE when the repository has no license file", () => {
    expect(codeLicenseFrom([])).toEqual({ expression: "NONE", problem: null });
  });

  it("is left for an editor when the files name several licenses (AND or OR?)", () => {
    // Rust-style LICENSE-MIT + LICENSE-APACHE usually means "or": never guessed.
    expect(
      codeLicenseFrom([
        { path: "LICENSE-MIT", id: "MIT" },
        { path: "LICENSE-APACHE", id: "Apache-2.0" },
      ]),
    ).toEqual({ expression: null, problem: "several_licenses" });
  });

  it("is left for an editor when a text is not recognised", () => {
    expect(codeLicenseFrom([{ path: "LICENSE", id: null }])).toEqual({
      expression: null,
      problem: "not_recognised",
    });
  });
});

describe("the maintenance status", () => {
  it.each([
    [10, "active"],
    [90, "active"],
    [91, "maintained"],
    [365, "maintained"],
    [366, "stale"],
  ] as const)("a newest commit %i days old is %s", (days, status) => {
    expect(maintenanceStatus(entry({ lastCommitAt: daysAgo(days) }), NOW)).toBe(
      status,
    );
  });

  it("archived and discontinued come first; unknown before the first check", () => {
    expect(maintenanceStatus(entry({ archived: true }), NOW)).toBe("archived");
    expect(
      maintenanceStatus(
        entry({ archived: true, discontinued: { note: "x" } }),
        NOW,
      ),
    ).toBe("discontinued");
    expect(maintenanceStatus(entry({ lastCommitAt: null }), NOW)).toBeNull();
  });
});

describe("commercial use (ARCHITECTURE §6)", () => {
  it("is yes for permissive and copyleft code", () => {
    expect(softwareCommercialUse(licenses())).toBe("YES");
    expect(
      softwareCommercialUse(licenses({ codeLicense: "GPL-3.0-only" })),
    ).toBe("YES");
  });

  it("any non-commercial part makes it no, even with a closed core", () => {
    // AWSIM: Apache-2.0 code, CC BY-NC assets.
    expect(
      softwareCommercialUse(
        licenses({
          assetsLicense: "CC-BY-NC-4.0",
          closedParts: [{ name: "x", note: "y" }],
        }),
      ),
    ).toBe("NO");
    expect(
      softwareCommercialUse(licenses({ weightsLicense: "CC-BY-NC-SA-4.0" })),
    ).toBe("NO");
  });

  it("a closed core, no license or custom weights terms make it unknown", () => {
    expect(
      softwareCommercialUse(
        licenses({ closedParts: [{ name: "Unreal Engine 5", note: "" }] }),
      ),
    ).toBe("UNKNOWN");
    expect(softwareCommercialUse(licenses({ codeLicense: "NONE" }))).toBe(
      "UNKNOWN",
    );
    expect(
      softwareCommercialUse(
        licenses({ weightsLicense: "LicenseRef-Gemma-Terms-of-Use" }),
      ),
    ).toBe("UNKNOWN");
  });

  it("the editor's override wins; nothing before the code license is read", () => {
    expect(
      softwareCommercialUse(
        licenses({
          weightsLicense: "LicenseRef-Gemma-Terms-of-Use",
          commercialUseOverride: "YES",
        }),
      ),
    ).toBe("YES");
    expect(softwareCommercialUse(licenses({ codeLicense: null }))).toBeNull();
  });
});

describe("the labels", () => {
  it("none for a maintained permissive entry", () => {
    expect(softwareLabels(entry(), NOW)).toEqual([]);
  });

  it("custom weights terms, or non-commercial weights when the editor says no", () => {
    // openpi's pi0/pi0.5 under the Gemma terms: allowed with conditions.
    expect(
      softwareLabels(
        entry({
          weightsLicense: "LicenseRef-Gemma-Terms-of-Use",
          commercialUseOverride: "YES",
        }),
        NOW,
      ),
    ).toEqual(["custom_weights_terms"]);
    // GR00T N1.6: NVIDIA's non-commercial license.
    expect(
      softwareLabels(
        entry({
          weightsLicense: "LicenseRef-NVIDIA-Non-Commercial",
          commercialUseOverride: "NO",
        }),
        NOW,
      ),
    ).toEqual(["non_commercial_weights"]);
    expect(
      softwareLabels(entry({ weightsLicense: "CC-BY-NC-SA-4.0" }), NOW),
    ).toEqual(["non_commercial_weights"]);
  });

  // The owner, 2026-11-04: a code licence that itself forbids commercial
  // use shows "Non-commercial"; "Non-commercial weights" only when the code
  // allows it and the weights do not.
  // The owner, 2026-11-05: Isaac ROS's core licence allows use only with
  // NVIDIA GPUs: "Source available", never shown as free to use.
  it("source available when the code licence limits its use", () => {
    const core = {
      sourceUrl: "https://github.com/NVIDIA-ISAAC-ROS/isaac_ros_common",
      codeLicense: "LicenseRef-NVIDIA-Isaac-ROS-Software-License",
    };
    expect(softwareLabels(entry(core), NOW)).toEqual(["source_available"]);
    expect(
      softwareLabels(
        entry({ ...core, sourceUrl: "https://github.com/someone/fork" }),
        NOW,
      ),
    ).toEqual([]);
  });

  it("non-commercial when the code licence forbids it, read in that repository", () => {
    const graspgen = {
      sourceUrl: "https://github.com/NVlabs/GraspGen",
      codeLicense: "LicenseRef-NVIDIA-License",
      weightsLicense: "LicenseRef-NVIDIA-License",
      commercialUseOverride: "NO" as const,
    };
    expect(softwareLabels(entry(graspgen), NOW)).toEqual(["non_commercial"]);
    expect(
      softwareLabels(
        entry({
          ...graspgen,
          sourceUrl: "https://github.com/NVlabs/FoundationPose",
          weightsLicense: "LicenseRef-NVIDIA-Open-Model-License",
        }),
        NOW,
      ),
    ).toEqual(["non_commercial"]);
    // The same id read nowhere else: not assumed (Isaac GR00T's weights).
    expect(
      softwareLabels(
        entry({ ...graspgen, sourceUrl: "https://github.com/someone/other" }),
        NOW,
      ),
    ).toEqual(["non_commercial_weights"]);
    // Non-commercial code and weights: one label, not two.
    expect(
      softwareLabels(
        entry({
          codeLicense: "CC-BY-NC-4.0",
          weightsLicense: "CC-BY-NC-4.0",
        }),
        NOW,
      ),
    ).toEqual(["non_commercial"]);
  });

  it("each other label from its data", () => {
    expect(
      softwareLabels(
        entry({
          codeLicense: "NONE",
          closedParts: [{ name: "Isaac Sim", note: "" }],
          licenseSources: { conflict: ["MIT"] },
          lastCommitAt: daysAgo(400),
          movedTo: "ros-2",
        }),
        NOW,
      ),
    ).toEqual([
      "no_license",
      "closed_core",
      "conflicting_licenses",
      "stale",
      "moved",
    ]);
    expect(
      softwareLabels(
        entry({ assetsLicense: "CC-BY-NC-4.0", archived: true }),
        NOW,
      ),
    ).toEqual(["non_commercial", "archived"]);
  });

  it("a conflict a person explained away no longer shows; a new one does", () => {
    const sources = { conflict: ["CC-BY-4.0", "EPL-2.0"] };
    expect(
      softwareLabels(
        entry({
          licenseSources: sources,
          review: { dismissedConflicts: ["CC-BY-4.0", "EPL-2.0"] },
        }),
        NOW,
      ),
    ).toEqual([]);
    expect(
      softwareLabels(
        entry({
          licenseSources: sources,
          review: { dismissedConflicts: ["CC-BY-4.0"] },
        }),
        NOW,
      ),
    ).toEqual(["conflicting_licenses"]);
  });

  it("a collection of packages checked by a person is licensed per package, not unlicensed", () => {
    expect(softwareLabels(entry({ codeLicense: "NONE" }), NOW)).toEqual([
      "no_license",
    ]);
    expect(
      softwareLabels(
        entry({ codeLicense: "NONE", review: { perPackage: true } }),
        NOW,
      ),
    ).toEqual(["licensed_per_package"]);
  });
});
