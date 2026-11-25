import type { Prisma } from "@/generated/prisma/client";
import { enqueue } from "@/lib/jobs/queue";
import { parseRobotYaml } from "@/lib/robot-yaml";
import { publicRobots } from "@/lib/robots/visibility";
import type { Analysis } from "./analyse";
import { type Draft, filesDraft } from "./draft";
import type { AnalyseJobInput } from "./jobs";
import { ROBOTHECA_USER } from "./robotheca-user";
import type { ImportDeps, JobNotes } from "./service";
import { parseRepoInput } from "./url";
import { folderOf, setImportFolder } from "@/lib/robots/folder-store";

// A robot Robotheca published (from a batch, nobody's own) read again at a
// newer commit (the owner, 2026-11-06: Asimov 1 at its 4 November commit).
// The creators' "Edit it" (startEdit) does this for their own robots; this
// is the same import, as Robotheca: the card starts from the robot's page,
// the worker reads the repository at the commit given (or its newest), and
// the batch's own checks decide whether Robotheca publishes the update or a
// person does (scripts/robot-reread.ts). Publishing keeps the slug, the
// labels, a commercial-use override and the hand-set part links
// (lib/ingest/save.ts).

export type RereadError =
  "not_found" | "has_owner" | "not_github" | "invalid_link";

/**
 * The card for the update: its words (name, summary, category, level,
 * specs, tools) from the robot's page, its files and licenses from the new
 * reading (filesDraft, as for a new import), since a repository can move
 * them (Asimov 1's URDF moved between 6 October and 4 November). The
 * photo chosen before stays while its file is still in the repository.
 */
export function rereadCard(current: Draft, analysis: Analysis): Draft {
  const fresh = filesDraft(analysis);
  const photos = (current.files?.images ?? []).filter((p) =>
    analysis.found.images.includes(p),
  );
  const license =
    fresh.license?.hardware && fresh.license?.software
      ? fresh.license
      : current.license;
  return {
    ...current,
    files: {
      ...fresh.files,
      ...(photos.length > 0 && { images: photos }),
    },
    ...(license && { license }),
  };
}

export async function startReread(
  deps: Pick<ImportDeps, "db">,
  slug: string,
  /** A full commit id; the newest commit of the default branch when absent. */
  ref?: string,
): Promise<{ ok: true; jobId: string } | { ok: false; error: RereadError }> {
  const robot = await deps.db.robot.findFirst({
    where: publicRobots({ slug }),
  });
  if (!robot) return { ok: false, error: "not_found" };
  // A creator's robot is theirs to update (Edit it), never Robotheca's.
  if (robot.ownerId !== null) return { ok: false, error: "has_owner" };
  if (robot.sourcePlatform !== "GITHUB")
    return { ok: false, error: "not_github" };
  const repo = parseRepoInput(robot.sourceRepo);
  if (!repo) return { ok: false, error: "invalid_link" };
  const parsed = parseRobotYaml(robot.robotYaml);
  const current: Draft = parsed.ok
    ? (({ format_version: _v, source: _s, ...rest }) => rest)(parsed.robot)
    : {};
  const notes: JobNotes = { from: "robot", dropped: [], llmNote: null };
  const job = await deps.db.$transaction(async (tx) => {
    const job = await tx.importJob.create({
      data: {
        userId: ROBOTHECA_USER.id,
        repoUrl: robot.sourceRepo,
        repoOwner: repo.owner,
        repoName: repo.repo,
        ref: ref ?? null,
        // Robotheca's own suggestion, as for its batches: an admin's (or the
        // batch's checks') approval publishes it (approveSuggestion).
        kind: "SUGGESTION",
        status: "PENDING",
        prefill: current as unknown as Prisma.InputJsonValue,
        aiFields: [],
        errors: notes as unknown as Prisma.InputJsonValue,
        robotId: robot.id,
      },
    });
    // A robot that lives in a folder is read in its folder again.
    await setImportFolder(tx, job.id, await folderOf(tx, robot.id));
    await enqueue(tx, "import.analyse", {
      importJobId: job.id,
    } satisfies AnalyseJobInput);
    return job;
  });
  return { ok: true, jobId: job.id };
}
