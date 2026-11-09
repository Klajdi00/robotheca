// Usage: npm run worker
// The worker process (docs/SECURITY.md §1.3): runs the jobs the web server
// queues (reading repositories, publishing robots). Repository files are
// parsed and converted in child processes with time and memory limits.
//
// WORKER_CONCURRENCY  jobs at a time (default 2)
// WORKER_PORT         health check on 127.0.0.1 (default 3199): GET /health

import { createServer } from "node:http";
import "dotenv/config";
import { deleteExpired } from "../src/lib/account/expired";
import { deleteOldQuestions } from "../src/lib/assistant/ask";
import { deleteOldCorrections } from "../src/lib/corrections/correction";
import { githubReader } from "../src/lib/github";
import { runLinkChecks } from "../src/lib/links/run";
import type { WorkerDeps } from "../src/lib/import/jobs";
import { claimNext, enqueue, requeueJob } from "../src/lib/jobs/queue";
import { llmProvider } from "../src/lib/llm";
import { importAnyOwner, testMode } from "../src/lib/test-mode";
import {
  PHOTO_VIDEO,
  photoVideoCandidates,
} from "../src/lib/media/photo-video";
import { deleteOldModeration } from "../src/lib/reports/decide";
import { forgetOldSuggestions } from "../src/lib/suggestions/store";
import { dueRepoStatsIds } from "../src/lib/robots/repo-stats";
import { dueSoftwareIds } from "../src/lib/software/check";
import { readHubFigures } from "../src/lib/software/hub-job";
import { undescribedSoftwareIds } from "../src/lib/software/describe";
import { dueSoftwareStatsIds } from "../src/lib/software/stats";
import { arxivFetch } from "../src/lib/scout/arxiv";
import { runDailyScout, scoutArxivOn } from "../src/lib/scout/job";
import { octokitSearch } from "../src/lib/scout/search";
import { runWeeklyTick } from "../src/lib/updates/weekly";
import { recover, runJob } from "../src/worker/loop";
import { childRunner } from "../src/worker/runner";

const POLL_MS = 1000;
const RECOVER_EVERY_MS = 60_000;
/** Expired sessions and sign-in states, old reports (privacy page). */
const CLEAN_EVERY_MS = 60 * 60_000;
/**
 * The software catalogue's weekly check (Phase 10): each hour, the entries
 * due are queued, at most this many (about 4 GitHub calls each).
 */
const SOFTWARE_CHECKS_PER_HOUR = 25;
/**
 * The robots' GitHub counts, once a day each (home page rows, 2026-10-16):
 * each hour, at most this many robots without today's (one call each).
 */
const ROBOT_STATS_PER_HOUR = 60;
/** The same for the catalogue's entries (mixed home rows, 2026-10-16). */
const SOFTWARE_STATS_PER_HOUR = 100;
/**
 * The weekly link check (item 22.16c, src/lib/links): a run every hour, the
 * first 10 minutes after the worker starts (the /bot page that announces it
 * has been live since 2026-11-05 12:17 UTC; an hour's wait after each
 * restart kept deploys from ever reaching a first run). Beside the job
 * loop: its waits of 10 seconds per site never hold up imports. Never in
 * test mode (no request leaves the computer in tests).
 */
const LINK_CHECK_EVERY_MS = 60 * 60_000;
const LINK_CHECK_FIRST_MS = 10 * 60_000;
/**
 * AI models' figures on Hugging Face (layouts step 3,
 * src/lib/software/hub-job.ts): a run every hour, the first 15 minutes after
 * the worker starts, beside the job loop like the link check. Only with
 * HUB_FIGURES=on (off until the /bot page that announces it is live), never
 * in test mode.
 */
const HUB_FIGURES_EVERY_MS = 60 * 60_000;
const HUB_FIGURES_FIRST_MS = 15 * 60_000;
/**
 * The scout (track B, BUILD_PLAN 2c, src/lib/scout/job.ts): a tick every
 * hour, the first 20 minutes after the worker starts; it runs once a day
 * (GitHub's search and arXiv, at most 20 candidates into /admin/survey).
 * Only with SCOUT=on (the owner's go after the deploy; /bot announces it
 * since 2026-11-08), never in test mode.
 */
