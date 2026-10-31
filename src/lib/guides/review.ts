import type { PrismaClient } from "@/generated/prisma/client";
import type { GuideSection, GuideSource } from "./types";

// A person publishes or rejects every step-by-step guide (docs/
// GUIDES_PLAN.md: "No script publishes a guide by itself"). A guide with a
// blocking problem left (a number, command or table not copied exactly, a
// fact or a strength changed) cannot be published. Publishing replaces the
// robot's guide before it.

export type ReviewResult = "ok" | "not_found" | "not_draft" | "blocked";

export async function publishGuide(
  db: PrismaClient,
  id: string,
  reviewerId: string,
  now = new Date(),
): Promise<ReviewResult> {
  return db.$transaction(async (tx) => {
    const guide = await tx.robotGuide.findUnique({
      where: { id },
      select: { robotId: true, status: true, blocking: true },
    });
    if (!guide) return "not_found";
    if (guide.status !== "DRAFT") return "not_draft";
    if (guide.blocking > 0) return "blocked";
    await tx.robotGuide.updateMany({
      where: { robotId: guide.robotId, status: "PUBLISHED" },
      data: { status: "REPLACED" },
    });
    await tx.robotGuide.update({
      where: { id },
      data: { status: "PUBLISHED", reviewedById: reviewerId, reviewedAt: now },
    });
    return "ok";
  });
}

export async function rejectGuide(
  db: PrismaClient,
  id: string,
  reviewerId: string,
  reason: string,
  now = new Date(),
): Promise<ReviewResult> {
  const updated = await db.robotGuide.updateMany({
    where: { id, status: "DRAFT" },
    data: {
      status: "REJECTED",
      reviewedById: reviewerId,
      reviewedAt: now,
      rejectReason: reason.trim().slice(0, 500) || null,
    },
  });
  if (updated.count === 1) return "ok";
  return (await db.robotGuide.count({ where: { id } }))
    ? "not_draft"
    : "not_found";
}

/** What the robot page shows: its published guide, or null. */
export interface PublishedGuide {
  licence: string;
  shareAlike: boolean;
  sources: GuideSource[];
  sections: GuideSection[];
  publishedAt: Date | null;
}

/** The robot page's query for its published guide (an `include` of Robot). */
export const PUBLISHED_GUIDE = {
  where: { status: "PUBLISHED" },
  select: {
    licence: true,
    shareAlike: true,
    sources: true,
    sections: true,
    reviewedAt: true,
  },
  orderBy: { reviewedAt: "desc" },
  take: 1,
} as const;

export function toPublishedGuide(row: {
  licence: string;
  shareAlike: boolean;
  sources: unknown;
  sections: unknown;
  reviewedAt: Date | null;
}): PublishedGuide {
  return {
    licence: row.licence,
    shareAlike: row.shareAlike,
    sources: row.sources as GuideSource[],
    sections: row.sections as GuideSection[],
    publishedAt: row.reviewedAt,
  };
}

export async function publishedGuide(
  db: PrismaClient,
  robotId: string,
): Promise<PublishedGuide | null> {
  const row = await db.robotGuide.findFirst({
    ...PUBLISHED_GUIDE,
    where: { ...PUBLISHED_GUIDE.where, robotId },
  });
  return row ? toPublishedGuide(row) : null;
}
