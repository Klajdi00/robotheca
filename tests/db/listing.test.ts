import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import type { WorkerDeps } from "@/lib/import/jobs";
import { fakeProvider } from "@/lib/llm/fake";
import { createPrismaClient } from "@/lib/prisma-client";
import type { ListingEntry } from "@/lib/robots/listing";
import {
  checkListings,
  publishListings,
  saveDrafts,
} from "@/lib/robots/listing-store";
import { runScoreJob } from "@/lib/score/job";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// Robots hosted outside GitHub (docs/HOSTED_ELSEWHERE.md): drafts from a
// listing file, published after the owner's check by eye; the GitHub jobs
// leave them alone. The entries are test data.

const db = createPrismaClient(TEST_DATABASE_URL);
const deps: Pick<WorkerDeps, "db" | "reader" | "llm" | "run"> = {
  db,
  reader: fixtureReader(),
  llm: fakeProvider(),
  run: childRunner,
};
const PAGE = "https://oshwhub.com/db-test-creator/";

function entry(id: string, over: Partial<ListingEntry> = {}): ListingEntry {
  return {
    id,
    name: `Listing test ${id}`,
    platform: "oshwhub",
    url: `${PAGE}${id.toLowerCase()}`,
    creator: { name: "db-test-creator" },
    license_as_stated: "CC BY-NC-SA 3.0",
    category: "quadruped",
    difficulty: "intermediate",
    summary: "A test robot dog.",
    whole_robot: true,
    offers: ["printable_parts", "pcb", "bom"],
    read_at: "2026-10-24",
    read_from: "docs/batches/test.md",
    ...over,
  };
}

const clean = () =>
  db.robot.deleteMany({ where: { sourceRepo: { startsWith: PAGE } } });

beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("listings", () => {
  it("saves drafts of the ready entries only", async () => {
    const checks = await checkListings(db, [
      entry("L1"),
      entry("L2", { offers: ["pcb"] }),
    ]);
    const saved = await saveDrafts(db, checks);
    expect(saved).toEqual([
      { id: "L1", slug: "listing-test-l1", outcome: "created" },
      { id: "L2", outcome: "not_ready" },
    ]);
    const row = await db.robot.findFirstOrThrow({
      where: { sourceRepo: `${PAGE}l1` },
    });
    expect(row).toMatchObject({
      status: "DRAFT",
      sourcePlatform: "OSHWHUB",
      sourceRef: "",
      commercialUse: "NO",
      origin: "CN",
    });
  });

  it("updates its own draft when the file is run again", async () => {
    await saveDrafts(db, await checkListings(db, [entry("L1")]));
    const again = await checkListings(db, [
      entry("L1", { summary: "Corrected." }),
    ]);
    expect(again[0].problems).toEqual([]);
    expect(await saveDrafts(db, again)).toEqual([
      { id: "L1", slug: "listing-test-l1", outcome: "updated" },
    ]);
    expect(await db.robot.count({ where: { sourceRepo: `${PAGE}l1` } })).toBe(
      1,
    );
  });

  it("publishes with the owner's check, then counts as known", async () => {
    await saveDrafts(db, await checkListings(db, [entry("L1")]));
    const checks = await checkListings(db, [entry("L1")]);
    const now = new Date("2026-10-25T09:00:00Z");
    expect(await publishListings(db, checks, "owner", now)).toEqual([
      { id: "L1", slug: "listing-test-l1", outcome: "published" },
    ]);
    const row = await db.robot.findFirstOrThrow({
      where: { sourceRepo: `${PAGE}l1` },
    });
    expect(row.status).toBe("PUBLISHED");
    expect(row.listing).toMatchObject({
      checked: { by: "owner", at: "2026-10-25" },
    });
    // Run again, the published page is a duplicate: nothing changes.
    const later = await checkListings(db, [entry("L1")]);
    expect(later[0].duplicate).toBe(true);
    expect(await saveDrafts(db, later)).toEqual([
      { id: "L1", outcome: "not_ready" },
    ]);
  });

  it("never publishes an entry without a draft", async () => {
    const checks = await checkListings(db, [entry("L3")]);
    expect(await publishListings(db, checks, "owner")).toEqual([
      { id: "L3", outcome: "no_draft" },
    ]);
  });

  it("is never scored: the score job leaves it alone", async () => {
    await saveDrafts(db, await checkListings(db, [entry("L1")]));
    const row = await db.robot.findFirstOrThrow({
      where: { sourceRepo: `${PAGE}l1` },
    });
    expect(await runScoreJob(deps, { robotId: row.id })).toBe(
      "hosted_elsewhere",
    );
    const after = await db.robot.findUniqueOrThrow({ where: { id: row.id } });
    expect(after.buildability).toBeNull();
    expect(after.readmeFacts).toBeNull();
  });
});
