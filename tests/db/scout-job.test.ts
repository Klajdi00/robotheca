import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { GitHubError } from "@/lib/github/types";
import { createPrismaClient } from "@/lib/prisma-client";
import { runDailyScout, type ScoutDeps } from "@/lib/scout/job";
import { fixtureSearch, type GitHubSearch } from "@/lib/scout/search";
import { childRunner } from "@/worker/runner";
import { TEST_DATABASE_URL } from "./setup";

// The scout's daily job (BUILD_PLAN 2c): once a day, each run recorded for
// the server check's alert. Fixtures only (GitHub search, arXiv, the
// repositories); the reading runs in the sandboxed child.

const db = createPrismaClient(TEST_DATABASE_URL);
const NOW = new Date("2026-11-08T06:00:00Z");
const FEED = readFileSync(
  path.join(process.cwd(), "tests/fixtures/arxiv/cs-ro.xml"),
  "utf8",
);
const PREFIX = "https://github.com/scout-org/";

const deps = (over: Partial<ScoutDeps> = {}): ScoutDeps => ({
  db,
  reader: fixtureReader(),
  run: childRunner,
  search: fixtureSearch(),
  fetchArxiv: async () => FEED,
  wait: async () => {},
  ...over,
});
const refused: GitHubSearch = {
  async repositories() {
    throw new GitHubError("rate_limited", "limit");
  },
  async code() {
    throw new GitHubError("rate_limited", "limit");
  },
};

async function clean() {
  await db.scoutRun.deleteMany({});
  await db.candidate.deleteMany({ where: { url: { startsWith: PREFIX } } });
}
beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("the scout's daily job", () => {
  it("runs once a day, adds and reads candidates, and records the run", async () => {
    const outcome = await runDailyScout(deps(), NOW);
    expect(outcome.status).toBe("done");
    if (outcome.status !== "done") return;
    expect(outcome.report).toMatchObject({
      survey: "scout-2026-11-08",
      arxiv: { papers: 3, withRepo: 2 },
      failed: [],
    });
    expect(outcome.report.added).toContain(`${PREFIX}new-arm`);
    // The fixture repositories that do not exist cannot be read.
    expect(outcome.report.unread).toBe(outcome.report.added.length - 1);

    const arm = await db.candidate.findUniqueOrThrow({
      where: { url: `${PREFIX}new-arm` },
    });
    expect(arm.license).toMatch(/Non-commercial$/);
    expect(arm.notes).toMatch(
      /arxiv:2611\.00001v1.*Paper: https:\/\/arxiv\.org\/abs\/2611\.00001v1\..*Read at 6666666\./,
    );

    const [run] = await db.scoutRun.findMany();
    expect(run).toMatchObject({ day: "2026-11-08", ok: true, error: null });
    expect(run.finishedAt).not.toBe(null);

    expect(
      await runDailyScout(deps(), new Date("2026-11-08T07:00:00Z")),
    ).toEqual({ status: "already_today" });
  }, 120_000);

  it("searches GitHub only when arXiv is off", async () => {
    const outcome = await runDailyScout(deps({ fetchArxiv: null }), NOW);
    expect(outcome.status).toBe("done");
    if (outcome.status !== "done") return;
    expect(outcome.report.arxiv).toBe(null);
    const arm = await db.candidate.findUniqueOrThrow({
      where: { url: `${PREFIX}new-arm` },
    });
    expect(arm.notes).not.toMatch(/arxiv/i);
    // Every GitHub search refused, arXiv off: nothing searched, a failure.
    await db.scoutRun.deleteMany({});
    const none = await runDailyScout(
      deps({
        search: refused,
        fetchArxiv: null,
      }),
      NOW,
    );
    expect(none).toEqual({ status: "failed", error: "Every search failed" });
  }, 120_000);

  it("records a failure when every search fails, and tries again in the next hour", async () => {
    const outcome = await runDailyScout(
      deps({
        search: refused,
        fetchArxiv: async () => {
          throw new Error("arXiv answered 503");
        },
      }),
      NOW,
    );
    expect(outcome).toEqual({ status: "failed", error: "Every search failed" });
    const [run] = await db.scoutRun.findMany();
    expect(run.ok).toBe(false);
    expect(run.error).toMatch(/^Every search failed: .*arXiv answered 503/);
    // Not "already today": a failed day is tried again.
    const again = await runDailyScout(deps(), new Date("2026-11-08T07:00:00Z"));
    expect(again.status).toBe("done");
  }, 120_000);

  it("records a crash as a failure", async () => {
    const outcome = await runDailyScout(
      deps({
        search: {
          ...refused,
          async repositories() {
            throw new Error("something unexpected");
          },
        },
      }),
      NOW,
    );
    expect(outcome).toEqual({
      status: "failed",
      error: "something unexpected",
    });
    expect((await db.scoutRun.findFirstOrThrow()).ok).toBe(false);
  });

  it("waits for a run that is going, and marks one that died as failed", async () => {
    await db.scoutRun.create({
      data: { day: "2026-11-08", startedAt: new Date("2026-11-08T05:30:00Z") },
    });
    expect(await runDailyScout(deps(), NOW)).toEqual({ status: "running" });
    // Three hours later it never ended: the worker restarted.
    const later = await runDailyScout(
      deps({ search: refused, fetchArxiv: async () => "<feed></feed>" }),
      new Date("2026-11-08T08:30:00Z"),
    );
    expect(later.status).toBe("done");
    const runs = await db.scoutRun.findMany({ orderBy: { startedAt: "asc" } });
    expect(runs.map((r) => [r.ok, r.error])).toEqual([
      [false, "It stopped before its end (the worker restarted)."],
      [true, null],
    ]);
  });
});
