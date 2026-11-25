import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import {
  generateRobotYaml,
  parseRobotYaml,
  RobotYamlInvalidError,
} from "@/lib/robot-yaml";
import { adminEditable } from "@/lib/robots/admin-edit";
import { costSetByHand } from "@/lib/robots/cost-corrections";
import { listKey } from "@/lib/robots/folder";
import { folderOf, withFolders } from "@/lib/robots/folder-store";
import type { SuggestionField } from "./fields";
import {
  applyToRobotYaml,
  KEEP_DAYS,
  PER_DAY,
  type SuggestionValue,
} from "./suggestion";

// "Suggest a correction" (track A, B12, the owner's yes of 2026-11-08):
// a signed-in person suggests a new cost, tools, level or time for a robot,
// with a source; a person at Robotheca accepts or declines each one on
// /admin/reports. Accepting changes the robot's robotheca.yaml and its
// columns in one step, only for the robots Robotheca published (a
// creator's robot is theirs to change). Never the licences, the files,
// the photo or the guide.

const DAY = 24 * 60 * 60 * 1000;
/** What an accepted suggestion keeps after its year, or a deleted account. */
export const GONE_USER = "deleted-account";

export type CreateResult =
  { ok: true; id: string } | { ok: false; error: "too_many" };

export async function createSuggestion(
  db: PrismaClient,
  robot: { id: string; slug: string },
  userId: string,
  read: { value: SuggestionValue; source: string; credit: boolean },
  now = new Date(),
): Promise<CreateResult> {
  const today = await db.correctionSuggestion.count({
    where: { userId, createdAt: { gte: new Date(now.getTime() - DAY) } },
  });
  if (today >= PER_DAY) return { ok: false, error: "too_many" };
  const { field, ...value } = read.value;
  const saved = await db.correctionSuggestion.create({
    data: {
      robotId: robot.id,
      robotSlug: robot.slug,
      field,
      value: value as Prisma.InputJsonValue,
      source: read.source,
      userId,
      credit: read.credit,
      createdAt: now,
    },
    select: { id: true },
  });
  return { ok: true, id: saved.id };
}

/** The stored value, as readSuggestion made it. */
export function storedValue(row: {
  field: string;
  value: unknown;
}): SuggestionValue | null {
  const v = (row.value ?? {}) as Record<string, unknown>;
  const num = (x: unknown) => (typeof x === "number" ? x : null);
  switch (row.field as SuggestionField) {
    case "cost":
      return typeof v.amount === "number" && typeof v.currency === "string"
        ? { field: "cost", amount: v.amount, currency: v.currency }
        : null;
    case "tools":
      return Array.isArray(v.tools)
        ? { field: "tools", tools: v.tools.map(String) }
        : null;
    case "level":
      return typeof v.level === "string"
        ? ({ field: "level", level: v.level } as SuggestionValue)
        : null;
    case "time":
      return {
        field: "time",
        handsOnHours: num(v.handsOnHours),
        printHours: num(v.printHours),
      };
    default:
      return null;
  }
}

/** Why Accept is not offered for this robot, or null when it is. */
export function cannotApply(
  robot: {
    suggestedById: string | null;
    ownerId: string | null;
    sourceRepo: string;
    /** Its folder, when its repository holds several robots. */
    folder?: string | null;
  },
  field: string,
): string | null {
  if (robot.ownerId) {
    return "Its creator manages this page: tell them, or decline.";
  }
  if (!adminEditable(robot)) {
    return "Robotheca did not publish this robot: change it by hand, or decline.";
  }
  if (field === "cost" && costSetByHand(listKey(robot))) {
    return "Its cost is set by hand (src/lib/robots/cost-corrections.ts): change it there, or decline.";
  }
  return null;
}

/**
 * The robots of the admins' list (/admin/reports), published or not: an
 * admin decides a suggestion even for a robot taken down since.
 */
export async function robotsOfSuggestions(
  db: PrismaClient,
  suggestions: Array<{ robotId: string }>,
) {
  const robots = await db.robot.findMany({
    where: { id: { in: [...new Set(suggestions.map((s) => s.robotId))] } },
    select: {
      id: true,
      slug: true,
      name: true,
      suggestedById: true,
      ownerId: true,
      sourceRepo: true,
      estimatedCost: true,
      estimatedCostCurrency: true,
      tools: true,
      difficulty: true,
      handsOnHours: true,
      printHours: true,
    },
  });
  return new Map((await withFolders(db, robots)).map((r) => [r.id, r]));
}

export type DecideResult =
  | { ok: true; slug: string }
  | {
      ok: false;
      error: "not_found" | "decided" | "cannot_apply" | "invalid";
      why?: string;
    };

