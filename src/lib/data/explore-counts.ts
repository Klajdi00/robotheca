import "server-only";
import type { ExploreTab } from "@/components/catalogue/explore-tabs";
import { getRobotSummaries, getRobotSummariesForCopy } from "@/lib/data/robots";
import type { RobotSummary } from "@/lib/robots/explore";
import {
  getPublishedSoftware,
  getPublishedSoftwareForCopy,
  type SoftwareSummary,
} from "@/lib/software/public";

// The real number of published robots, software and AI models: Explore's
// tabs and the home page (the owner, 2026-10-16). Both lists are read once
// per request.

export async function getExploreCounts(
  /** For a page kept as a ready copy (src/lib/ready-copies.ts). */
  copy = false,
): Promise<Record<ExploreTab, number>> {
  const [{ robots }, software] = await Promise.all([
    copy ? getRobotSummariesForCopy() : getRobotSummaries(),
    copy ? getPublishedSoftwareForCopy() : getPublishedSoftware(),
  ]);
  return exploreCounts(robots, software);
}

/** The counts from lists already read (the home page's ready copy). */
export function exploreCounts(
  robots: RobotSummary[],
  software: SoftwareSummary[],
): Record<ExploreTab, number> {
  return {
    ROBOTS: robots.length,
    SOFTWARE: software.filter((e) => e.kind === "SOFTWARE").length,
    AI_MODEL: software.filter((e) => e.kind === "AI_MODEL").length,
  };
}
