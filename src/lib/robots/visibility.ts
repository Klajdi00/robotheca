import type { Prisma } from "@/generated/prisma/client";
import { testMode } from "@/lib/test-mode";
import { unlistedRepos } from "./thingiverse";

// Which robots the public sees. Every public robot query (pages, files,
// sitemap, any future export) goes through publicRobots(): a test checks
// that no other code filters on "PUBLISHED" by itself.

/**
 * Robots published in local tests (Robot.localOnly: someone stood in for the
 * owner or the admin) show in development only. In production they never
 * do, even if a development database were copied there; `npm run
 * data:check` reports them. Browser tests (test mode) leave them out too,
 * so they see the same robots locally as in CI.
 */
export function localOnlyVisible(): boolean {
  return process.env.NODE_ENV !== "production" && !testMode();
}

/**
 * Public robots that are also listed: Explore, home rows, collections,
 * search and the sitemap. A Thingiverse pilot page (thingiverse.ts) answers
 * at its address without being listed.
 */
export function listedRobots(
  where: Prisma.RobotWhereInput = {},
): Prisma.RobotWhereInput {
  const unlisted = unlistedRepos();
  return publicRobots(
    unlisted.length > 0
      ? { ...where, NOT: { sourceRepo: { in: unlisted } } }
      : where,
  );
}

/** The filter of every public robot query, with the slug when given. */
export function publicRobots(
  where: Prisma.RobotWhereInput = {},
): Prisma.RobotWhereInput {
  return {
    ...where,
    status: "PUBLISHED",
    ...(localOnlyVisible() ? {} : { localOnly: false }),
  };
}
