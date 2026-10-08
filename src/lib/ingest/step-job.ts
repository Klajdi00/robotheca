import type { WorkerDeps } from "@/lib/import/jobs";
import { repoSourceFrom } from "@/lib/import/analyse";
import type { Prisma } from "@/generated/prisma/client";
import type { GitHubReader } from "@/lib/github";
import {
  CONVERTER_VERSION,
  isStepPlan,
  type LeftOutStep,
  MAX_STEP_FILE_BYTES,
  type ModelFile,
  planStepModel,
  stepFilesLeftOut,
  stepPointerPaths,
} from "@/lib/model";
import { type GitHubRepo, parseGitHubRepo } from "@/lib/robots/from-yaml";
import type { SkippedStep, StepInput, StepOutput } from "@/worker/child";
import { sourceHandler } from "@/worker/handlers";
import type { Limits } from "@/worker/sandbox";
import { SandboxError } from "@/worker/sandbox";
import { previewRefusal } from "./model";

// The worker's "robot.preview" job (Phase 7): a robot whose only 3D files
// are STEP gets its preview after publishing, converted in a sandboxed child
// with larger limits. A conversion that fails leaves the robot without a 3D
// view, with a note saying why; it never holds the robot back.

/** STEP conversion: OpenCascade needs more time and memory than STL. */
export const STEP_LIMITS: Partial<Limits> = {
  timeoutMs: 600_000,
  heapMb: 1024,
  rssMb: 2048,
};

/** Git LFS pointers read per robot, at most; files beyond are left out. */
const MAX_POINTER_READS = 300;
const POINTER_READS_AT_ONCE = 8;

export interface StepPreviewJobInput {
  robotId: string;
}

export type StepPreviewOutcome =
  "converted" | "no_step" | "refused" | "up_to_date" | "failed";

export const STEP_TOO_LARGE_NOTE = "The STEP files are too large to convert.";

const FAILED: Record<SandboxError["code"], string> = {
  timeout: "Converting the STEP files took too long.",
  memory: "Converting the STEP files needed too much memory.",
  crashed: "Converting the STEP files stopped unexpectedly.",
  failed: "The STEP files could not be converted.",
};

/** The robot page's note for a failed conversion: its own reason when known. */
export function failureNote(e: SandboxError): string {
  if (e.code !== "failed") return FAILED[e.code];
  switch (e.detail) {
    case "too_large":
      return STEP_TOO_LARGE_NOTE;
    case "no_shapes":
      return "The STEP files contain no shapes Robotheca can read. Some CAD programs save an assembly as references to other files.";
    case "too_detailed":
      return "The STEP model is too detailed for a 3D preview.";
    case "not_found":
    case "unavailable":
      return "The STEP files could not be downloaded from GitHub.";
    default:
      return FAILED.failed;
  }
}

/**
 * The note for STEP files left out of a preview (at least one): by the plan
 * (too large, beyond the limits) or by the conversion (too large to
 * download, no shapes).
 */
export function skippedNote(
  skipped: Array<Pick<SkippedStep | LeftOutStep, "reason">>,
  total: number,
): string {
  const count = (reason: string) =>
    skipped.filter((s) => s.reason === reason).length;
  const large = count("too_large");
  const over = count("over_limits");
  const empty = count("no_shapes");
  const reasons = [
    large > 0 && `${large} too large`,
    over > 0 && `${over} beyond what one preview can hold`,
    empty > 0 &&
      `${empty} with no shapes Robotheca can read (some CAD programs save an assembly as references to other files)`,
  ].filter(Boolean);
  const verb = skipped.length === 1 ? "is" : "are";
  return `${skipped.length} of the ${total} STEP files ${verb} not in the 3D view: ${reasons.join(", ")}.`;
}

/**
 * The repository's STEP files under the CAD folder, at the pinned commit,
 * with their real sizes: files kept in Git LFS are listed with their
 * pointer's size, so each pointer is read (never the file). Files whose size
 * could not be read are left out.
 */
