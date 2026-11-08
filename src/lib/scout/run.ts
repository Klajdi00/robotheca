import type { PrismaClient } from "@/generated/prisma/client";
import { loadSurvey, type SurveyEntry } from "@/lib/import/survey";
import type { Find, SearchReport } from "./github";

// The scout's daily run (BUILD_PLAN 2c, docs/SCOUT_PLAN.md): what the
// sources found, matched by repository against what Robotheca already
// knows, goes to the survey queue (/admin/survey) as the day's survey
// "scout-YYYY-MM-DD", at most SCOUT_DAILY_CAP a day. It never publishes and
// never starts an import: a person decides each candidate there.

export const SCOUT_DAILY_CAP = 20;
export const SCOUT_SURVEY_PREFIX = "scout-";

export type Known = "on_robotheca" | "in_queue" | "turned_down" | "imported";

/** Why Robotheca already knows a repository, by its lower-case URL. */
export async function knownRepos(
  db: PrismaClient,
  urls: string[],
): Promise<Map<string, Known>> {
  const known = new Map<string, Known>();
  if (urls.length === 0) return known;
  const key = (u: string) => u.replace(/\/+$/, "").toLowerCase();
  const variants = [...new Set(urls.flatMap((u) => [u, `${u}/`]))];
  const where = { in: variants, mode: "insensitive" as const };
  const [robots, candidates, imports] = await Promise.all([
    db.robot.findMany({
      where: { sourceRepo: where },
      select: { sourceRepo: true },
    }),
    db.candidate.findMany({
      where: { url: where },
      select: { url: true, status: true },
    }),
    db.importJob.findMany({
      where: { repoUrl: where },
      select: { repoUrl: true, status: true },
    }),
  ]);
  // The weakest reason first, so a stronger one wins.
  for (const i of imports)
    known.set(
      key(i.repoUrl),
      i.status === "REJECTED" ? "turned_down" : "imported",
    );
  for (const c of candidates)
    known.set(key(c.url), c.status === "SKIPPED" ? "turned_down" : "in_queue");
  for (const r of robots) known.set(key(r.sourceRepo), "on_robotheca");
  return known;
}

/** The candidate's notes: where and when the scout found it. */
export function scoutNotes(find: Find, day: string): string {
  const files = find.files
    .slice(0, 5)
    .map((f) => f.path)
    .join(", ");
  return [
    `Found by the scout on ${day} (${find.via.join(", ")}).`,
    files ? `Files: ${files}${find.files.length > 5 ? ", …" : ""}.` : "",
    find.papers?.length ? `Paper: ${find.papers.join(", ")}.` : "",
  ]
    .filter(Boolean)
    .join(" ")
    .slice(0, 2000);
}

/** A readable name from the repository's ("so-arm100" → "so-arm100"). */
const nameOf = (find: Find) => find.fullName.split("/")[1] ?? find.fullName;

export interface ScoutReport {
  day: string;
  survey: string;
  /** Repositories the searches found (forks and archives left out). */
  found: number;
  /** Already known, by reason. */
  known: Record<Known, number>;
  /** Put in the queue now. */
  added: string[];
  /** New ones left for another day by the daily cap. */
  overCap: number;
  /** Searches that failed. */
  failed: string[];
}

export async function runScout(
  db: PrismaClient,
  report: SearchReport,
  now: Date,
  cap = SCOUT_DAILY_CAP,
): Promise<ScoutReport> {
  const day = now.toISOString().slice(0, 10);
  const survey = `${SCOUT_SURVEY_PREFIX}${day}`;
  const known = await knownRepos(
    db,
    report.finds.map((f) => f.url),
  );
  const counts: Record<Known, number> = {
    on_robotheca: 0,
    in_queue: 0,
    turned_down: 0,
    imported: 0,
  };
  const fresh: Find[] = [];
  for (const f of report.finds) {
    const why = known.get(f.url.toLowerCase());
    if (why) counts[why]++;
    else fresh.push(f);
  }
  // The cap is per day: a second run the same day adds only what is left.
  const already = await db.candidate.count({ where: { survey } });
  const room = Math.max(0, cap - already);
  const chosen = fresh.slice(0, room);
  const entries: SurveyEntry[] = chosen.map((f) => ({
    name: nameOf(f),
    url: f.url,
    platform: "github",
    stars: f.stars,
    summary: f.description ?? undefined,
    notes: scoutNotes(f, day),
  }));
  if (entries.length > 0)
    await loadSurvey(db, survey, entries, { takeOver: false });
  return {
    day,
    survey,
    found: report.finds.length,
    known: counts,
    added: chosen.map((f) => f.url),
    overCap: fresh.length - chosen.length,
    failed: report.failed,
  };
}
