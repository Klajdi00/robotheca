import type { WorkerDeps } from "@/lib/import/jobs";
import { repoSourceFrom } from "@/lib/import/analyse";
import { parseGitHubRepo } from "@/lib/robots/from-yaml";
import { sourceHandler } from "@/worker/handlers";
import { SandboxError } from "@/worker/sandbox";
import type { ModelFile } from "./plan";
import { CONVERTER_VERSION } from "./preview";
import type { UrdfPreviewInput, UrdfPreviewOutput } from "./urdf-convert";

// The worker's "robot.urdf-preview" job (the 3D viewer's step 2,
// docs/VIEWER_PLAN.md): a URDF robot's stored preview converted again at
// the same pinned commit, so it carries each joint's axis and limits. Only
// robots that already have a preview, made by an older converter: a robot
// whose preview was refused (licence, opt-out) or failed stays as it is. A
// conversion that fails keeps the old preview (no joints), never removes
// it. Queued once for every such robot by `npm run models:rebuild`.

export interface UrdfPreviewJobInput {
  robotId: string;
}

export type UrdfPreviewOutcome =
  "converted" | "not_urdf" | "no_preview" | "up_to_date" | "refused" | "failed";

export async function runUrdfPreviewJob(
  deps: Pick<WorkerDeps, "db" | "reader" | "run">,
  input: UrdfPreviewJobInput,
): Promise<UrdfPreviewOutcome> {
  const robot = await deps.db.robot.findUnique({
    where: { id: input.robotId },
    select: {
      sourceRepo: true,
      sourceRef: true,
      hardwareLicense: true,
      commercialUse: true,
      previewOptOut: true,
      model: {
        select: {
          kind: true,
          urdfPath: true,
          files: true,
          previewBytes: true,
          converterVersion: true,
        },
      },
    },
  });
  const model = robot?.model;
  const github = robot && parseGitHubRepo(robot.sourceRepo);
  if (!robot || !model || !github || model.kind !== "URDF" || !model.urdfPath)
    return "not_urdf";
  if (model.previewBytes === null) return "no_preview";
  if (model.converterVersion === CONVERTER_VERSION) return "up_to_date";
  // The licence or the creator's choice may have changed since: never
  // convert again what may no longer be shown.
  if (robot.commercialUse !== "YES" || robot.previewOptOut) return "refused";

  const job: UrdfPreviewInput = {
    repo: github,
    sha: robot.sourceRef,
    urdfPath: model.urdfPath,
    files: model.files as unknown as ModelFile[],
    source: {
      repository: robot.sourceRepo,
      commit: robot.sourceRef,
      license: robot.hardwareLicense,
    },
  };
  let preview: UrdfPreviewOutput;
  try {
    preview = await deps.run(
      "model.urdf",
      job,
      sourceHandler(repoSourceFrom(deps.reader)),
    );
  } catch (e) {
    if (!(e instanceof SandboxError)) throw e;
    console.error(
      `URDF preview of ${robot.sourceRepo}: ${e.message}${e.detail ? ` (${e.detail})` : ""}`,
    );
    return "failed";
  }
  await deps.db.robotModel.update({
    where: { robotId: input.robotId },
    data: {
      previewGlb: Buffer.from(preview.glb),
      previewBytes: preview.glb.byteLength,
      previewTriangles: preview.triangles,
      converterVersion: CONVERTER_VERSION,
      convertedAt: new Date(),
    },
  });
  return "converted";
}
