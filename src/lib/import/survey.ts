import type { PrismaClient } from "@/generated/prisma/client";
import { enqueue } from "@/lib/jobs/queue";
import type { AnalyseJobInput } from "./jobs";
import { ensureRobothecaUser, ROBOTHECA_USER } from "./robotheca-user";
import { type Actor, sameRepoRobot } from "./service";
import { parseRepoInput, repoUrl } from "./url";

// Importing a survey's candidates (Phase 7, /admin/survey): each becomes an
// import suggested by Robotheca, read by the worker like any other, then
// published from the admin review list.

const COMPETITION =
  /robomaster|combat[- ]?robot|battle ?bot|对抗|机甲大师|步兵|英雄机器人|哨兵|工程机器人/i;

/** Labels a candidate starts with; the admin can change them later. */
export function candidateLabels(candidate: {
  name: string;
  progress: string | null;
  summary: string | null;
  notes: string | null;
}): string[] {
  const labels: string[] = [];
  if (candidate.progress === "wip") labels.push("work_in_progress");
  const text = [candidate.name, candidate.summary, candidate.notes].join(" ");
  if (COMPETITION.test(text)) labels.push("competition");
  return labels;
}

export interface SurveyImportResult {
  queued: number;
  /** Already on Robotheca (same repository). */
  alreadyThere: number;
  invalid: number;
}

export async function importCandidates(
  db: PrismaClient,
  actor: Actor,
  ids: string[],
): Promise<SurveyImportResult | { error: "not_allowed" }> {
  if (!actor.admin) return { error: "not_allowed" };
  await ensureRobothecaUser(db);
  const result: SurveyImportResult = { queued: 0, alreadyThere: 0, invalid: 0 };
  const candidates = await db.candidate.findMany({
    where: {
      id: { in: ids.slice(0, 200) },
      status: { in: ["NEW", "SKIPPED"] },
    },
  });
  for (const candidate of candidates) {
    const ref = parseRepoInput(candidate.url);
    if (!ref) {
      result.invalid++;
      continue;
    }
    const url = repoUrl(ref);
    if (await sameRepoRobot(db, url)) {
      await db.candidate.update({
        where: { id: candidate.id },
        data: { status: "IMPORTED" },
      });
      result.alreadyThere++;
      continue;
    }
    await db.$transaction(async (tx) => {
      const job = await tx.importJob.create({
        data: {
          userId: ROBOTHECA_USER.id,
          repoUrl: url,
          repoOwner: ref.owner,
          repoName: ref.repo,
          ref: ref.ref,
          status: "PENDING",
          aiFields: [],
          labels: candidateLabels(candidate),
        },
      });
      await enqueue(tx, "import.analyse", {
        importJobId: job.id,
      } satisfies AnalyseJobInput);
      await tx.candidate.update({
        where: { id: candidate.id },
        data: { status: "QUEUED", importJobId: job.id },
      });
    });
    result.queued++;
  }
  return result;
}

export async function skipCandidates(
  db: PrismaClient,
  actor: Actor,
  ids: string[],
): Promise<{ skipped: number } | { error: "not_allowed" }> {
  if (!actor.admin) return { error: "not_allowed" };
  const { count } = await db.candidate.updateMany({
    where: { id: { in: ids.slice(0, 200) }, status: "NEW" },
    data: { status: "SKIPPED" },
  });
  return { skipped: count };
}
