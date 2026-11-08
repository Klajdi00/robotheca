import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { createPrismaClient } from "@/lib/prisma-client";
import { readCandidates } from "@/lib/scout/read";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// What the scout found for each new candidate (BUILD_PLAN 2c): the import's
// reader in the sandboxed child, the licence from the licence files (the
// fixture's GitHub badge says MIT, its LICENSE file is CC BY-NC-SA 4.0), a
// photo candidate and the parts list. Fixture:
// tests/fixtures/github/scout-org/new-arm.

const db = createPrismaClient(TEST_DATABASE_URL);
const ARM = "https://github.com/scout-org/new-arm";
const MISSING = "https://github.com/scout-org/not-there";
const SURVEY = "scout-2026-11-08";

const clean = () =>
  db.candidate.deleteMany({ where: { url: { in: [ARM, MISSING] } } });
beforeEach(async () => {
  await clean();
  for (const url of [ARM, MISSING])
    await db.candidate.create({
      data: {
        survey: SURVEY,
        url,
        platform: "github",
        name: url.split("/").pop()!,
        notes: "Found by the scout on 2026-11-08 (urdf).",
      },
    });
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("reading what a candidate holds", () => {
  it("records its files, its licence from the licence file, the non-commercial label, a photo and the parts list", async () => {
    const [arm, missing] = await readCandidates(
      { db, reader: fixtureReader(), run: childRunner },
      [ARM, MISSING],
    );
    expect(arm).toMatchObject({
      ok: true,
      found: {
        commit: "6".repeat(40),
        hardware: "CC-BY-NC-SA-4.0",
        nonCommercial: true,
        photo: "images/new_arm_photo.jpg",
        partsList: "bom.csv",
        robothecaYaml: null,
      },
    });
    expect(missing).toMatchObject({ ok: false });

    const row = await db.candidate.findUniqueOrThrow({ where: { url: ARM } });
    expect(row.license).toMatch(/^CC-BY-NC-SA-4\.0.* · Non-commercial$/);
    expect(row.notes).toMatch(
      /^Found by the scout on 2026-11-08 \(urdf\)\. Read at 6666666\. Found: .*Parts list: bom\.csv.*Non-commercial licence\. Photo candidate \(not looked at\): images\/new_arm_photo\.jpg\.$/,
    );
    const gone = await db.candidate.findUniqueOrThrow({
      where: { url: MISSING },
    });
    expect(gone.license).toBe(null);
    expect(gone.notes).toMatch(/Could not be read: /);
  }, 120_000);
});