async function sizedTree(
  reader: GitHubReader,
  github: GitHubRepo,
  sha: string,
  folder: string,
): Promise<Map<string, number>> {
  const tree = new Map(await reader.tree(github.owner, github.repo, sha));
  const pointers = stepPointerPaths(folder, tree);
  for (const path of pointers.slice(MAX_POINTER_READS)) tree.delete(path);
  const toRead = pointers.slice(0, MAX_POINTER_READS);
  for (let i = 0; i < toRead.length; i += POINTER_READS_AT_ONCE) {
    await Promise.all(
      toRead.slice(i, i + POINTER_READS_AT_ONCE).map(async (path) => {
        const pointer = await reader.lfsPointer(
          github.owner,
          github.repo,
          sha,
          path,
        );
        if (pointer) tree.set(path, pointer.size);
      }),
    );
  }
  return tree;
}

const planData = (files: ModelFile[]) => ({
  files: files as unknown as Prisma.InputJsonValue,
  originalBytes: files.reduce((sum, f) => sum + f.size, 0),
});

export async function runStepPreviewJob(
  deps: Pick<WorkerDeps, "db" | "reader" | "run">,
  input: StepPreviewJobInput,
): Promise<StepPreviewOutcome> {
  const { db } = deps;
  const robot = await db.robot.findUnique({
    where: { id: input.robotId },
    select: {
      sourceRepo: true,
      sourceRef: true,
      hardwareLicense: true,
      commercialUse: true,
      previewOptOut: true,
      model: {
        select: {
          files: true,
          originalsPath: true,
          previewBytes: true,
          converterVersion: true,
        },
      },
    },
  });
  const stored = (robot?.model?.files ?? []) as unknown as ModelFile[];
  const github = robot && parseGitHubRepo(robot.sourceRepo);
  if (!robot?.model || !github || !isStepPlan({ files: stored })) {
    return "no_step";
  }
  if (
    robot.model.previewBytes !== null &&
    robot.model.converterVersion === CONVERTER_VERSION
  ) {
    return "up_to_date";
  }
  const update = (data: Prisma.RobotModelUpdateInput) =>
    db.robotModel.update({ where: { robotId: input.robotId }, data });

  const refusal = previewRefusal(robot.commercialUse, robot.previewOptOut);
  if (refusal) {
    await update({ previewNote: refusal });
    return "refused";
  }

  // Plan again with the files' real sizes: the plan made at publishing saw
  // Git LFS pointers' sizes (about 130 bytes) for files kept in LFS.
  const tree = await sizedTree(
    deps.reader,
    github,
    robot.sourceRef,
    robot.model.originalsPath,
  );
  const plan = planStepModel(robot.model.originalsPath, tree);
  // No part fits, or the whole robot's assembly is too large: no piece of
  // the robot is shown in its place.
  if (!plan || plan.files.every((f) => f.size > MAX_STEP_FILE_BYTES)) {
    await update({
      ...planData(
        plan?.files ??
          stored.map((f) => ({ ...f, size: tree.get(f.path) ?? f.size })),
      ),
      previewNote: STEP_TOO_LARGE_NOTE,
    });
    return "failed";
  }
  const leftOut = stepFilesLeftOut(robot.model.originalsPath, tree, plan);

  const stepInput: StepInput = {
    repo: github,
    sha: robot.sourceRef,
    files: plan.files,
    source: {
      repository: robot.sourceRepo,
      commit: robot.sourceRef,
      license: robot.hardwareLicense,
    },
  };
  let preview: StepOutput;
  try {
    preview = await deps.run(
      "model.step",
      stepInput,
      sourceHandler(repoSourceFrom(deps.reader)),
      STEP_LIMITS,
    );
  } catch (e) {
    if (!(e instanceof SandboxError)) throw e;
    console.error(
      `STEP preview of ${robot.sourceRepo}: ${e.message}${e.detail ? ` (${e.detail})` : ""}`,
    );
    await update({ ...planData(plan.files), previewNote: failureNote(e) });
    return "failed";
  }
  const skipped = [...leftOut, ...(preview.skipped ?? [])];
  await update({
    ...planData(plan.files),
    previewGlb: Buffer.from(preview.glb),
    previewBytes: preview.glb.byteLength,
    previewTriangles: preview.triangles,
    converterVersion: CONVERTER_VERSION,
    convertedAt: new Date(),
    previewNote:
      skipped.length > 0
        ? skippedNote(skipped, plan.files.length + leftOut.length)
        : null,
  });
  return "converted";
}