const SCOUT_EVERY_MS = 60 * 60_000;
const SCOUT_FIRST_MS = 20 * 60_000;
/**
 * The weekly look at each robot's repository (track B,
 * src/lib/updates/weekly.ts): a tick every hour, the first 25 minutes after
 * the worker starts; each robot is looked at once a week, at most 40 per
 * tick. Only with WEEKLY_UPDATES=on (after the lead's try on the server),
 * never in test mode.
 */
const WEEKLY_EVERY_MS = 60 * 60_000;
const WEEKLY_FIRST_MS = 25 * 60_000;

const positive = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

async function main() {
  const concurrency = positive(process.env.WORKER_CONCURRENCY, 2);
  const port = positive(process.env.WORKER_PORT, 3199);
  importAnyOwner(); // Refused in production: fail now, not on the first job.

  const { prisma } = await import("../src/lib/prisma-client");
  const deps: WorkerDeps = {
    db: prisma,
    reader: githubReader(),
    llm: llmProvider(),
    run: childRunner,
  };
  const running = new Set<string>();
  let stopping = false;

  const health = createServer((req, res) => {
    const ok = req.url === "/health" && !stopping;
    res.writeHead(ok ? 200 : 503, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok, running: running.size }));
  });
  health.listen(port, "127.0.0.1");

  const stop = async () => {
    if (stopping) return;
    stopping = true;
    // Unfinished jobs go back to the queue; their children stop with us.
    await Promise.all([...running].map((id) => requeueJob(prisma, id)));
    health.close();
    await prisma.$disconnect();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);

  if (!testMode()) {
    let checking = false;
    const linkCheck = () => {
      if (checking || stopping) return;
      checking = true;
      runLinkChecks({ db: prisma })
        .then((r) =>
          console.log(
            `Link check: ${r.checked} checked (${r.ok} answer, ${r.failed} failed), ${r.notChecked} not checked`,
          ),
        )
        .catch((e) => console.error("Link check failed:", e))
        .finally(() => {
          checking = false;
        });
    };
    setTimeout(() => {
      linkCheck();
      setInterval(linkCheck, LINK_CHECK_EVERY_MS).unref();
    }, LINK_CHECK_FIRST_MS).unref();
  }

  if (!testMode() && process.env.HUB_FIGURES === "on") {
    let reading = false;
    const hubFigures = () => {
      if (reading || stopping) return;
      reading = true;
      readHubFigures(prisma)
        .then((r) =>
          console.log(
            `Hugging Face figures: ${r.read} read, ${r.missing} without figures${r.stopped ? `, stopped (${r.stopped}${r.detail ? `: ${r.detail}` : ""})` : ""}`,
          ),
        )
        .catch((e) => console.error("Hugging Face figures failed:", e))
        .finally(() => {
          reading = false;
        });
    };
    setTimeout(() => {
      hubFigures();
      setInterval(hubFigures, HUB_FIGURES_EVERY_MS).unref();
    }, HUB_FIGURES_FIRST_MS).unref();
  }

  if (!testMode() && process.env.SCOUT === "on") {
    let scouting = false;
    const scout = () => {
      if (scouting || stopping) return;
      scouting = true;
      runDailyScout({
        ...deps,
        search: octokitSearch(),
        // GitHub only unless SCOUT_ARXIV=on (arXiv's robots.txt, 2026-11-08).
        fetchArxiv: scoutArxivOn() ? arxivFetch : null,
      })
        .then((r) => {
          if (r.status === "done")
            console.log(
              `Scout: ${r.report.found} found, ${r.report.added.length} added to ${r.report.survey}, ${r.report.overCap} over the cap, ${r.report.failed.length} search(es) failed`,
            );
          else if (r.status === "failed")
            console.error(`Scout failed: ${r.error}`);
        })
        .catch((e) => console.error("Scout failed:", e))
        .finally(() => {
          scouting = false;
        });
    };
    setTimeout(() => {
      scout();
      setInterval(scout, SCOUT_EVERY_MS).unref();
    }, SCOUT_FIRST_MS).unref();
  }

  if (!testMode() && process.env.WEEKLY_UPDATES === "on") {
    let looking = false;
    const weekly = () => {
      if (looking || stopping) return;
      looking = true;
      runWeeklyTick({ db: prisma, reader: deps.reader })
        .then((r) => {
          if (r.looked > 0 || r.finished > 0)
            console.log(
              `Weekly look: ${r.looked} robot(s) (${JSON.stringify(r.outcomes)}), ${r.finished} update(s) moved on${r.stopped ? ", stopped at GitHub's limit" : ""}`,
            );
        })
        .catch((e) => console.error("Weekly look failed:", e))
        .finally(() => {
          looking = false;
        });
    };
    setTimeout(() => {
      weekly();
      setInterval(weekly, WEEKLY_EVERY_MS).unref();
    }, WEEKLY_FIRST_MS).unref();
  }

  console.log(
    `Worker ready: ${concurrency} job(s) at a time, health on http://127.0.0.1:${port}/health` +
      (testMode() ? " (test mode: GitHub and the LLM are fixtures)" : ""),
  );
  await recover(deps);
  let recovered = Date.now();
  let cleaned = 0;

  while (!stopping) {
    try {
      if (Date.now() - recovered > RECOVER_EVERY_MS) {
        await recover(deps);
        recovered = Date.now();
      }
      if (Date.now() - cleaned > CLEAN_EVERY_MS) {
        await deleteExpired(prisma);
        // Reports and decisions, two years after the decision.
        await deleteOldModeration(prisma);
        // The assistant's questions and answers, after 30 days.
        await deleteOldQuestions(prisma);
        // Reports of outdated info, a year after they were sent.
        await deleteOldCorrections(prisma);
        // Suggested corrections, a year after they were sent (track A,
        // B12): an accepted one keeps only its credit.
        await forgetOldSuggestions(prisma);
        for (const softwareId of await dueSoftwareIds(
          prisma,
          new Date(),
          SOFTWARE_CHECKS_PER_HOUR,
        )) {
          await enqueue(prisma, "software.check", { softwareId });
        }
        // Checked entries still without a description (Claude, in the
        // batch's ledger and budget; a person reviews before publishing).
        const describing = new Set(
          (
            await prisma.processingJob.findMany({
              where: {
                kind: "software.describe",
                status: { in: ["QUEUED", "RUNNING"] },
              },
              select: { input: true },
            })
          ).map((j) => (j.input as { softwareId?: string }).softwareId),
        );
        for (const softwareId of await undescribedSoftwareIds(
          prisma,
          SOFTWARE_CHECKS_PER_HOUR,
        )) {
          if (!describing.has(softwareId)) {
            await enqueue(prisma, "software.describe", { softwareId });
          }
        }
        // Robots without today's GitHub counts, not already queued.
        const counting = new Set(
          (
            await prisma.processingJob.findMany({
              where: {
                kind: "robot.stats",
                status: { in: ["QUEUED", "RUNNING"] },
              },
              select: { input: true },
            })
          ).map((j) => (j.input as { robotId?: string }).robotId),
        );
        for (const robotId of await dueRepoStatsIds(
          prisma,
          new Date(),
          ROBOT_STATS_PER_HOUR,
        )) {
          if (!counting.has(robotId)) {
            await enqueue(prisma, "robot.stats", { robotId });
          }
        }
        const countingSoftware = new Set(
          (
            await prisma.processingJob.findMany({
              where: {
                kind: "software.stats",
                status: { in: ["QUEUED", "RUNNING"] },
              },
              select: { input: true },
            })
          ).map((j) => (j.input as { softwareId?: string }).softwareId),
        );
        for (const softwareId of await dueSoftwareStatsIds(
          prisma,
          new Date(),
          SOFTWARE_STATS_PER_HOUR,
        )) {
          if (!countingSoftware.has(softwareId)) {
            await enqueue(prisma, "software.stats", { softwareId });
          }
        }
        // Animated GIF photos without their video yet (capacity fix 4).
        // Not in test mode: the photos are on GitHub.
        const gifs = testMode()
          ? []
          : await photoVideoCandidates(prisma, PHOTO_VIDEO.perHour);
        for (const src of gifs) await enqueue(prisma, "photo.video", { src });
        cleaned = Date.now();
      }
      while (running.size < concurrency && !stopping) {
        const job = await claimNext(prisma);
        if (!job) break;
        running.add(job.id);
        void runJob(deps, job)
          .catch((e) => console.error(`Job ${job.id}:`, e))
          .finally(() => running.delete(job.id));
      }
    } catch (e) {
      // The database may be restarting: log and try again.
      console.error("Worker loop:", e);
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
