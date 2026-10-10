import { guideReuseAllowed, isGuidePermission } from "./guide-rights";
import { fileUrl, spdxUrl } from "./links";

// What every translated guide says about its source (Phase 7): the original
// at the pinned commit and the license it is shared under.

export interface TranslationCredit {
  /** The original file on GitHub at the pinned commit. */
  originalUrl: string;
  /** The license file in the repository, else the SPDX page. */
  licenses: Array<{ id: string; url: string | null }>;
  /** The creator who allowed it, when the license alone does not. */
  permissionBy: string | null;
  /**
   * Whether anyone may reuse the guide and its translation; false (no
   * license, non-commercial, no derivatives) shows it to be read only.
   */
  reuseAllowed: boolean;
}

type Source = { from?: string; path?: string } | undefined;

export function translationCredit(
  robot: {
    sourceRepo: string;
    sourceRef: string;
    hardwareLicense: string;
    softwareLicense: string;
    licenseSources: unknown;
    guidePermission: unknown;
  },
  path: string,
): TranslationCredit {
  const sources = (robot.licenseSources ?? {}) as {
    hardware?: Source;
    software?: Source;
  };
  const link = (id: string, source: Source) =>
    source?.from === "file" && source.path
      ? fileUrl(robot, source.path)
      : spdxUrl(id);
  const licenses = [
    {
      id: robot.hardwareLicense,
      url: link(robot.hardwareLicense, sources.hardware),
    },
  ];
  if (robot.softwareLicense !== robot.hardwareLicense) {
    licenses.push({
      id: robot.softwareLicense,
      url: link(robot.softwareLicense, sources.software),
    });
  }
  return {
    originalUrl: fileUrl(robot, path),
    licenses,
    permissionBy: isGuidePermission(robot.guidePermission)
      ? robot.guidePermission.by
      : null,
    reuseAllowed: guideReuseAllowed(robot),
  };
}
