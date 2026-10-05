import type { Prisma } from "@/generated/prisma/client";
import { testMode } from "@/lib/test-mode";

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
