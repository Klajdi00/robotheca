import type { Prisma } from "@/generated/prisma/client";

// Which software entries the public sees: published ones, never drafts.
// Apart from public.ts (which re-exports it) so code that cannot load the
// database client, such as the favourites and their tests, can use it too.

/** The filter of every public software query, with the slug when given. */
export function publicSoftware(
  where: Prisma.SoftwareWhereInput = {},
): Prisma.SoftwareWhereInput {
  // Spread first: a caller can never widen it to drafts.
  return { ...where, status: "PUBLISHED" };
}
