import type { ModelFile } from "./plan";

// What the robot page hands to the 3D viewer. Pure data, safe in the browser:
// every file the viewer may download is listed here, decided at seed/import
// time from the repository tree at the pinned commit.

/** Original files above this total are not loaded in the browser (option A). */
export const ORIGINALS_VIEWER_LIMIT = 80 * 1024 * 1024;

export type ViewerMode = "preview" | "originals" | "too-large";

export interface ViewerBomLine {
  line: number;
  name: string;
  quantity: number | null;
  unit: string | null;
  unitPrice: number | null;
  totalPrice: number | null;
  currency: string | null;
  supplier: string | null;
  supplierUrl: string | null;
}

export interface ViewerModel {
  kind: "URDF" | "PARTS";
  mode: ViewerMode;
  /** Same-origin URL of the stored preview (mode "preview"). */
  previewUrl: string | null;
  previewBytes: number | null;
  /** The URDF first (URDF robots), then the meshes, with their sizes. */
  files: ModelFile[];
  urdfPath: string | null;
  originalBytes: number;
  /** Folder shown by "View the original files from GitHub". */
  originalsPath: string;
  /** URDF mesh references that are not in the repository. */
  missing: string[];
  repo: { sourceRepo: string; sourceRef: string };
  license: string;
  /** part_links: link or mesh name → parts list line. */
  partBom: Record<string, ViewerBomLine>;
  /** Whether robot.yaml links any 3D part to the parts list. */
  hasPartLinks: boolean;
}

interface StoredModel {
  kind: "URDF" | "PARTS";
  urdfPath: string | null;
  files: unknown;
  originalBytes: number;
  originalsPath: string;
  missing: string[];
  previewBytes: number | null;
  converterVersion: string | null;
}

interface BomItemLike {
  position: number;
  name: string;
  quantity: number | null;
  unit: string | null;
  unitPrice: number | null;
  totalPrice: number | null;
  currency: string | null;
  supplier: string | null;
  supplierUrl: string | null;
}

/** The viewer props for a published robot, or null when it has no 3D files. */
export function viewerModel(robot: {
  slug: string;
  sourceRepo: string;
  sourceRef: string;
  hardwareLicense: string;
  previewOptOut: boolean;
  partLinks: unknown;
  bomItems: BomItemLike[];
  model: StoredModel | null;
}): ViewerModel | null {
  const { model } = robot;
  if (!model) return null;
  const files = (Array.isArray(model.files) ? model.files : []) as ModelFile[];
  const meshes = files.filter((f) => f.path !== model.urdfPath);
  if (meshes.length === 0) return null;

  const hasPreview =
    !robot.previewOptOut &&
    model.previewBytes !== null &&
    model.converterVersion !== null;
  const mode: ViewerMode = hasPreview
    ? "preview"
    : model.originalBytes <= ORIGINALS_VIEWER_LIMIT
      ? "originals"
      : "too-large";

  const links = (robot.partLinks ?? {}) as Record<string, number>;
  const partBom: Record<string, ViewerBomLine> = {};
  for (const [key, line] of Object.entries(links)) {
    const item = robot.bomItems.find((i) => i.position === line);
    if (!item) continue;
    partBom[key] = {
      line,
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
      currency: item.currency,
      supplier: item.supplier,
      supplierUrl: item.supplierUrl,
    };
  }

  return {
    kind: model.kind,
    mode,
    previewUrl: hasPreview
      ? `/robots/${robot.slug}/preview.glb?v=${robot.sourceRef}-${model.converterVersion}`
      : null,
    previewBytes: hasPreview ? model.previewBytes : null,
    files,
    urdfPath: model.urdfPath,
    originalBytes: model.originalBytes,
    originalsPath: model.originalsPath,
    missing: model.missing,
    repo: { sourceRepo: robot.sourceRepo, sourceRef: robot.sourceRef },
    license: robot.hardwareLicense,
    partBom,
    hasPartLinks: Object.keys(links).length > 0,
  };
}

/** "820 KB", "16.1 MB" (SI units, as the seed reports them). */
export function formatBytes(bytes: number): string {
  if (bytes < 1e6) return `${Math.max(1, Math.round(bytes / 1e3))} KB`;
  return `${(bytes / 1e6).toFixed(1)} MB`;
}

/** The parts-list line of a 3D part: by link name, then mesh file name or path. */
export function bomLineFor(
  model: Pick<ViewerModel, "partBom">,
  key: string,
  meshes: string[],
): ViewerBomLine | null {
  if (model.partBom[key]) return model.partBom[key];
  for (const path of meshes) {
    const name = path.split("/").pop()!;
    const hit = model.partBom[path] ?? model.partBom[name];
    if (hit) return hit;
  }
  return null;
}
