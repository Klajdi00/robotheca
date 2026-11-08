import type { GitHubRepo } from "@/lib/robots/from-yaml";
import { MAX_FILE_BYTES, type ModelFile } from "./plan";
import { buildPreviewGlb, type PreviewSource } from "./preview";
import { parseStl } from "./stl";
import { MAX_URDF_BYTES, parseUrdf } from "./urdf";

// A URDF robot's 3D preview converted again from its stored plan (the 3D
// viewer's step 2, docs/VIEWER_PLAN.md): the URDF and its meshes read again
// at the same pinned commit, so the preview carries each joint's axis and
// limits (converter 2). Runs in the worker's sandboxed child ("model.urdf",
// src/worker/child.ts): repository files are untrusted data.

export interface UrdfPreviewInput {
  repo: GitHubRepo;
  sha: string;
  urdfPath: string;
  /** The stored plan's files: the URDF, then each mesh with its ref. */
  files: ModelFile[];
  source: PreviewSource;
}

export interface UrdfPreviewOutput {
  glb: Uint8Array;
  triangles: number;
}

/** What the child reads files with (the parent's limits apply). */
export interface FileSource {
  file(
    repo: GitHubRepo,
    sha: string,
    path: string,
    maxBytes: number,
  ): Promise<Uint8Array>;
}

export async function convertUrdfPreview(
  source: FileSource,
  input: UrdfPreviewInput,
): Promise<UrdfPreviewOutput> {
  const urdf = parseUrdf(
    new TextDecoder().decode(
      await source.file(input.repo, input.sha, input.urdfPath, MAX_URDF_BYTES),
    ),
  );
  const meshes = new Map<
    string,
    { path: string; positions: Float32Array<ArrayBuffer> }
  >();
  for (const file of input.files) {
    if (file.path === input.urdfPath || !file.ref) continue;
    if (file.size > MAX_FILE_BYTES)
      throw new Error(`${file.path} is too large`);
    meshes.set(file.ref, {
      path: file.path,
      positions: parseStl(
        await source.file(input.repo, input.sha, file.path, MAX_FILE_BYTES),
      ),
    });
  }
  return buildPreviewGlb({ kind: "urdf", urdf, meshes }, input.source);
}
