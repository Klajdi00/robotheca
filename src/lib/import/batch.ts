import type {
  CommercialUse,
  ImportStatus,
  Prisma,
  PrismaClient,
} from "@/generated/prisma/client";
import {
  classifyRobotLicenses,
  formatSpdx,
  type LicenseTerm,
  parseSpdx,
} from "@/lib/licenses";
import { batchBudgetUsd, batchSpentUsd } from "@/lib/llm/spend";
import { CATEGORIES } from "@/lib/robot-yaml";
import { withFolders } from "@/lib/robots/folder-store";
import { hasBuildPhoto, photoOf, photoWithheld } from "@/lib/robots/photos";
import { labelFacts, scoreLabel } from "@/lib/score/buildability";
import { siteUrl } from "@/lib/site";
import type { Analysis } from "./analyse";
import { applyCard, cardInputOf } from "./card";
import { type Draft, suggestionBlockers } from "./draft";
import type { ImportFailure } from "./jobs";
import {
  checkRobotOrModule,
  MODULE_LABEL,
  moduleInputOf,
} from "./module-check";
import { readmeConflicts } from "./readme-claims";
import { ROBOTHECA_USER } from "./robotheca-user";
import type { Actor, ImportDeps, JobNotes } from "./service";
import {
  entryAddress,
  importCandidates,
  readCandidatesAgain,
  loadSurvey,
  publishStarted,
  type SurveyEntry,
} from "./survey";
import { parseRepoInput } from "./url";

// `npm run batch:import` (docs/IMPORT_PLAN.md §3 item 1, built 2026-10-15):
// a batch of candidates (docs/batches/<id>.json) loaded and imported as
// Robotheca, then decided one by one. A robot that passes every check is
// published through the same functions as the admin's Publish button on
// /admin/survey, acting as Robotheca (the terms of use, "Publishing"); any
// other stays in the admin's "Waiting for you" list with its reasons in
// plain words. The report (docs/batches/<id>-report.md) gives the counts,
// the reasons, the cost and a seeded random sample for the owner.

/** Robotheca, acting as the administrator of its own imports. */
export const ROBOTHECA_ACTOR: Actor = {
  id: ROBOTHECA_USER.id,
  githubId: null,
  admin: true,
};

/** Where one candidate of the batch stands. */
export type Outcome =
  /** Passes every check: published (or, in a dry run, would be). */
  | "publish"
  | "review"
  | "failed"
  /** Already on Robotheca or in another survey. */
  | "known"
  /** Still being read or published when the command stopped waiting. */
  | "waiting"
  | "published"
  /** Skipped or rejected by an admin. */
  | "skipped";

export interface JobDecision {
  outcome: Outcome;
  /** Labels the review agent adds when it publishes (agentDecision). */
  addLabels?: string[];
  /** Why it was not published, in plain words. */
  reasons: string[];
  /** A board or module: the import gets the label `module`. */
  module: boolean;
  /** The worker's error code (failed, known). */
  error?: string;
  commercialUse?: CommercialUse;
}

/** What a decision reads from an ImportJob row. */
export interface DecisionJob {
  status: ImportStatus;
  localOnly: boolean;
  labels: string[];
  detectedFiles: unknown;
  prefill: unknown;
  errors: unknown;
  /** The batch file's reason to hold it for a person (SurveyEntry.review). */
  batchReview?: string | null;
}

/** ImportJob.errors of Robotheca's imports, with the batch's reasons. */
export type BatchNotes = JobNotes & {
  /** Why the last batch run left it for a person (shown in its report). */
  batchReview?: string[];
};

const CARD_FIELDS: Array<[keyof Draft, string]> = [
  ["name", "name"],
  ["summary", "summary"],
  ["category", "category"],
  ["difficulty", "level"],
];

const KEPT_BACK =
  "kept back by the worker (not sent for review): open its card";
/** Why publishing as Robotheca was refused (publishAsRobotheca). */
const REFUSAL = /^(card not accepted|publishing refused):/;

/** Programs and installers (docs/SECURITY.md §1.1), not scripts or firmware. */
const PROGRAM =
  /\.(exe|msi|msix|appx|dll|scr|com|dmg|pkg|deb|rpm|apk|appimage|jar)$/i;

const canonical = (expression: string) => {
  const node = parseSpdx(expression);
  return node ? formatSpdx(node) : expression.trim();
};

