import type { PrismaClient } from "@/generated/prisma/client";
import { licenceChanged, openConflicts } from "./facts";

// Publishing catalogue entries (Phase 10, step 8). An entry is ready when
// its licenses are settled, its description is written and checked, its
// difficulty chosen, and nothing waits for a person: no README conflict
// left open, no license the check could not settle, no recommendation the
// owner has not confirmed (seed/software-review.json). Robotheca's review
// agent publishes ready entries on its own (the owner's go of 2026-10-16);
// an admin can publish or unpublish any entry on /admin/software.

export const REVIEW_AGENT = "review-agent";

export interface PublishFacts {
  slug: string;
  status: string;
  platform: string;
  summary: string | null;
  codeLicense: string | null;
  commercialUse: string | null;
  difficulty: string | null;
  licenseSources: unknown;
  review: unknown;
  checkedByHandAt: Date | null;
}

/** Why an entry cannot be published yet, in plain words; [] when ready. */
export function publishBlockers(
  entry: PublishFacts,
  waitingForOwner: ReadonlySet<string> = new Set(),
): string[] {
  const reviewed = Boolean(entry.review);
  const problem =
    (entry.licenseSources as { problem?: string | null } | null)?.problem ??
    null;
  const reasons: string[] = [];
  if (waitingForOwner.has(entry.slug) && !reviewed) {
    reasons.push("waits for the owner's confirmation of its recommendation");
  }
  if (entry.codeLicense === null) reasons.push("code license not settled");
  else if (!reviewed && (problem !== null || entry.codeLicense === "NONE")) {
    reasons.push("a person must review the license");
  }
  if (openConflicts(entry).length > 0) {
    reasons.push("the README names other licenses than the files");
  }
  // A licence file changed after the review (check.ts): a person looks
  // again before it is published (the owner, 2026-11-04).
  if (licenceChanged(entry)) reasons.push("Licence changed: check again");
  if (entry.commercialUse === null) reasons.push("commercial use not known");
  if (!entry.summary) reasons.push("no description yet");
  if (!entry.difficulty) reasons.push("no difficulty chosen");
  if (entry.platform !== "GITHUB" && !reviewed && !entry.checkedByHandAt) {
    reasons.push("not on GitHub: a person checks it by hand");
  }
  return reasons;
}

/** Publishes one entry when it is ready; returns the blockers otherwise. */
export async function publishSoftware(
  db: PrismaClient,
  slug: string,
  by: string,
  waitingForOwner: ReadonlySet<string> = new Set(),
  now = new Date(),
): Promise<{ published: boolean; blockers: string[] }> {
  const entry = await db.software.findUnique({ where: { slug } });
  if (!entry) return { published: false, blockers: ["not in the catalogue"] };
  if (entry.status === "PUBLISHED") return { published: false, blockers: [] };
  const blockers = publishBlockers(entry, waitingForOwner);
  if (blockers.length > 0) return { published: false, blockers };
  await db.software.update({
    where: { id: entry.id },
    data: { status: "PUBLISHED", publishedAt: now, publishedBy: by },
  });
  return { published: true, blockers: [] };
}

/** Back to draft (an admin's decision). */
export async function unpublishSoftware(db: PrismaClient, slug: string) {
  await db.software.updateMany({
    where: { slug, status: "PUBLISHED" },
    data: { status: "DRAFT" },
  });
}
