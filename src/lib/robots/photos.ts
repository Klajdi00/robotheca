import { previewAllowed } from "@/lib/model/plan";
import type { RobotYaml } from "@/lib/robot-yaml";
import { fileUrl, rawUrl } from "./links";

// Which repository files may be shown as a robot's photo: raster images only.
// SVG is never one (it can carry scripts); next.config.ts also keeps the
// image optimizer from serving SVG, even under another extension
// (docs/SECURITY.md §1.4).

const PHOTO = /\.(jpe?g|png|webp|gif)$/i;

export function isPhotoPath(path: string): boolean {
  return PHOTO.test(path) && !/\.svgz?$/i.test(path);
}

export interface Photo {
  src: string;
  alt: string;
  /** Credit line: the repository owner, the license, and the file. */
  credit: { owner: string | null; license: string; fileUrl: string };
}

/** The repository's photo of the robot, when it has one Robotheca may show. */
function photoPath(robot: { files: unknown }): string | null {
  const path = (robot.files as RobotYaml["files"] | null)?.images?.[0];
  // Never an SVG, even if one got into the database (docs/SECURITY.md §1.4).
  return path && isPhotoPath(path) ? path : null;
}

/**
 * Whether the repository has a photo Robotheca does not show: photos follow
 * the 3D preview rule (the owner, 2026-10-11): shown (and re-encoded by
 * Robotheca) only when the license allows commercial use and the creator
 * did not opt out; otherwise a neutral placeholder and a link to GitHub.
 */
export function photoWithheld(robot: {
  files: unknown;
  commercialUse: "YES" | "NO" | "UNKNOWN";
  previewOptOut: boolean;
}): boolean {
  return photoPath(robot) !== null && !previewAllowed(robot);
}

export function photoOf(robot: {
  name: string;
  files: unknown;
  sourceRepo: string;
  sourceRef: string;
  sourceOwner: string | null;
  hardwareLicense: string;
  commercialUse: "YES" | "NO" | "UNKNOWN";
  previewOptOut: boolean;
}): Photo | null {
  const path = photoPath(robot);
  if (!path || !previewAllowed(robot)) return null;
  const src = rawUrl(robot, path);
  if (!src) return null;
  return {
    src,
    alt: `${robot.name}, photo from its repository`,
    // Images in a repository are design documentation: the hardware license.
    credit: {
      owner: robot.sourceOwner,
      license: robot.hardwareLicense,
      fileUrl: fileUrl(robot, path),
    },
  };
}
