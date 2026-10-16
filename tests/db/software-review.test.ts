import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { softwareLabels } from "@/lib/software/facts";
import { checkReview, saveReview } from "@/lib/software/review";
import { TEST_DATABASE_URL } from "./setup";

// Phase 10, step 6: saving a person's review sets the licenses, computes
// commercial use again, and records the README conflicts explained away,
// which a later check does not bring back.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "review-test-zenoh";
const NOW = new Date("2026-10-16T12:00:00Z");
let id = "";

const clean = () => db.software.deleteMany({ where: { slug: SLUG } });
beforeAll(async () => {
  await clean();
  id = (
    await db.software.create({
      data: {
        slug: SLUG,
        name: "Review test",
        category: "MIDDLEWARE",
        type: "LIBRARY",
        sourceUrl: "https://github.com/example/review-test",
        platform: "GITHUB",
        codeLicense: "Apache-2.0",
        commercialUse: "YES",
        lastCommitAt: NOW,
        licenseSources: {
          commit: "a".repeat(40),
          files: [{ path: "LICENSE", id: "Apache-2.0" }],
          problem: null,
          readme: { path: "README.md", named: ["EPL-2.0", "Apache-2.0"] },
          conflict: ["EPL-2.0"],
        },
      },
    })
  ).id;
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("saving a review", () => {
  it("settles a dual license and removes a conflict the reviewer explained", async () => {
    const checked = checkReview({
      codeLicense: "EPL-2.0 OR Apache-2.0",
      weightsLicense: "",
      weightsSource: "",
      assetsLicense: "",
      closedParts: "",
      commercialUseOverride: "",
      commercialUseNote: "",
      difficulty: "INTERMEDIATE",
      note: "",
      dismissConflicts: true,
      perPackage: false,
    });
    if (!checked.ok) throw new Error("the review should be valid");
    expect(await saveReview(db, id, checked.data, "owner-id", NOW)).toBe(
      "saved",
    );
    const row = await db.software.findUniqueOrThrow({ where: { id } });
    expect(row).toMatchObject({
      codeLicense: "EPL-2.0 OR Apache-2.0",
      commercialUse: "YES",
      difficulty: "INTERMEDIATE",
      closedParts: null,
      review: {
        at: NOW.toISOString(),
        by: "owner-id",
        dismissedConflicts: ["EPL-2.0"],
      },
    });
    expect(softwareLabels(row, NOW)).toEqual([]);
  });

  it("an editor's reading of custom terms sets commercial use", async () => {
    const checked = checkReview({
      codeLicense: "Apache-2.0",
      weightsLicense: "LicenseRef-Gemma-Terms-of-Use",
      weightsSource: "https://github.com/example/review-test/blob/main/LICENSE",
      assetsLicense: "",
      closedParts: "",
      commercialUseOverride: "YES",
      commercialUseNote: "Gemma terms: commercial use with conditions.",
      difficulty: "ADVANCED",
      note: "",
      dismissConflicts: false,
      perPackage: false,
    });
    if (!checked.ok) throw new Error("the review should be valid");
    await saveReview(db, id, checked.data, "owner-id", NOW);
    const row = await db.software.findUniqueOrThrow({ where: { id } });
    expect(row).toMatchObject({
      commercialUse: "YES",
      commercialUseOverride: "YES",
      review: { dismissedConflicts: [] },
    });
    expect(softwareLabels(row, NOW)).toEqual([
      "custom_weights_terms",
      "conflicting_licenses",
    ]);
  });

  it("an entry gone meanwhile", async () => {
    const checked = checkReview({
      codeLicense: "MIT",
      weightsLicense: "",
      weightsSource: "",
      assetsLicense: "",
      closedParts: "",
      commercialUseOverride: "",
      commercialUseNote: "",
      difficulty: "BEGINNER",
      note: "",
      dismissConflicts: false,
      perPackage: false,
    });
    if (!checked.ok) throw new Error("the review should be valid");
    expect(await saveReview(db, "no-such-id", checked.data, "x", NOW)).toBe(
      "not_found",
    );
  });
});
