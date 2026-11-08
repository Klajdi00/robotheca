import type { PrismaClient } from "@/generated/prisma/client";
import type { GitHubReader } from "@/lib/github/types";
import type { Runner } from "@/worker/runner";
import { type ArxivFetch, searchArxiv } from "./arxiv";
import {
  CODE_QUERIES,
  combineFinds,
  repositoryQueries,
  searchGitHub,
} from "./github";
import { readCandidates } from "./read";
import { runScout, type ScoutReport } from "./run";
import type { GitHubSearch } from "./search";

// The scout's daily job (BUILD_PLAN 2c): GitHub's search and arXiv, the
// matching and the daily cap (run.ts), then a reading of each new
// candidate (read.ts). The worker ticks it every hour (scripts/worker.ts,
// only with SCOUT=on); it runs once a day. Each run is a ScoutRun row, so
// the server check (deploy/watch.sh) can alert when a run fails or none
// has succeeded for more than a day. No AI: the scout spends nothing (the
// AI pre-fill happens only when a person imports a candidate, under the
// import's own budget).

export interface ScoutDeps {
  db: PrismaClient;
  reader: GitHubReader;
  run: Runner;
  search: GitHubSearch;
  fetchArxiv: ArxivFetch;
  /** Waits between GitHub searches (tests pass a no-op). */
  wait?: (ms: number) => Promise<void>;
}

export interface ScoutRunReport extends ScoutReport {
  arxiv: { papers: number; withRepo: number };
  /** New candidates whose repository could not be read. */
  unread: number;
}

/** A run still marked running after this long has died (a restart). */
const STALE_MS = 2 * 60 * 60_000;

export type DailyOutcome =
  | { status: "done"; report: ScoutRunReport }
  | { status: "failed"; error: string }
  | { status: "already_today" }
  | { status: "running" };

export async function runDailyScout(
  deps: ScoutDeps,
  now = new Date(),
): Promise<DailyOutcome> {
  const { db } = deps;
  const day = now.toISOString().slice(0, 10);
  if (await db.scoutRun.findFirst({ where: { day, ok: true } }))
    return { status: "already_today" };
  const running = await db.scoutRun.findFirst({
    where: { ok: null, startedAt: { gt: new Date(now.getTime() - STALE_MS) } },
  });
  if (running) return { status: "running" };
  // A run that died in a restart counts as failed.
  await db.scoutRun.updateMany({
    where: { ok: null },
    data: {
      ok: false,
      error: "It stopped before its end (the worker restarted).",
      finishedAt: now,
    },
  });

  const run = await db.scoutRun.create({ data: { day, startedAt: now } });
  try {
    const github = await searchGitHub(deps.search, now, deps.wait);
    const arxiv = await searchArxiv(deps.fetchArxiv, deps.reader, now);
    const failed = [...github.failed, ...arxiv.failed];
    const report = await runScout(
      db,
      { finds: combineFinds(github.finds, arxiv.finds), failed },
      now,
    );
    const outcomes = await readCandidates(deps, report.added);
    const full: ScoutRunReport = {
      ...report,
      arxiv: { papers: arxiv.papers, withRepo: arxiv.withRepo },
      unread: outcomes.filter((o) => !o.ok).length,
    };
    // Some searches may fail and the run still count; all of them: a failure.
    const searches = repositoryQueries(now).length + CODE_QUERIES.length + 1;
    const ok = failed.length < searches;
    await db.scoutRun.update({
      where: { id: run.id },
      data: {
        ok,
        finishedAt: new Date(),
        error: ok
          ? null
          : `Every search failed: ${failed.join("; ")}`.slice(0, 1000),
        report: full as unknown as object,
      },
    });
    return ok
      ? { status: "done", report: full }
      : { status: "failed", error: "Every search failed" };
  } catch (e) {
    const error = (e instanceof Error ? e.message : String(e)).slice(0, 1000);
    await db.scoutRun.update({
      where: { id: run.id },
      data: { ok: false, finishedAt: new Date(), error },
    });
    return { status: "failed", error };
  }
}