/** Accept: the robot's robotheca.yaml and columns change, then it is recorded. */
export async function acceptSuggestion(
  db: PrismaClient,
  id: string,
  adminId: string,
  now = new Date(),
): Promise<DecideResult> {
  const row = await db.correctionSuggestion.findUnique({ where: { id } });
  if (!row) return { ok: false, error: "not_found" };
  if (row.status !== "NEW") return { ok: false, error: "decided" };
  const robot = await db.robot.findUnique({
    where: { id: row.robotId },
    select: {
      id: true,
      slug: true,
      robotYaml: true,
      suggestedById: true,
      ownerId: true,
      sourceRepo: true,
    },
  });
  if (!robot) return { ok: false, error: "not_found" };
  const why = cannotApply(
    { ...robot, folder: await folderOf(db, robot.id) },
    row.field,
  );
  if (why) return { ok: false, error: "cannot_apply", why };
  const value = storedValue(row);
  const parsed = parseRobotYaml(robot.robotYaml);
  if (!value || !parsed.ok) return { ok: false, error: "invalid" };

  const next = applyToRobotYaml(parsed.robot, value);
  let robotYaml: string;
  try {
    robotYaml = generateRobotYaml(next);
  } catch (e) {
    if (e instanceof RobotYamlInvalidError)
      return {
        ok: false,
        error: "invalid",
        why: e.errors[0]?.message ?? "The new robotheca.yaml is not valid.",
      };
    throw e;
  }
  const done = await db.$transaction(async (tx) => {
    const { count } = await tx.correctionSuggestion.updateMany({
      where: { id, status: "NEW" },
      data: { status: "ACCEPTED", decidedAt: now, decidedById: adminId },
    });
    if (count !== 1) return false;
    await tx.robot.update({
      where: { id: robot.id },
      data: {
        robotYaml,
        difficulty: next.difficulty,
        estimatedCost: next.estimated_cost?.amount ?? null,
        estimatedCostCurrency: next.estimated_cost?.currency ?? null,
        handsOnHours: next.build_time_hours ?? null,
        printHours: next.print_time_hours ?? null,
        tools: next.tools ?? [],
      },
    });
    return true;
  });
  return done
    ? { ok: true, slug: robot.slug }
    : { ok: false, error: "decided" };
}

export async function declineSuggestion(
  db: PrismaClient,
  id: string,
  adminId: string,
  now = new Date(),
): Promise<boolean> {
  const { count } = await db.correctionSuggestion.updateMany({
    where: { id, status: "NEW" },
    data: { status: "DECLINED", decidedAt: now, decidedById: adminId },
  });
  return count === 1;
}

export interface Credit {
  field: string;
  /** The person's name on Robotheca, or null: "a Robotheca member". */
  name: string | null;
  decidedAt: Date;
  value: SuggestionValue | null;
}

/** The accepted corrections of a robot, oldest first, for its credits. */
export async function creditsFor(
  db: PrismaClient,
  robotId: string,
): Promise<Credit[]> {
  const rows = await db.correctionSuggestion.findMany({
    where: { robotId, status: "ACCEPTED" },
    orderBy: { decidedAt: "asc" },
    select: {
      field: true,
      value: true,
      userId: true,
      credit: true,
      decidedAt: true,
    },
  });
  const named = [...new Set(rows.filter((r) => r.credit).map((r) => r.userId))];
  const users = named.length
    ? await db.user.findMany({
        where: { id: { in: named } },
        select: { id: true, name: true },
      })
    : [];
  const nameOf = new Map(users.map((u) => [u.id, u.name.trim()]));
  return rows.map((r) => ({
    field: r.field,
    name: (r.credit && nameOf.get(r.userId)) || null,
    decidedAt: r.decidedAt ?? new Date(0),
    value: storedValue(r),
  }));
}

/**
 * A deleted account (src/lib/auth.ts): its suggestions go, except the
 * accepted ones, which keep the correction and lose the person ("a
 * Robotheca member", /privacy).
 */
export async function forgetSuggestionsOf(
  db: Prisma.TransactionClient | PrismaClient,
  userId: string,
): Promise<void> {
  await db.correctionSuggestion.deleteMany({
    where: { userId, status: { not: "ACCEPTED" } },
  });
  await db.correctionSuggestion.updateMany({
    where: { userId, status: "ACCEPTED" },
    data: { userId: GONE_USER, credit: false, source: "" },
  });
}

/**
 * A year after they were sent (/privacy): the new and declined ones are
 * deleted; an accepted one keeps only its credit (the source goes, and the
 * person too unless they asked to be credited by name).
 */
export async function forgetOldSuggestions(
  db: PrismaClient,
  now = new Date(),
): Promise<{ deleted: number; trimmed: number }> {
  const before = new Date(now.getTime() - KEEP_DAYS * DAY);
  const { count: deleted } = await db.correctionSuggestion.deleteMany({
    where: { createdAt: { lt: before }, status: { not: "ACCEPTED" } },
  });
  const named = await db.correctionSuggestion.updateMany({
    where: {
      createdAt: { lt: before },
      status: "ACCEPTED",
      credit: true,
      source: { not: "" },
    },
    data: { source: "" },
  });
  const unnamed = await db.correctionSuggestion.updateMany({
    where: {
      createdAt: { lt: before },
      status: "ACCEPTED",
      credit: false,
      NOT: { userId: GONE_USER, source: "" },
    },
    data: { source: "", userId: GONE_USER },
  });
  return { deleted, trimmed: named.count + unnamed.count };
}
