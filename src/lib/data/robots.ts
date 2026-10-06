import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import type { EurRates } from "@/lib/money/ecb";
import { toEur } from "@/lib/money/ecb";
import { getEurRates } from "@/lib/money/rates";
import type { RobotYaml } from "@/lib/robot-yaml";
import { displayedCost, type DisplayedCost } from "@/lib/robots/cost";
import type { RobotSummary } from "@/lib/robots/explore";
import { fileUrl, rawUrl } from "@/lib/robots/links";
import { isPhotoPath } from "@/lib/robots/photos";
import type { TreeEntry } from "@/lib/robots/repo-files";
import { publicRobots } from "@/lib/robots/visibility";
import { viewerModel } from "@/lib/model/viewer";

// Read-only queries for the public pages. Rendered per request (connection())
// so builds never need a database.

const costLine = {
  quantity: true,
  unitPrice: true,
  totalPrice: true,
  currency: true,
} as const;

function readmeCost(robot: {
  estimatedCost: number | null;
  estimatedCostCurrency: string | null;
}) {
  return robot.estimatedCost !== null && robot.estimatedCostCurrency
    ? { amount: robot.estimatedCost, currency: robot.estimatedCostCurrency }
    : null;
}

export interface Photo {
  src: string;
  alt: string;
  /** Credit line: the repository owner, the license, and the file. */
  credit: { owner: string | null; license: string; fileUrl: string };
}

function photoOf(robot: {
  name: string;
  files: unknown;
  sourceRepo: string;
  sourceRef: string;
  sourceOwner: string | null;
  hardwareLicense: string;
}): Photo | null {
  const path = (robot.files as RobotYaml["files"] | null)?.images?.[0];
  // Never an SVG, even if one got into the database (docs/SECURITY.md §1.4).
  if (!path || !isPhotoPath(path)) return null;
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

export async function getRobotSummaries(): Promise<{
  robots: RobotSummary[];
  rates: EurRates | null;
}> {
  await connection();
  const [rows, rates] = await Promise.all([
    db.robot.findMany({
      where: publicRobots(),
      include: { bomItems: { select: costLine } },
      orderBy: { name: "asc" },
    }),
    getEurRates(),
  ]);

  const robots = rows.map((r): RobotSummary => {
    const cost = displayedCost(readmeCost(r), r.bomItems);
    const photo = photoOf(r);
    return {
      slug: r.slug,
      name: r.name,
      summary: r.summary,
      category: r.category,
      difficulty: r.difficulty,
      tools: r.tools,
      hasUrdf: Boolean((r.files as RobotYaml["files"] | null)?.urdf),
      commercialUse: r.commercialUse,
      cost,
      costEur: cost ? toEur(cost.amount, cost.currency, rates) : null,
      image: photo && { src: photo.src, alt: photo.alt },
      createdAt: r.createdAt,
    };
  });
  return { robots, rates };
}

/** Cached per request: the page and its metadata share one query. */
export const getRobotPage = cache(async (slug: string) => {
  await connection();
  const [robot, rates] = await Promise.all([
    db.robot.findFirst({
      where: publicRobots({ slug }),
      // The file list is for the project files browser (getRobotFiles).
      omit: { repoTree: true },
      include: {
        bomItems: { orderBy: { position: "asc" } },
        buildSteps: { orderBy: { position: "asc" } },
        // Everything but the preview itself (served by preview.glb).
        model: { omit: { previewGlb: true } },
        suggestedBy: { select: { login: true, name: true } },
      },
    }),
    getEurRates(),
  ]);
  if (!robot) return null;

  const cost: DisplayedCost | null = displayedCost(
    readmeCost(robot),
    robot.bomItems,
  );
  return {
    robot,
    files: (robot.files as RobotYaml["files"] | null) ?? {},
    software: robot.software as RobotYaml["software"] | null,
    specs: robot.specs as RobotYaml["specs"] | null,
    closedParts: (robot.closedParts as RobotYaml["closed_parts"] | null) ?? [],
    // Shop links only when commercial use is allowed (no buy actions
    // otherwise, docs/ARCHITECTURE.md §6).
    externalLinks: (
      (robot.externalLinks as RobotYaml["external_links"] | null) ?? []
    ).filter((l) => l.type !== "shop" || robot.commercialUse === "YES"),
    photo: photoOf(robot),
    model: viewerModel(robot),
    /**
     * Who suggested it (addedVia SUGGESTION): their GitHub login, or only
     * their name when they signed in with Google and have no GitHub linked.
     */
    suggestedBy: robot.suggestedBy
      ? { login: robot.suggestedBy.login, name: robot.suggestedBy.name }
      : null,
    cost,
    costEur: cost ? toEur(cost.amount, cost.currency, rates) : null,
    rates,
  };
});

export type RobotPageData = NonNullable<
  Awaited<ReturnType<typeof getRobotPage>>
>;

/** For the sitemap: published robots and when they last changed. */
export async function getRobotSlugs() {
  await connection();
  return db.robot.findMany({
    where: publicRobots(),
    select: { slug: true, updatedAt: true },
  });
}

/** The project files browser: the file list at the pinned commit. */
export const getRobotFiles = cache(async (slug: string) => {
  await connection();
  const robot = await db.robot.findFirst({
    where: publicRobots({ slug }),
    select: {
      slug: true,
      name: true,
      sourceRepo: true,
      sourceRef: true,
      sourceOwner: true,
      hardwareLicense: true,
      softwareLicense: true,
      repoTree: true,
      executables: true,
    },
  });
  if (!robot) return null;
  return {
    ...robot,
    tree: (robot.repoTree as TreeEntry[] | null) ?? null,
    executablePaths: new Set(
      (robot.executables as { paths?: string[] } | null)?.paths ?? [],
    ),
  };
});
