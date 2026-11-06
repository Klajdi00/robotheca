import type { PrismaClient } from "@/generated/prisma/client";
import { BOT_USER_AGENT } from "@/lib/bot";
import { hubModelRepo, hubModelUrl, rateLimitLeft, readHubAnswer } from "./hub";

// The worker's "software.hub" job (layouts step 3, docs/LAYOUTS_PLAN.md):
// once an hour, at most HUB_PER_RUN published AI models whose figures are
// a day old, one request each to Hugging Face's API, a few seconds apart,
// as RobothecaBot. It stops at the first 429, at any error from Hugging
// Face, and when the RateLimit header says little is left in the window;
// what it did not read waits for the next hour. Switched on with
// HUB_FIGURES=on (deploy/env.example); never in test mode.

/** Read again after this long: once a day, at about the same hour. */
const REREAD_MS = 20 * 60 * 60 * 1000;
export const HUB_PER_RUN = 60;
export const HUB_SPACING_MS = 3000;
/** Requests left in Hugging Face's 5-minute window below which it stops. */
const KEEP_LEFT = 50;
const TIMEOUT_MS = 15_000;

/** Published AI models with weights on huggingface.co, oldest read first. */
export async function dueHubEntries(
  db: PrismaClient,
  now: Date,
  limit: number,
) {
  return db.software.findMany({
    where: {
      status: "PUBLISHED",
      kind: "AI_MODEL",
      weightsSource: { startsWith: "https://huggingface.co/" },
      OR: [
        { hubReadAt: null },
        { hubReadAt: { lt: new Date(now.getTime() - REREAD_MS) } },
      ],
    },
    orderBy: [{ hubReadAt: { sort: "asc", nulls: "first" } }, { slug: "asc" }],
    select: { id: true, slug: true, weightsSource: true },
    take: limit,
  });
}

export interface HubRun {
  read: number;
  /** Not a model page, or Hugging Face had no figures for it. */
  missing: number;
  stopped: null | "rate_limited" | "limit_low" | "error";
  detail?: string;
}

export interface HubRunOptions {
  fetch?: typeof fetch;
  now?: () => Date;
  limit?: number;
  spacingMs?: number;
  sleep?: (ms: number) => Promise<void>;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function readHubFigures(
  db: PrismaClient,
  {
    fetch: get = fetch,
    now = () => new Date(),
    limit = HUB_PER_RUN,
    spacingMs = HUB_SPACING_MS,
    sleep = wait,
  }: HubRunOptions = {},
): Promise<HubRun> {
  const run: HubRun = { read: 0, missing: 0, stopped: null };
  const due = await dueHubEntries(db, now(), limit);
  let asked = false;
  for (const entry of due) {
    const repo = hubModelRepo(entry.weightsSource);
    // Not a model's page (a dataset, a Space): nothing to ask, for a day.
    const missing = (why: string) =>
      db.software.update({
        where: { id: entry.id },
        data: { hubFigures: { repo, missing: why }, hubReadAt: now() },
      });
    if (!repo) {
      await missing("not_a_model");
      run.missing++;
      continue;
    }
    if (asked) await sleep(spacingMs);
    asked = true;
    let res: Response;
    try {
      res = await get(hubModelUrl(repo), {
        headers: { "User-Agent": BOT_USER_AGENT, Accept: "application/json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (e) {
      return {
        ...run,
        stopped: "error",
        detail: `${entry.slug}: ${(e as Error).message}`,
      };
    }
    if (res.status === 429) {
      return { ...run, stopped: "rate_limited", detail: entry.slug };
    }
    // Gone, renamed or private: no figures shown for it.
    if (res.status === 404 || res.status === 401) {
      await missing(`HTTP ${res.status}`);
      run.missing++;
    } else if (!res.ok) {
      return {
        ...run,
        stopped: "error",
        detail: `${entry.slug}: HTTP ${res.status}`,
      };
    } else {
      let figures = null;
      try {
        figures = readHubAnswer(repo, await res.json());
      } catch {
        // Not JSON: counted as no figures below.
      }
      if (figures) {
        await db.software.update({
          where: { id: entry.id },
          data: { hubFigures: { ...figures }, hubReadAt: now() },
        });
        run.read++;
      } else {
        await missing("no_figures");
        run.missing++;
      }
    }
    const left = rateLimitLeft(res.headers.get("RateLimit"));
    if (left && left.remaining < KEEP_LEFT) {
      return { ...run, stopped: "limit_low", detail: `${left.remaining} left` };
    }
  }
  return run;
}
