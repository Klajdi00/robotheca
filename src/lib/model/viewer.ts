import {
  mergePartLinks,
  type PartLinkSource,
  type RobothecaPartLinks,
} from "@/lib/robots/part-links";
import { isStepPath, type ModelFile } from "./plan";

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
  /** Who linked the 3D part to this line. */
  addedBy: PartLinkSource;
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
  /** part_links (creator's and Robotheca's): link or mesh name → line. */
  partBom: Record<string, ViewerBomLine>;
  /** Whether any 3D part is linked to the parts list. */
  hasPartLinks: boolean;
  /** STEP files left out of the preview, and why (the worker's note). */
  note: string | null;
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
  previewNote?: string | null;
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
  robothecaPartLinks: unknown;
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
  // The browser reads STL only: STEP files need the converted preview.
  if (!hasPreview && meshes.some((f) => isStepPath(f.path))) return null;
  const mode: ViewerMode = hasPreview
    ? "preview"
    : model.originalBytes <= ORIGINALS_VIEWER_LIMIT
      ? "originals"
      : "too-large";

  const links = mergePartLinks(
    robot.partLinks as Record<string, number> | null,
    robot.robothecaPartLinks as RobothecaPartLinks | null,
  );
  const partBom: Record<string, ViewerBomLine> = {};
  for (const [key, { line, addedBy }] of Object.entries(links)) {
    const item = robot.bomItems.find((i) => i.position === line);
    if (!item) continue;
    partBom[key] = {
      line,
      addedBy,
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
    hasPartLinks: Object.keys(partBom).length > 0,
    note: hasPreview ? (model.previewNote ?? null) : null,
  };
}

/**
 * Why a robot whose 3D files are STEP has no 3D view (yet): the worker's
 * note (being converted, too large, no shapes…), shown instead of the
 * viewer. Null when the robot has a 3D view or no STEP files.
 */
export function stepViewNote(
  model: Pick<StoredModel, "files" | "originalsPath" | "previewNote"> | null,
): { note: string; originalsPath: string } | null {
  if (!model?.previewNote) return null;
  const files = (Array.isArray(model.files) ? model.files : []) as ModelFile[];
  if (!files.some((f) => isStepPath(f.path))) return null;
  return { note: model.previewNote, originalsPath: model.originalsPath };
}

/** "820 KB", "16.1 MB" (SI units, as the seed reports them). */
export function formatBytes(bytes: number): string {
  if (bytes < 1e6) return `${Math.max(1, Math.round(bytes / 1e3))} KB`;
  return `${(bytes / 1e6).toFixed(1)} MB`;
}

/** The parts-list line a whole 3D link (or printable part) is linked to. */
export function linkBom(
  model: Pick<ViewerModel, "partBom">,
  key: string,
): ViewerBomLine | null {
  return model.partBom[key] ?? null;
}

/** The parts-list line a mesh file is linked to, by path or file name. */
export function meshBom(
  model: Pick<ViewerModel, "partBom">,
  path: string,
): ViewerBomLine | null {
  return model.partBom[path] ?? model.partBom[path.split("/").pop()!] ?? null;
}
