import { ORIGINALS_VIEWER_LIMIT, type ViewerModel } from "@/lib/model/viewer";
import type { Analysis } from "./analyse";
import type { Draft } from "./draft";

// The review step's preview (item 15, the forum, 2026-11-04): before
// publishing, the person sees the 3D view of the URDF chosen on the card,
// loaded from GitHub at the pinned commit as the robot page's "original
// files" view does. Only the URDF's own files (its plan, read at import)
// are loaded; nothing is stored or converted before publishing.

const STL = /\.stl$/i;

/** The viewer props for the chosen URDF, or null when it cannot be shown. */
export function importViewerModel(job: {
  analysis: Analysis;
  draft: Draft;
  repoUrl: string;
  commitSha: string | null;
}): ViewerModel | null {
  const path = job.draft.files?.urdf;
  if (!path || !job.commitSha) return null;
  const urdf = job.analysis.urdfs.find((u) => u.path === path && !u.error);
  const plan = urdf?.plan;
  if (!plan) return null;
  const meshes = plan.files.filter((f) => f.path !== plan.urdfPath);
  // The browser reads STL only; other meshes need the converted preview,
  // made when the robot is published.
  if (meshes.length === 0 || !meshes.every((f) => STL.test(f.path))) {
    return null;
  }
  return {
    kind: "URDF",
    scope: plan.missing.length === 0 ? "robot" : "incomplete",
    partFiles: meshes.length,
    partKind: "printed",
    mode:
      plan.originalBytes <= ORIGINALS_VIEWER_LIMIT ? "originals" : "too-large",
    previewUrl: null,
    previewBytes: null,
    files: plan.files,
    urdfPath: plan.urdfPath ?? path,
    originalBytes: plan.originalBytes,
    originalsPath: plan.originalsPath,
    missing: plan.missing,
    repo: { sourceRepo: job.repoUrl, sourceRef: job.commitSha },
    license: job.draft.license?.hardware ?? "",
    partBom: {},
    hasPartLinks: false,
    note: null,
  };
}