function licenseReasons(analysis: Analysis, draft: Draft): string[] {
  const { licenses } = analysis;
  const reasons: string[] = [];
  for (const p of licenses.problems) {
    if (p.code === "no_license_file") reasons.push("no license file");
    else if (p.code === "no_root_license")
      reasons.push(
        "license files only in sub-folders: none covers the whole robot",
      );
    else if (p.code === "unrecognised")
      reasons.push(`license text not recognised: ${p.path}`);
    else if (p.code === "several")
      reasons.push(`several licenses for the ${p.role}: ${p.ids.join(", ")}`);
  }
  for (const role of ["hardware", "software"] as const) {
    const files = licenses[role]?.expression;
    const card = draft.license?.[role];
    if (!files) {
      if (licenses.problems.length === 0)
        reasons.push(`no ${role} license read from the files`);
      continue;
    }
    if (card && canonical(card) !== canonical(files)) {
      reasons.push(
        `the card says ${card} for the ${role}, the license files say ${files}`,
      );
    }
  }
  if (draft.customLicenses && Object.keys(draft.customLicenses).length > 0) {
    reasons.push("a license read by hand (a custom license text)");
  }
  for (const b of suggestionBlockers(analysis)) {
    if (b.code === "robot_yaml_license_differs") {
      reasons.push(
        `robot.yaml says ${b.yaml} for the ${b.role}, the license files say ${b.files}`,
      );
    }
  }
  return reasons;
}

function commercialReason(term: LicenseTerm): string {
  switch (term.reason) {
    case "no_derivatives":
      return `${term.id} allows no derivatives: commercial use unclear`;
    case "custom_license":
    case "unknown_license":
      return `${term.id} is not a license Robotheca knows: commercial use unclear`;
    case "unknown_exception":
      return `${term.id} with an unknown exception (${term.exception}): commercial use unclear`;
    default:
      return `${term.id} is not known to allow commercial use`;
  }
}

/** Commercial use of the licenses in the files: YES, or NO for CC-BY-NC (allowed, labelled). */
function commercialUseOf(analysis: Analysis): {
  commercialUse?: CommercialUse;
  reasons: string[];
} {
  const hardware = analysis.licenses.hardware?.expression;
  const software = analysis.licenses.software?.expression;
  if (!hardware || !software) return { reasons: [] };
  const c = classifyRobotLicenses({ hardware, software });
  if (c.commercialUse !== "UNKNOWN")
    return { commercialUse: c.commercialUse, reasons: [] };
  const terms = [...c.hardware.terms, ...c.software.terms].filter(
    (t) => t.commercialUse === "UNKNOWN",
  );
  return {
    commercialUse: "UNKNOWN",
    reasons:
      terms.length > 0
        ? terms.map(commercialReason)
        : [`commercial use unclear: ${hardware} / ${software}`],
  };
}

/**
 * The batch's decision for one import (the /import-batch skill §3): every
 * check must pass for Robotheca to publish it; anything doubtful goes to a
 * person with the reason. Read from the stored analysis and card only.
 */
export const WIP_REASON =
  "a work in progress (the survey or robot.yaml says so)";
export const ARCHIVED_REASON = "archived on GitHub";

/** The reasons the review agent may settle, and the label each gets. */
const AGENT_LABELS: Record<string, string> = {
  [WIP_REASON]: "work_in_progress",
  [ARCHIVED_REASON]: "end_of_life",
};

/**
 * Robotheca's review agent (the owner's go of 2026-10-16): a robot that
 * passes every check but is a work in progress or archived is published
 * with the label "In development" or "End of life". Any other reason (a
 * license, a module, the batch file's own review reason, a fork…) still
 * waits for a person. It never touches reports.
 */
export function agentDecision(
  job: DecisionJob,
  decision: JobDecision,
): JobDecision {
  if (
    decision.outcome !== "review" ||
    decision.module ||
    job.status !== "SUBMITTED" ||
    decision.reasons.length === 0 ||
    !decision.reasons.every((r) => r in AGENT_LABELS)
  ) {
    return decision;
  }
  return {
    ...decision,
    outcome: "publish",
    reasons: [],
    addLabels: decision.reasons.map((r) => AGENT_LABELS[r]),
  };
}

