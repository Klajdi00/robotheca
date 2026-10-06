import type { WorkerDeps } from "@/lib/import/jobs";
import { repoSourceFrom } from "@/lib/import/analyse";
import { CONVERTER_VERSION, isStepPlan, type ModelFile } from "@/lib/model";
import { parseGitHubRepo } from "@/lib/robots/from-yaml";
import type { StepInput } from "@/worker/child";
import { sourceHandler } from "@/worker/handlers";
import type { Limits } from "@/worker/sandbox";
import { SandboxError } from "@/worker/sandbox";
import { previewRefusal } from "./model";

// The worker's "robot.preview" job (Phase 7): a robot whose only 3D files
// are STEP gets its preview after publishing, converted in a sandboxed child
// with larger limits. A conversion that fails leaves the robot without a 3D
// view, with a note; it never holds the robot back.

/** STEP conversion: OpenCascade needs more time and memory than STL. */
export const STEP_LIMITS: Partial<Limits> = {
  timeoutMs: 600_000,
  heapMb: 1024,
  rssMb: 2048,
};

export interface StepPreviewJobInput {
  robotId: string;
}

export type StepPreviewOutcome =
  "converted" | "no_step" | "refused" | "up_to_date" | "failed";

const FAILED: Record<SandboxError["code"], string> = {
  timeout: "Converting the STEP files took too long.",
  memory: "Converting the STEP files needed too much memory.",
  crashed: "Converting the STEP files stopped unexpectedly.",
  failed: "The STEP files could not be converted.",
};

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
        select: { files: true, previewBytes: true, converterVersion: true },
      },
    },
  });
  const files = (robot?.model?.files ?? []) as unknown as ModelFile[];
  const github = robot && parseGitHubRepo(robot.sourceRepo);
  if (!robot?.model || !github || !isStepPlan({ files })) return "no_step";
  if (
    robot.model.previewBytes !== null &&
    robot.model.converterVersion === CONVERTER_VERSION
  ) {
    return "up_to_date";
  }
  const note = (previewNote: string) =>
    db.robotModel.update({
      where: { robotId: input.robotId },
      data: { previewNote },
    });

  const refusal = previewRefusal(robot.commercialUse, robot.previewOptOut);
  if (refusal) {
    await note(refusal);
    return "refused";
  }

  const stepInput: StepInput = {
    repo: github,
    sha: robot.sourceRef,
    files,
    source: {
      repository: robot.sourceRepo,
      commit: robot.sourceRef,
      license: robot.hardwareLicense,
    },
  };
  let preview: { glb: Uint8Array; triangles: number };
  try {
    preview = await deps.run(
      "model.step",
      stepInput,
      sourceHandler(repoSourceFrom(deps.reader)),
      STEP_LIMITS,
    );
  } catch (e) {
    if (!(e instanceof SandboxError)) throw e;
    console.error(`STEP preview of ${robot.sourceRepo}: ${e.message}`);
    await note(FAILED[e.code]);
    return "failed";
  }
  await db.robotModel.update({
    where: { robotId: input.robotId },
    data: {
      previewGlb: Buffer.from(preview.glb),
      previewBytes: preview.glb.byteLength,
      previewTriangles: preview.triangles,
      converterVersion: CONVERTER_VERSION,
      convertedAt: new Date(),
      previewNote: null,
    },
  });
  return "converted";
}
