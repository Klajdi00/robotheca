import type { Prisma } from "@/generated/prisma/client";
import type { CommercialUse } from "@/lib/licenses";
import {
  buildPreviewGlb,
  CONVERTER_VERSION,
  MAX_CONVERT_BYTES,
  MAX_FILE_BYTES,
  type ModelPlan,
  parseStl,
  parseUrdf,
  planPartsModel,
  planUrdfModel,
  previewAllowed,
  type Urdf,
} from "@/lib/model";
import { MAX_URDF_BYTES } from "@/lib/model/urdf";
import type { RobotYaml } from "@/lib/robot-yaml";
import type { GitHubRepo } from "@/lib/robots/from-yaml";
import type { RepoSource } from "./check";
import { OPT_OUT_NOTE } from "./opt-out";

// 3D model of a seed robot: the plan (original files and sizes) is made while
// checking; the preview is converted only when the license allows it and the
// creator has not opted out (docs/ARCHITECTURE.md §4).

export type PlannedModel = { plan: ModelPlan; urdf?: Urdf } | { error: string };

export interface ModelRecord {
  plan: ModelPlan;
  preview: { glb: Uint8Array; triangles: number } | null;
  previewNote: string | null;
}

/** Read the URDF (or list the printable parts) at the pinned commit. */
export async function planModel(
  robot: RobotYaml,
  github: GitHubRepo,
  sha: string,
  tree: Map<string, number>,
  source: RepoSource,
): Promise<PlannedModel | undefined> {
  const urdfPath = robot.files?.urdf;
  if (urdfPath && tree.has(urdfPath)) {
    if ((tree.get(urdfPath) ?? 0) > MAX_URDF_BYTES)
      return { error: "URDF file too large" };
    try {
      const text = new TextDecoder().decode(
        await source.file(github, sha, urdfPath, MAX_URDF_BYTES),
      );
      const urdf = parseUrdf(text);
      const plan = planUrdfModel(urdfPath, urdf, tree);
      if (plan.files.length > 1) return { plan, urdf };
      // Not one mesh found: the printable parts, if any, say more.
      const parts =
        robot.files?.parts_3d && planPartsModel(robot.files.parts_3d, tree);
      return parts
        ? { plan: parts }
        : { error: "none of the URDF's meshes are in the repository" };
    } catch (e) {
      return { error: `URDF could not be read: ${(e as Error).message}` };
    }
  }
  if (robot.files?.parts_3d) {
    const plan = planPartsModel(robot.files.parts_3d, tree);
    return plan ? { plan } : undefined;
  }
  return undefined;
}

/** Why a robot gets no stored preview, or null when it may have one. */
export function previewRefusal(
  commercialUse: CommercialUse,
  previewOptOut: boolean,
): string | null {
  if (previewOptOut) return OPT_OUT_NOTE;
  if (!previewAllowed({ commercialUse, previewOptOut })) {
    return "Commercial use is not confirmed for this robot, so no preview is stored.";
  }
  return null;
}

/** Convert the original meshes into the stored glTF preview, when allowed. */
export async function buildModel(options: {
  model: Extract<PlannedModel, { plan: ModelPlan }>;
  robot: RobotYaml;
  github: GitHubRepo;
  sha: string;
  source: RepoSource;
  commercialUse: CommercialUse;
  previewOptOut: boolean;
}): Promise<ModelRecord> {
  const { model, robot, github, sha, source } = options;
  const { plan } = model;
  const refusal = previewRefusal(options.commercialUse, options.previewOptOut);
  if (refusal) return { plan, preview: null, previewNote: refusal };
  if (plan.originalBytes > MAX_CONVERT_BYTES) {
    return {
      plan,
      preview: null,
      previewNote: "The original files are too large to convert.",
    };
  }

  try {
    const meshes = new Map<
      string,
      { path: string; positions: Float32Array<ArrayBuffer> }
    >();
    const parts: Array<{ path: string; positions: Float32Array<ArrayBuffer> }> =
      [];
    for (const file of plan.files) {
      if (file.path === plan.urdfPath) continue;
      if (file.size > MAX_FILE_BYTES)
        throw new Error(`${file.path} is too large`);
      const positions = parseStl(
        await source.file(github, sha, file.path, MAX_FILE_BYTES),
      );
      if (plan.kind === "URDF" && file.ref)
        meshes.set(file.ref, { path: file.path, positions });
      else parts.push({ path: file.path, positions });
    }
    const input =
      plan.kind === "URDF" && model.urdf
        ? { kind: "urdf" as const, urdf: model.urdf, meshes }
        : { kind: "parts" as const, parts };
    const preview = await buildPreviewGlb(input, {
      repository: robot.source.repository,
      commit: sha,
      license: robot.license.hardware,
    });
    return { plan, preview, previewNote: null };
  } catch (e) {
    return {
      plan,
      preview: null,
      previewNote: `Conversion failed: ${(e as Error).message}`,
    };
  }
}

/** RobotModel row for a robot: create or replace. */
export function modelData(record: ModelRecord) {
  const { plan, preview } = record;
  return {
    kind: plan.kind,
    urdfPath: plan.urdfPath ?? null,
    files: plan.files as unknown as Prisma.InputJsonValue,
    originalBytes: plan.originalBytes,
    originalsPath: plan.originalsPath,
    missing: plan.missing,
    previewGlb: preview ? Buffer.from(preview.glb) : null,
    previewBytes: preview?.glb.byteLength ?? null,
    previewTriangles: preview?.triangles ?? null,
    converterVersion: preview ? CONVERTER_VERSION : null,
    convertedAt: preview ? new Date() : null,
    previewNote: record.previewNote,
  };
}