export function decideJob(job: DecisionJob): JobDecision {
  const none = { reasons: [], module: false };
  switch (job.status) {
    case "PENDING":
    case "PUBLISHING":
      return { outcome: "waiting", ...none };
    case "PUBLISHED":
      return { outcome: "published", ...none };
    case "REJECTED":
      return { outcome: "skipped", ...none };
    case "FAILED": {
      const failure = job.errors as ImportFailure | null;
      const error = failure?.error ?? "worker_failed";
      const known =
        error === "already_on_robotheca" || error === "already_suggested";
      return { outcome: known ? "known" : "failed", error, ...none };
    }
  }

  const analysis = job.detectedFiles as Analysis | null;
  const draft = (job.prefill ?? {}) as Draft;
  const notes = (job.errors ?? {}) as BatchNotes;
  if (!analysis) {
    return {
      outcome: "review",
      reasons: ["the repository was not read: read it again"],
      module: false,
    };
  }
  const reasons: string[] = [];

  const missing = CARD_FIELDS.filter(([k]) => !draft[k]).map(([, w]) => w);
  if (missing.length > 0) {
    reasons.push(`card incomplete: no ${missing.join(", no ")}`);
    // Say when the AI fill-in did not run (a key, a limit, an error): the
    // card is then empty for that reason, not because of the repository.
    if (notes.llmNote)
      reasons.push(`the AI fill-in did not run: ${notes.llmNote}`);
  } else {
    // The checks the admin's Publish runs on the card (publishStarted).
    const { errors } = applyCard({
      draft,
      input: cardInputOf(draft),
      kind: "SUGGESTION",
      analysis,
      aiFields: [],
      allowNoLicense: true,
    });
    for (const [field, message] of Object.entries(errors)) {
      reasons.push(`card not accepted: ${field}: ${message}`);
    }
  }

  reasons.push(...licenseReasons(analysis, draft));
  const { commercialUse, reasons: commercial } = commercialUseOf(analysis);
  reasons.push(...commercial);

  const robot = checkRobotOrModule(moduleInputOf(analysis));
  reasons.push(...robot.reasons);

  if (analysis.repo.fork) {
    reasons.push(
      "a fork of another repository: check it is the maker's own work",
    );
  }
  if (analysis.repo.archived) reasons.push(ARCHIVED_REASON);

  const claims = analysis.readmeClaims;
  if (!claims) {
    reasons.push(
      "the README's license lines were not read (read before 2026-10-15): read it again",
    );
  } else {
    // Root license files count too: a documentation license the README
    // names (MABEL's LICENSE-DOCS.txt, CC-BY-4.0, 2026-11-04) is no conflict.
    const files = [
      analysis.licenses.hardware?.expression,
      analysis.licenses.software?.expression,
      ...(analysis.licenses.folders ?? []).map((f) => f.id),
      ...(analysis.licenses.files ?? [])
        .filter((f) => !f.path.includes("/"))
        .map((f) => f.id),
    ].filter((l): l is string => !!l);
    const conflicts =
      files.length > 0 ? readmeConflicts(claims.licenses, files) : [];
    if (
      claims.licenses.length > 0 &&
      !analysis.licenses.hardware &&
      !analysis.licenses.software
    ) {
      reasons.push(
        `license stated only in the README (${claims.licenses.join(", ")})`,
      );
    }
    if (conflicts.length > 0) {
      const own = [
        ...new Set(
          [
            analysis.licenses.hardware?.expression,
            analysis.licenses.software?.expression,
          ].filter(Boolean),
        ),
      ];
      reasons.push(
        `README says ${conflicts.join(", ")}, the license ${own.length > 1 ? "files say" : "file says"} ${own.join(" and ")}`,
      );
    }
  }

  if (job.localOnly) {
    reasons.push("local only (read with IMPORT_ANY_OWNER)");
  }
  const programs = analysis.executables?.byKind.program ?? 0;
  if (programs > 0) {
    const examples = (analysis.executables?.paths ?? [])
      .filter((p) => PROGRAM.test(p))
      .slice(0, 3);
    reasons.push(
      `programs to install or run in the repository (${programs}): ${examples.join(", ")}`,
    );
  }
  if (
    job.labels.includes("work_in_progress") ||
    draft.status === "idea" ||
    draft.status === "in_progress"
  ) {
    reasons.push(WIP_REASON);
  }
  if (job.batchReview) {
    reasons.push(`held for review by the batch file: ${job.batchReview}`);
  }
  if (analysis.robotYaml && !analysis.robotYaml.ok) {
    reasons.push(
      `robot.yaml has errors: ${analysis.robotYaml.errors[0] ?? "unreadable"}`,
    );
  }
  if (notes.problems?.length) {
    reasons.push(
      `the last attempt to publish did not work: ${notes.problems.join("; ")}`,
    );
  }
  if (job.status === "ANALYSED" && reasons.length === 0) {
    reasons.push(KEPT_BACK);
  }

  const unique = [...new Set(reasons)];
  return {
    outcome:
      unique.length === 0 && job.status === "SUBMITTED" ? "publish" : "review",
    reasons: unique,
    module: robot.verdict === "module",
    ...(commercialUse && { commercialUse }),
  };
}

// The owner's sample: a random 10% of the published robots, at least 5,
// drawn with a seeded generator so the same seed gives the same draw.

/** Mulberry32: a small generator that gives the same numbers for a seed. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 10% of the published robots, at least 5 (all of them when fewer). */
export const sampleSize = (n: number) =>
  Math.min(n, Math.max(5, Math.ceil(n * 0.1)));

