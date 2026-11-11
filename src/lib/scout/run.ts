import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import { loadSurvey, type SurveyEntry } from "@/lib/import/survey";
import { GitHubError } from "@/lib/github/types";
import type { Evidence } from "./evidence";
import { READ_FIRST } from "./hardware";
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
  const [robots, candidates, imports, moved, related] = await Promise.all([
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
    // A robot whose repository was renamed or moved (the third trial,
    // 2026-11-11: SO-ARM102 came back as new): the weekly look recorded
    // where it answers now.
    db.robotUpdate.findMany({
      where: { outcome: "moved", movedTo: where },
      select: { movedTo: true },
    }),
    // A robot's other repositories (Robot.relatedRepos, set by an admin;
    // the owner, 2026-11-11: OpenArm's main repository enactic/openarm
    // beside the hardware one its page is read from).
    db.robot.findMany({
      where: { relatedRepos: { not: Prisma.DbNull } },
      select: { relatedRepos: true },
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
  for (const m of moved)
    if (m.movedTo) known.set(key(m.movedTo), "on_robotheca");
  const asked = new Set(urls.map(key));
  for (const r of related)
    for (const url of relatedUrls(r.relatedRepos))
      if (asked.has(key(url))) known.set(key(url), "on_robotheca");
  return known;
}

/** The addresses in a stored Robot.relatedRepos ([{ url, note }]). */
export function relatedUrls(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const url = (entry as { url?: unknown } | null)?.url;
    return typeof url === "string" ? [url] : [];
  });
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
    find.note ?? "",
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
  /**
   * New ones left out after their files were read: no hardware (a URDF or
   * MuJoCo scene alone, code only), or a repository that could not be read.
   * Absent when the files were not read.
   */
  leftOut?: { noHardware: number; notBuilds: number; unread: number };
  /** Of the added, those with no licence file ("ask the creator"). */
  askCreator?: number;
  /** Searches that failed. */
  failed: string[];
}

export async function runScout(
  db: PrismaClient,
  report: SearchReport,
  now: Date,
  cap = SCOUT_DAILY_CAP,
  /** Reads a new find's repository (the daily job: readEvidence). */
  evidence?: (fullName: string) => Promise<Evidence>,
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
  const failed = [...report.failed];
  let pool = fresh;
  let leftOut: ScoutReport["leftOut"];
  if (evidence && room > 0) {
    const read = await withEvidence(fresh, evidence);
    pool = read.kept;
    leftOut = read.leftOut;
    if (read.stopped) failed.push(read.stopped);
  }
  const chosen = pool.slice(0, room);
  const entries: SurveyEntry[] = chosen.map((f) => ({
    name: nameOf(f),
    url: f.url,
    platform: "github",
    stars: f.stars,
    summary: f.description ?? undefined,
    license: f.licence,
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
    overCap: pool.length - chosen.length,
    ...(leftOut && {
      leftOut,
      askCreator: chosen.filter((f) => f.group === "ask_creator").length,
    }),
    failed,
  };
}

/** At most this many new finds have their files read a day (3 calls each). */
export const SCOUT_EVIDENCE_READS = 60;

/**
 * The lead's trial of 2026-11-08: keep the finds a builder can use, best
 * first. Each new find's repository is read (in search order, at most
 * SCOUT_EVIDENCE_READS); a robotheca.yaml always counts, otherwise it needs
 * parts to print, CAD, a board or a parts list: a URDF or MuJoCo scene
 * alone is left out. Ranked: robotheca.yaml first, then the number of build
 * kinds, then stars, then the name.
 */
export async function withEvidence(
  finds: Find[],
  evidence: (fullName: string) => Promise<Evidence>,
): Promise<{
  kept: Find[];
  leftOut: { noHardware: number; notBuilds: number; unread: number };
  stopped: string | null;
}> {
  const leftOut = { noHardware: 0, notBuilds: 0, unread: 0 };
  const kept: Array<{ find: Find; kinds: number; yaml: boolean }> = [];
  let stopped: string | null = null;
  for (const f of finds.slice(0, SCOUT_EVIDENCE_READS)) {
    let ev: Evidence;
    try {
      ev = await evidence(f.fullName);
    } catch (e) {
      if (e instanceof GitHubError && e.code === "rate_limited") {
        stopped = "files: GitHub's limit reached";
        break;
      }
      leftOut.unread++;
      continue;
    }
    const yaml = f.files.some((x) => x.kind === "robotheca_yaml");
    // A simulator, a model for one or a collection of models is no build
    // (a robotheca.yaml is the creator saying it is a robot).
    // …unless it has a parts list or CAD: then a person reads it first.
    if (!yaml && ev.notABuild && !ev.readFirst) {
      leftOut.notBuilds++;
      continue;
    }
    if (ev.fork || ev.archived || (!yaml && ev.kinds.length === 0)) {
      leftOut.noHardware++;
      continue;
    }
    const files = [...f.files];
    for (const x of ev.files)
      if (!files.some((y) => y.path === x.path)) files.push(x);
    kept.push({
      find: {
        ...f,
        stars: ev.stars ?? f.stars,
        description: f.description ?? ev.description,
        files,
        licence: ev.licence,
        group: ev.group,
        ...(!yaml && ev.readFirst && { note: READ_FIRST }),
      },
      kinds: ev.kinds.length,
      yaml,
    });
  }
  kept.sort(
    (a, b) =>
      // Possibly buildable first; "No licence found: ask the creator" below.
      Number(a.find.group === "ask_creator") -
        Number(b.find.group === "ask_creator") ||
      Number(b.yaml) - Number(a.yaml) ||
      b.kinds - a.kinds ||
      (b.find.stars ?? -1) - (a.find.stars ?? -1) ||
      a.find.fullName.localeCompare(b.find.fullName),
  );
  return { kept: kept.map((k) => k.find), leftOut, stopped };
}
