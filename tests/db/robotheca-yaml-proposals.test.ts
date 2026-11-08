import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import type { WorkerDeps } from "@/lib/import/jobs";
import { fakeProvider } from "@/lib/llm/fake";
import { createPrismaClient } from "@/lib/prisma-client";
import {
  loadProposal,
  PROPOSAL_DAYS,
  proposalsPerHour,
  startProposal,
} from "@/lib/robot-yaml/proposals";
import { drainQueue } from "@/worker/loop";
import { childRunner, type Runner } from "@/worker/runner";
import { SandboxError } from "@/worker/sandbox";
import { TEST_DATABASE_URL } from "./setup";

// The robotheca.yaml generator end to end (track A, item 3; the owner's go
// of 2026-11-08): a request queued by the web side, read by the worker with
// the real sandboxed child from the fixture repositories
// (tests/fixtures/github), the file proposed, shown to its author only,
// removed after PROPOSAL_DAYS. Rows are named after track A: other tests
// never see them.

const db = createPrismaClient(TEST_DATABASE_URL);
const deps: WorkerDeps = {
  db,
  reader: fixtureReader(),
  llm: fakeProvider(),
  run: childRunner,
};
const ALICE = "test-track-a-alice";
const BOB = "test-track-a-bob";
const mine = { userId: { in: [ALICE, BOB] } };

const tooSlow: Runner = async () => {
  throw new SandboxError("timeout", "took longer than 300 s");
};

beforeEach(async () => {
  await db.robothecaYamlProposal.deleteMany({ where: mine });
});

afterAll(async () => {
  await db.robothecaYamlProposal.deleteMany({ where: mine });
  await db.$disconnect();
});

async function started(userId: string, input: string) {
  const result = await startProposal(db, userId, input);
  if (!result.ok) throw new Error(result.error);
  return result.id;
}

describe("a signed-in person asks for a file", () => {
  it("is read by the worker and gets the proposed file", async () => {
    const id = await started(ALICE, "github.com/alice/arm-readme");
    expect((await loadProposal(db, ALICE, id))!.status).toBe("PENDING");
    await drainQueue(deps);
    const done = (await loadProposal(db, ALICE, id))!;
    expect(done.status).toBe("DONE");
    expect(done.repoUrl).toBe("https://github.com/alice/arm-readme");
    expect(done.commitSha).toMatch(/^[0-9a-f]{40}$/);
    expect(done.fromCreator).toBe(false);
    expect(done.toFill).toEqual(["category", "difficulty"]);
    expect(done.text).toContain('format_version: "1.0"');
    expect(done.text).toContain("hardware: Apache-2.0");
  });

  it("gets the creator's own file back when the repository has one", async () => {
    const id = await started(ALICE, "https://github.com/alice/arm-with-yaml");
    await drainQueue(deps);
    const done = (await loadProposal(db, ALICE, id))!;
    expect(done.status).toBe("DONE");
    expect(done.fromCreator).toBe(true);
    expect(done.toFill).toEqual([]);
    expect(done.text).toContain("name: Fixture Arm");
  });

  it("is seen by nobody else", async () => {
    const id = await started(ALICE, "github.com/alice/arm-readme");
    expect(await loadProposal(db, BOB, id)).toBeNull();
  });

  it("refuses a link that is not a GitHub repository", async () => {
    expect(await startProposal(db, ALICE, "https://example.org/x")).toEqual({
      ok: false,
      error: "invalid_link",
    });
  });

  it("is limited per person per hour", async () => {
    await db.robothecaYamlProposal.createMany({
      data: Array.from({ length: proposalsPerHour() }, () => ({
        userId: ALICE,
        repoUrl: "https://github.com/alice/arm-readme",
        repoOwner: "alice",
        repoName: "arm-readme",
        status: "DONE",
      })),
    });
    expect(
      await startProposal(db, ALICE, "github.com/alice/arm-readme"),
    ).toEqual({ ok: false, error: "too_many" });
    // Someone else is not limited by Alice's requests.
    expect(
      (await startProposal(db, BOB, "github.com/alice/arm-readme")).ok,
    ).toBe(true);
  });
});

describe("when reading fails", () => {
  it("says why, and nobody waits forever", async () => {
    const id = await started(ALICE, "github.com/alice/arm-readme");
    await drainQueue({ ...deps, run: tooSlow });
    const failed = (await loadProposal(db, ALICE, id))!;
    expect(failed.status).toBe("FAILED");
    expect(failed.error).toBe("worker_timeout");
    expect(failed.text).toBeNull();
  });

  it("a repository that does not exist", async () => {
    const id = await started(ALICE, "github.com/alice/no-such-robot");
    await drainQueue(deps);
    const failed = (await loadProposal(db, ALICE, id))!;
    expect(failed.status).toBe("FAILED");
    expect(failed.error).toBe("not_found");
  });
});

describe("kept for a short time", () => {
  it(`removes requests older than ${PROPOSAL_DAYS} days when the worker runs`, async () => {
    const old = await db.robothecaYamlProposal.create({
      data: {
        userId: BOB,
        repoUrl: "https://github.com/alice/arm-readme",
        repoOwner: "alice",
        repoName: "arm-readme",
        status: "DONE",
        createdAt: new Date(Date.now() - (PROPOSAL_DAYS + 1) * 86_400_000),
      },
    });
    // Hidden at once, even before the worker removes it.
    expect(await loadProposal(db, BOB, old.id)).toBeNull();
    await started(ALICE, "github.com/alice/arm-readme");
    await drainQueue(deps);
    expect(
      await db.robothecaYamlProposal.findUnique({ where: { id: old.id } }),
    ).toBeNull();
  });
});