export function drawSample<T>(
  items: T[],
  seed: number,
  key: (item: T) => string,
): T[] {
  // Sorted first, so the draw does not depend on the database's order.
  const pool = [...items].sort((a, b) =>
    key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0,
  );
  const random = seededRandom(seed);
  const k = sampleSize(pool.length);
  for (let i = 0; i < k; i++) {
    const j = i + Math.floor(random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, k);
}

// Running a batch.

export interface WaitResult {
  done: boolean;
  /** Why the command stopped waiting. */
  message?: string;
}

export interface BatchRun {
  id: string;
  entries: SurveyEntry[];
  /** Publish what passes every check; otherwise a dry run. */
  publish: boolean;
  seed: number;
  /**
   * Read again the imports of this batch that ended incomplete (ANALYSED)
   * or failed, as /admin/survey's "Read again" does: after a fix, such as
   * a working AI key.
   */
  readAgain?: boolean;
  /**
   * Robotheca's review agent decides what only waits for being unfinished
   * or archived (agentDecision).
   */
  agent?: boolean;
  /** Waits until the worker has finished these imports (or gives up). */
  wait: (
    stage: "reading" | "publishing",
    jobIds: string[],
  ) => Promise<WaitResult>;
  now?: () => Date;
}

export interface ReportRow {
  repo: string;
  name: string;
  reasons: string[];
  module?: boolean;
  error?: string;
  commercialUse?: CommercialUse;
  /** Dry run: the card's type and level, for the owner to check. */
  category?: string;
  level?: string;
}

export interface PublishedRow {
  slug: string;
  name: string;
  repo: string;
  url: string;
  hardware: string;
  software: string;
  commercialUse: CommercialUse;
  score: number | null;
  scoreLabel: string | null;
  photo: "shown" | "withheld" | "none";
  /** Published by Robotheca's checks (not by an admin). */
  automatic: boolean;
}

export interface BatchReport {
  id: string;
  publish: boolean;
  seed: number;
  startedAt: Date;
  finishedAt: Date;
  candidates: number;
  otherPlatforms: number;
  queued: number;
  published: PublishedRow[];
  /** Dry run: what would be published. */
  wouldPublish: ReportRow[];
  review: ReportRow[];
  failed: ReportRow[];
  known: ReportRow[];
  waiting: ReportRow[];
  skipped: ReportRow[];
  sample: Array<{ name: string; url: string; repo: string }>;
  cost: {
    usd: number;
    calls: number;
    byKind: Record<string, number>;
    spentSoFar: number;
    budget: number;
  };
  notes: string[];
}

const short = (url: string) => url.replace(/^https:\/\/github\.com\//, "");

/**
 * The batch file's type and tidied name (`card_name`) win over the AI's
 * (batch 1's dry run: the model called hexapods "humanoid" and small
 * self-driving cars "rover", the file's types were right in about 15 of 18
 * differences; and it kept names like "pib-stls"). Only the batch reads
 * them; an admin on /admin/survey still checks the card's own fields.
 */
export function withBatchCard<J extends { prefill: unknown }>(
  job: J,
  file: { category?: string | null; name?: string | null },
): J {
  const prefill = job.prefill;
  if (!prefill || typeof prefill !== "object" || Array.isArray(prefill)) {
    return job;
  }
  const category =
    file.category && (CATEGORIES as readonly string[]).includes(file.category)
      ? file.category
      : null;
  const name = file.name?.replace(/\s+/g, " ").trim().slice(0, 80) || null;
  if (!category && !name) return job;
  return {
    ...job,
    prefill: {
      ...prefill,
      ...(category && { category }),
      ...(name && { name }),
    },
  };
}

/** The batch file's tidied names and review reasons, by repository address. */
interface BatchFileFields {
  names: Map<string, string>;
  reviews: Map<string, string>;
}

const byUrl = (entries: SurveyEntry[], field: "card_name" | "review") =>
  new Map(
    entries.flatMap((e) => {
      const value = e[field]?.trim();
      // The entry's own address: its repository, and its folder when its
      // repository holds several robots (as its candidate's).
      const address = entryAddress(e);
      return value && address ? [[address.toLowerCase(), value]] : [];
    }),
  );

const batchFileFields = (entries: SurveyEntry[]): BatchFileFields => ({
  names: byUrl(entries, "card_name"),
  reviews: byUrl(entries, "review"),
});

async function batchCandidates(
  db: PrismaClient,
  id: string,
  { names, reviews }: BatchFileFields = {
    names: new Map(),
    reviews: new Map(),
  },
) {
  const candidates = await db.candidate.findMany({
    where: { survey: id },
    orderBy: { name: "asc" },
  });
  const jobs = await db.importJob.findMany({
    where: {
      id: {
        in: candidates.flatMap((c) => (c.importJobId ? [c.importJobId] : [])),
      },
    },
  });
  const byId = new Map(jobs.map((j) => [j.id, j]));
  return candidates.map((c) => {
    const job = c.importJobId ? byId.get(c.importJobId) : undefined;
    return {
      candidate: c,
      job: job
        ? {
            ...withBatchCard(job, {
              category: c.category,
              name: names.get(c.url.toLowerCase()),
            }),
            batchReview: reviews.get(c.url.toLowerCase()) ?? null,
          }
        : null,
    };
  });
}

/** The review reasons on the import, for the admin, and the label `module`. */
async function markForReview(
  db: PrismaClient,
  job: { id: string; labels: string[]; errors: unknown },
  decision: Pick<JobDecision, "reasons" | "module">,
) {
  const notes = (job.errors ?? {}) as BatchNotes;
  await db.importJob.update({
    where: { id: job.id },
    data: {
      errors: {
        ...notes,
        batchReview: decision.reasons,
      } as unknown as Prisma.InputJsonValue,
      ...(decision.module &&
        !job.labels.includes(MODULE_LABEL) && {
          labels: [...job.labels, MODULE_LABEL],
        }),
    },
  });
}

/** Publishes one import as Robotheca, the way the admin's Publish does. */
export async function publishAsRobotheca(
  deps: ImportDeps,
  job: { id: string; prefill: unknown; errors: unknown },
): Promise<string[]> {
  const draft = (job.prefill ?? {}) as Draft;
  const { batchReview, ...notes } = (job.errors ?? {}) as BatchNotes;
  if (batchReview) {
    // Reasons from an earlier run no longer apply.
    await deps.db.importJob.update({
      where: { id: job.id },
      data: { errors: notes as unknown as Prisma.InputJsonValue },
    });
  }
  const result = await publishStarted(deps, ROBOTHECA_ACTOR, job.id, {
    name: draft.name ?? "",
    summary: draft.summary ?? "",
    category: draft.category ?? "",
    difficulty: draft.difficulty ?? "",
  });
  if (result.ok) return [];
  if ("errors" in result) {
    return Object.entries(result.errors).map(
      ([field, message]) => `card not accepted: ${field}: ${message}`,
    );
  }
  return [`publishing refused: ${result.error}`];
}

export async function runBatch(
  deps: ImportDeps,
  run: BatchRun,
): Promise<BatchReport> {
  const { db } = deps;
  const now = run.now ?? (() => new Date());
  const startedAt = now();
  const fileFields = batchFileFields(run.entries);
  const notes: string[] = [];
  const decide = (job: DecisionJob) =>
    run.agent ? agentDecision(job, decideJob(job)) : decideJob(job);

  // 1. The candidates; a project another survey holds stays there.
  const loaded = await loadSurvey(db, run.id, run.entries, {
    takeOver: false,
  });

  // 2. The new ones, queued as Robotheca (200 at a time, as on the page).
  const fresh = await db.candidate.findMany({
    where: { survey: run.id, status: "NEW" },
    select: { id: true },
  });
  let queued = 0;
  for (let i = 0; i < fresh.length; i += 200) {
    const result = await importCandidates(
      db,
      ROBOTHECA_ACTOR,
      fresh.slice(i, i + 200).map((c) => c.id),
    );
    if ("queued" in result) queued += result.queued;
  }

  // 2b. With --read-again, the ones read before that ended incomplete or
  // failed are read again.
  let readAgain = 0;
  if (run.readAgain) {
    const stale = (await batchCandidates(db, run.id, fileFields)).flatMap(
      ({ candidate, job }) =>
        job && (job.status === "ANALYSED" || job.status === "FAILED")
          ? [candidate.id]
          : [],
    );
    for (let i = 0; i < stale.length; i += 200) {
      const result = await readCandidatesAgain(
        db,
        ROBOTHECA_ACTOR,
        stale.slice(i, i + 200),
      );
      if ("queued" in result) readAgain += result.queued;
    }
    if (readAgain > 0) notes.push(`${readAgain} import(s) read again.`);
  }

  // 3. The worker reads them.
  const reading = (await batchCandidates(db, run.id, fileFields)).flatMap(
    ({ job }) => (job?.status === "PENDING" ? [job.id] : []),
  );
  if (reading.length > 0) {
    const waited = await run.wait("reading", reading);
    if (!waited.done && waited.message) notes.push(waited.message);
  }

  // 4. Each import decided; with --publish, published or marked for review.
  const refused = new Map<string, string[]>();
  if (run.publish) {
    const publishing: string[] = [];
    for (const found of await batchCandidates(db, run.id, fileFields)) {
      let job = found.job;
      if (!job) continue;
      const decision = decide(job);
      if (decision.outcome === "publish") {
        if (decision.addLabels?.length) {
          const labels = [...new Set([...job.labels, ...decision.addLabels])];
          await db.importJob.update({
            where: { id: job.id },
            data: { labels },
          });
          job = { ...job, labels };
        }
        const problems = await publishAsRobotheca(deps, job);
        if (problems.length === 0) {
          publishing.push(job.id);
          continue;
        }
        refused.set(job.id, problems);
        const after = await db.importJob.findUniqueOrThrow({
          where: { id: job.id },
        });
        await markForReview(db, after, { reasons: problems, module: false });
      } else if (decision.outcome === "review") {
        await markForReview(db, job, decision);
      }
    }
    if (publishing.length > 0) {
      const waited = await run.wait("publishing", publishing);
      if (!waited.done && waited.message) notes.push(waited.message);
    }
  }

  // 5. Where everything stands now, for the report.
  const report: BatchReport = {
    id: run.id,
    publish: run.publish,
    seed: run.seed,
    startedAt,
    finishedAt: startedAt,
    candidates: loaded.github,
    otherPlatforms: loaded.otherPlatforms,
    queued,
    published: [],
    wouldPublish: [],
    review: [],
    failed: [],
    known: loaded.elsewhere.map((e) => ({
      repo: short(e.url),
      name: e.name,
      reasons: [`already a candidate of the survey “${e.survey}”`],
    })),
    waiting: [],
    skipped: [],
    sample: [],
    cost: { usd: 0, calls: 0, byKind: {}, spentSoFar: 0, budget: 0 },
    notes,
  };
  const publishedJobs: Array<{ robotId: string; automatic: boolean }> = [];
  for (const { candidate, job } of await batchCandidates(
    db,
    run.id,
    fileFields,
  )) {
    const row = { repo: short(candidate.url), name: candidate.name };
    if (!job) {
      if (candidate.status === "IMPORTED") {
        report.known.push({ ...row, reasons: ["already on Robotheca"] });
      } else if (candidate.status === "SKIPPED") {
        report.skipped.push({ ...row, reasons: ["skipped by an admin"] });
      } else {
        report.failed.push({
          ...row,
          reasons: [],
          error: parseRepoInput(candidate.url) ? "not_queued" : "invalid_link",
        });
      }
      continue;
    }
    const decision = decide(job);
    switch (decision.outcome) {
      case "published":
        if (job.robotId)
          publishedJobs.push({
            robotId: job.robotId,
            automatic: job.reviewedById === ROBOTHECA_USER.id,
          });
        break;
      case "publish": {
        const draft = (job.prefill ?? {}) as Draft;
        report.wouldPublish.push({
          ...row,
          reasons: [],
          commercialUse: decision.commercialUse,
          category: draft.category,
          level: draft.difficulty,
        });
        break;
      }
      case "review": {
        // A refused publish (this run or an earlier one) says why itself.
        const stored =
          ((job.errors ?? {}) as unknown as BatchNotes).batchReview ?? [];
        const extra = [
          ...(refused.get(job.id) ?? []),
          ...stored.filter((r) => REFUSAL.test(r)),
        ];
        const reasons = [...new Set([...extra, ...decision.reasons])];
        report.review.push({
          ...row,
          reasons:
            extra.length > 0 ? reasons.filter((r) => r !== KEPT_BACK) : reasons,
          module: decision.module || job.labels.includes(MODULE_LABEL),
        });
        break;
      }
      case "failed":
        report.failed.push({ ...row, reasons: [], error: decision.error });
        break;
      case "known":
        report.known.push({
          ...row,
          reasons: [
            decision.error === "already_suggested"
              ? "already waiting in the review list"
              : "already on Robotheca",
          ],
        });
        break;
      case "waiting":
        report.waiting.push({
          ...row,
          reasons: [
            job.status === "PENDING"
              ? "still being read"
              : "still being published",
          ],
        });
        break;
      case "skipped":
        report.skipped.push({ ...row, reasons: ["skipped by an admin"] });
        break;
    }
  }

  const robots = await withFolders(
    db,
    await db.robot.findMany({
      where: { id: { in: publishedJobs.map((p) => p.robotId) } },
    }),
  );
  for (const robot of robots) {
    const automatic =
      publishedJobs.find((p) => p.robotId === robot.id)?.automatic ?? false;
    report.published.push({
      slug: robot.slug,
      name: robot.name,
      repo: short(robot.sourceRepo),
      url: `${siteUrl}/robots/${robot.slug}`,
      hardware: robot.hardwareLicense,
      software: robot.softwareLicense,
      commercialUse: robot.commercialUse,
      score: robot.buildabilityScore,
      scoreLabel:
        robot.buildabilityScore === null
          ? null
          : scoreLabel(robot.buildabilityScore, {
              ...labelFacts(robot),
              noBuildPhoto: !hasBuildPhoto(robot),
            }),
      photo: photoOf(robot)
        ? "shown"
        : photoWithheld(robot)
          ? "withheld"
          : "none",
      automatic,
    });
  }
  report.published.sort((a, b) => (a.slug < b.slug ? -1 : 1));

  report.sample = run.publish
    ? drawSample(report.published, run.seed, (p) => p.slug).map((p) => ({
        name: p.name,
        url: p.url,
        repo: p.repo,
      }))
    : drawSample(report.wouldPublish, run.seed, (p) => p.repo).map((p) => ({
        name: p.name,
        url: `https://github.com/${p.repo}`,
        repo: p.repo,
      }));

  // 6. What the run cost: the batch's ledger rows written meanwhile.
  report.finishedAt = now();
  // The batch's providers bill in dollars (src/lib/llm/prices.ts).
  const spend = await db.llmSpend.findMany({
    where: {
      scope: "batch",
      currency: "USD",
      createdAt: { gte: startedAt, lte: report.finishedAt },
    },
    select: { kind: true, amount: true },
  });
  for (const s of spend) {
    report.cost.usd += s.amount;
    report.cost.byKind[s.kind] = (report.cost.byKind[s.kind] ?? 0) + s.amount;
  }
  report.cost.calls = spend.length;
  report.cost.spentSoFar = await batchSpentUsd(db);
  report.cost.budget = batchBudgetUsd();
  return report;
}

/** Waits for the worker by looking at the imports every few seconds. */
export async function waitForImports(
  db: PrismaClient,
  jobIds: string[],
  stage: "reading" | "publishing",
  options: {
    timeoutMs: number;
    pollMs: number;
    /** Whether the worker still answers. */
    alive: () => Promise<boolean>;
    log: (line: string) => void;
    sleep?: (ms: number) => Promise<void>;
  },
): Promise<WaitResult> {
  const busy: ImportStatus = stage === "reading" ? "PENDING" : "PUBLISHING";
  const sleep =
    options.sleep ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  const deadline = Date.now() + options.timeoutMs;
  let last = -1;
  for (;;) {
    const left = await db.importJob.count({
      where: { id: { in: jobIds }, status: busy },
    });
    if (left !== last) {
      options.log(`${stage}: ${jobIds.length - left} of ${jobIds.length} done`);
      last = left;
    }
    if (left === 0) return { done: true };
    if (Date.now() >= deadline) {
      return {
        done: false,
        message: `Stopped waiting after ${Math.round(options.timeoutMs / 60_000)} minutes: ${left} import(s) still ${stage}. The worker carries on: run the same command again later to decide them.`,
      };
    }
    if (!(await options.alive())) {
      return {
        done: false,
        message: `The worker stopped answering while ${left} import(s) were still ${stage}: start it again, then run the same command again.`,
      };
    }
    await sleep(options.pollMs);
  }
}

// The report (docs/batches/<id>-report.md).

/** Text from a repository or a survey, safe in a Markdown table. */
export function md(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .replace(/[\\`*_[\]()<>|!#]/g, (c) => `\\${c}`)
    .trim();
}

const usd = (n: number) => `$${n.toFixed(4)}`;
const percent = (n: number, of: number) =>
  of === 0 ? "0%" : `${Math.round((n / of) * 100)}%`;
const day = (d: Date) => d.toISOString().slice(0, 10);
const time = (d: Date) =>
  `${d.toISOString().slice(0, 16).replace("T", " ")} UTC`;
const repoLink = (repo: string) => `[${md(repo)}](https://github.com/${repo})`;

const COMMERCIAL: Record<CommercialUse, string> = {
  YES: "yes",
  NO: "no (non-commercial)",
  UNKNOWN: "unclear",
};

const KIND_NAMES: Record<string, string> = {
  "import.prefill": "card fill-ins",
  "robot.facts": "robot facts",
  "robot.translation": "guide translations",
};

export interface GitHubUsage {
  /** API calls made with the token during the run, when measured. */
  calls: number | null;
  note: string;
}

export function renderReport(
  report: BatchReport,
  options: { file: string; github: GitHubUsage },
): string {
  // The stop rule (/import-batch): of the candidates read and decided.
  const doubtful = report.review.length + report.failed.length;
  const decided =
    report.published.length + report.wouldPublish.length + doubtful;
  const automatic = report.published.filter((p) => p.automatic).length;
  const lines: string[] = [
    `# Batch ${report.id}: report (${day(report.finishedAt)})`,
    "",
    `Written by \`npm run batch:import\` on ${time(report.finishedAt)} (started ${time(report.startedAt)}), from \`${options.file}\`.`,
    report.publish
      ? 'Mode: **publish**. Robots that passed every check were published by Robotheca (the terms of use, "Publishing"); the others wait for an admin on /admin/survey ("Waiting for you").'
      : 'Mode: **dry run**. Nothing was published: "Would be published" lists what `--publish` would publish.',
    "",
    "## Counts",
    "",
    "| | Number |",
    "|---|---|",
    `| Candidates (GitHub) | ${report.candidates} |`,
    ...(report.otherPlatforms > 0
      ? [`| Left out (not on GitHub) | ${report.otherPlatforms} |`]
      : []),
    report.publish
      ? `| Published | ${report.published.length} (${automatic} by Robotheca's checks, ${report.published.length - automatic} by an admin) |`
      : `| Would be published | ${report.wouldPublish.length} |`,
    ...(!report.publish && report.published.length > 0
      ? [`| Published before | ${report.published.length} |`]
      : []),
    `| Sent to review | ${report.review.length} |`,
    `| Failed | ${report.failed.length} |`,
    `| Already known | ${report.known.length} |`,
    ...(report.waiting.length > 0
      ? [`| Still being read or published | ${report.waiting.length} |`]
      : []),
    ...(report.skipped.length > 0
      ? [`| Skipped by an admin | ${report.skipped.length} |`]
      : []),
    "",
    `Sent to review or failed: ${doubtful} of ${decided} (${percent(doubtful, decided)}).` +
      (decided > 0 && doubtful / decided > 0.2
        ? " **More than 20%: the /import-batch skill says to stop and ask the owner before the next batch.**"
        : ""),
    "",
  ];

  if (report.published.length > 0) {
    lines.push(
      report.publish ? "## Published" : "## Published before this run",
      "",
      "| Robot | Repository | Licenses (hardware / software) | Commercial use | Score | Photo | By |",
      "|---|---|---|---|---|---|---|",
      ...report.published.map(
        (p) =>
          `| [${md(p.slug)}](${p.url}) | ${repoLink(p.repo)} | ${md(p.hardware)} / ${md(p.software)} | ${COMMERCIAL[p.commercialUse]} | ${p.score === null ? "not scored yet" : `${p.score}, ${p.scoreLabel}`} | ${p.photo} | ${p.automatic ? "Robotheca" : "an admin"} |`,
      ),
      "",
    );
  }
  if (!report.publish) {
    lines.push("## Would be published", "");
    lines.push(
      ...(report.wouldPublish.length > 0
        ? [
            "| Robot | Type | Level | Repository | Commercial use |",
            "|---|---|---|---|---|",
            ...report.wouldPublish.map(
              (r) =>
                `| ${md(r.name)} | ${md(r.category ?? "")} | ${md(r.level ?? "")} | ${repoLink(r.repo)} | ${r.commercialUse ? COMMERCIAL[r.commercialUse] : ""} |`,
            ),
          ]
        : ["None."]),
      "",
    );
  }

  lines.push(
    "## Sent to review",
    "",
    'Each waits for an admin on /admin/survey ("Waiting for you"); `module` marks the boards and modules ("Parts and modules").',
    "",
  );
  lines.push(
    ...(report.review.length > 0
      ? [
          "| Repository | Name | Why |",
          "|---|---|---|",
          ...report.review.map(
            (r) =>
              `| ${repoLink(r.repo)} | ${md(r.name)}${r.module ? " (`module`)" : ""} | ${r.reasons.map(md).join("; ")} |`,
          ),
        ]
      : ["None."]),
    "",
    "## Failed",
    "",
    ...(report.failed.length > 0
      ? [
          "| Repository | Name | Error |",
          "|---|---|---|",
          ...report.failed.map(
            (r) =>
              `| ${repoLink(r.repo)} | ${md(r.name)} | \`${r.error ?? "unknown"}\` |`,
          ),
        ]
      : ["None."]),
    "",
    "## Already known",
    "",
    ...(report.known.length > 0
      ? [
          "| Repository | Name | Why |",
          "|---|---|---|",
          ...report.known.map(
            (r) =>
              `| ${repoLink(r.repo)} | ${md(r.name)} | ${r.reasons.map(md).join("; ")} |`,
          ),
        ]
      : ["None."]),
    "",
  );
  for (const [title, rows] of [
    ["Still being read or published", report.waiting],
    ["Skipped by an admin", report.skipped],
  ] as const) {
    if (rows.length === 0) continue;
    lines.push(
      `## ${title}`,
      "",
      ...rows.map(
        (r) => `- ${repoLink(r.repo)}: ${r.reasons.map(md).join("; ")}`,
      ),
      "",
    );
  }

  const kinds = Object.entries(report.cost.byKind)
    .map(([kind, n]) => `${KIND_NAMES[kind] ?? kind} ${usd(n)}`)
    .join(", ");
  lines.push(
    "## Cost",
    "",
    `- AI during this run (LlmSpend, batch scope, rows written between the start and the end): **${usd(report.cost.usd)}** in ${report.cost.calls} call(s)${kinds ? ` (${kinds})` : ""}.`,
    `- All batch spend so far: ${usd(report.cost.spentSoFar)} of the $${report.cost.budget.toFixed(2)} budget (\`BATCH_BUDGET_USD\`).`,
    "- The worker goes on describing the published robots after this report: `npm run robots:describe -- --report` shows the rest.",
    `- GitHub: ${options.github.calls === null ? options.github.note : `${options.github.calls} API calls during the run (${options.github.note})`}.`,
    "",
    "## The owner's sample",
    "",
  );
  if (report.sample.length === 0) {
    lines.push(
      report.publish
        ? "No robot was published: nothing to sample."
        : "Nothing would be published: nothing to sample.",
    );
  } else {
    const pool = report.publish
      ? report.published.length
      : report.wouldPublish.length;
    lines.push(
      `Seed **${report.seed}**: ${report.sample.length} of ${pool} ${report.publish ? "published robots" : "robots that would be published"} (10%, at least 5), drawn at random. The same seed draws the same robots from the same list: \`npm run batch:import -- ${options.file}${report.publish ? " --publish" : ""} --seed ${report.seed}\`.`,
      "",
      ...report.sample.map(
        (s, i) => `${i + 1}. [${md(s.name)}](${s.url}) (${repoLink(s.repo)})`,
      ),
    );
  }
  lines.push("");
  if (report.notes.length > 0) {
    lines.push("## Notes", "", ...report.notes.map((n) => `- ${n}`), "");
  }
  return lines.join("\n");
}
