import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import { ROBOTHECA_USER } from "@/lib/import/robotheca-user";
import { assistantBudgetEur, batchBudgetUsd } from "@/lib/llm/spend";

// The admins' stats page (the owner, 2026-10-21): counts from data
// Robotheca already keeps, never about one person: accounts by sign-in
// method, sign-ins per day (a number only), imports, reports, entries
// published, the review queue and this month's AI spend. Weeks start on
// Monday, in UTC.

const DAY = 24 * 60 * 60 * 1000;
export const WEEKS = 8;
export const SIGN_IN_DAYS = 14;
/** The migration that added the sign-in link counts to SignInDay. */
export const LINK_COUNTS_MIGRATION = "20261030230000_sign_in_link_counts";

/** Monday 00:00 UTC of the week holding `date`. */
export function weekStart(date: Date): Date {
  const day = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  const back = (new Date(day).getUTCDay() + 6) % 7;
  return new Date(day - back * DAY);
}

/** The Mondays of the last `n` weeks, this week first. */
export function lastWeeks(now: Date, n: number): Date[] {
  const first = weekStart(now).getTime();
  return Array.from({ length: n }, (_, i) => new Date(first - i * 7 * DAY));
}

/** Which week (index in lastWeeks) a date falls in, or -1 if older. */
function weekIndex(weeks: Date[], date: Date): number {
  return weeks.findIndex((w) => date.getTime() >= w.getTime());
}

export type SignInMethod = "github" | "google" | "email";

/**
 * How an account was opened: the provider of a linked account created with
 * it (within a minute); otherwise the email link, which links no account.
 */
export function signUpMethod(user: {
  createdAt: Date;
  accounts: Array<{ providerId: string; createdAt: Date }>;
}): SignInMethod {
  const first = [...user.accounts].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  )[0];
  if (
    first &&
    first.createdAt.getTime() - user.createdAt.getTime() < 60_000 &&
    (first.providerId === "github" || first.providerId === "google")
  ) {
    return first.providerId;
  }
  return "email";
}

export interface WeekRow {
  week: Date;
  accounts: Record<SignInMethod, number>;
  imports: { started: number; published: number };
  reports: number;
  published: { robots: number; software: number; models: number };
}

export interface AdminStats {
  now: Date;
  accounts: { total: number; byMethod: Record<SignInMethod, number> };
  weeks: WeekRow[];
  /**
   * The last SIGN_IN_DAYS days, newest first; days with none are 0. The
   * link counts mean something only from `linksCountedFrom`'s day on.
   */
  signIns: Array<
    { day: Date; count: number; linksCounted: boolean } & Record<
      SignInLinkOutcome,
      number
    >
  >;
  /** When the link counts began (their migration ran), or null. */
  linksCountedFrom: Date | null;
  queue: {
    suggestions: number;
    survey: number;
    softwareDrafts: number;
    reports: number;
  };
  /** The days counted from the access log, newest first (none until on). */
  visits: Array<{
    day: Date;
    pageViews: number;
    visitors: number;
    pages: Record<string, number>;
    referrers: Record<string, number>;
    devices: Record<string, number>;
  }>;
  /** Each currency on its own, never converted (src/lib/llm/prices.ts). */
  ai: {
    monthUsd: number;
    monthEur: number;
    byKind: Array<{
      kind: string;
      amount: number;
      currency: string;
      calls: number;
    }>;
    batchUsd: number;
    batchBudgetUsd: number;
  };
  /**
   * The build assistant this month: answers by the model that gave them
   * (qwen3.6, or the fallback), and how many needed the fallback.
   */
  assistant: {
    byModel: Array<{ model: string; answers: number; amount: number }>;
    fallbacks: number;
    spentEur: number;
    budgetEur: number;
  };
}

export async function adminStats(
  db: PrismaClient,
  now: Date = new Date(),
): Promise<AdminStats> {
  const weeks = lastWeeks(now, WEEKS);
  const since = weeks[weeks.length - 1];
  const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const fromDay = new Date(today - (SIGN_IN_DAYS - 1) * DAY);
  const notRobotheca = { id: { not: ROBOTHECA_USER.id } };

  const [
    users,
    imports,
    reports,
    robots,
    software,
    signIns,
    queue,
    spend,
    batch,
    visits,
    answers,
    fallbacks,
    linkMigration,
  ] = await Promise.all([
    db.user.findMany({
      where: notRobotheca,
      select: {
        createdAt: true,
        accounts: { select: { providerId: true, createdAt: true } },
      },
    }),
    db.importJob.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true, status: true },
    }),
    db.report.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true },
    }),
    db.robot.findMany({
      where: { status: "PUBLISHED", createdAt: { gte: since } },
      select: { createdAt: true },
    }),
    db.software.findMany({
      where: { status: "PUBLISHED", publishedAt: { gte: since } },
      select: { publishedAt: true, kind: true },
    }),
    db.signInDay.findMany({ where: { day: { gte: fromDay } } }),
    Promise.all([
      db.importJob.count({
        where: { status: "SUBMITTED", userId: { not: ROBOTHECA_USER.id } },
      }),
      db.importJob.count({
        where: {
          status: { in: ["ANALYSED", "SUBMITTED"] },
          userId: ROBOTHECA_USER.id,
        },
      }),
      db.software.count({ where: { status: "DRAFT" } }),
      db.report.count({ where: { status: "NEW" } }),
    ]),
    db.llmSpend.groupBy({
      by: ["kind", "currency"],
      where: { createdAt: { gte: month } },
      _sum: { amount: true },
      _count: true,
    }),
    db.llmSpend.aggregate({
      where: { scope: "batch", currency: "USD" },
      _sum: { amount: true },
    }),
    db.visitDay.findMany({
      where: { day: { gte: fromDay } },
      orderBy: { day: "desc" },
    }),
    db.llmSpend.groupBy({
      by: ["model"],
      where: {
        scope: "assistant",
        kind: "assistant.answer",
        createdAt: { gte: month },
      },
      _sum: { amount: true },
      _count: true,
    }),
    db.assistantQuestion.count({
      where: {
        createdAt: { gte: month },
        outcome: "answered",
        fallback: { not: Prisma.DbNull },
      },
    }),
    // The link counts began when their columns were added: before that
    // day, a 0 would be a number nobody counted.
    db.$queryRaw<Array<{ finished_at: Date | null }>>`
      SELECT finished_at FROM "_prisma_migrations"
       WHERE migration_name = ${LINK_COUNTS_MIGRATION}
         AND rolled_back_at IS NULL`,
  ]);

  const empty = () => ({ github: 0, google: 0, email: 0 });
  const rows: WeekRow[] = weeks.map((week) => ({
    week,
    accounts: empty(),
    imports: { started: 0, published: 0 },
    reports: 0,
    published: { robots: 0, software: 0, models: 0 },
  }));
  const byMethod = empty();
  for (const user of users) {
    const method = signUpMethod(user);
    byMethod[method]++;
    const i = weekIndex(weeks, user.createdAt);
    if (i >= 0) rows[i].accounts[method]++;
  }
  for (const job of imports) {
    const i = weekIndex(weeks, job.createdAt);
    if (i < 0) continue;
    rows[i].imports.started++;
    if (job.status === "PUBLISHED") rows[i].imports.published++;
  }
  for (const report of reports) {
    const i = weekIndex(weeks, report.createdAt);
    if (i >= 0) rows[i].reports++;
  }
  for (const robot of robots) {
    const i = weekIndex(weeks, robot.createdAt);
    if (i >= 0) rows[i].published.robots++;
  }
  for (const entry of software) {
    if (!entry.publishedAt) continue;
    const i = weekIndex(weeks, entry.publishedAt);
    if (i < 0) continue;
    if (entry.kind === "AI_MODEL") rows[i].published.models++;
    else rows[i].published.software++;
  }

  const counts = new Map(signIns.map((s) => [s.day.getTime(), s]));
  const linksFrom = linkMigration[0]?.finished_at ?? null;
  const linksFromDay = linksFrom
    ? Date.UTC(
        linksFrom.getUTCFullYear(),
        linksFrom.getUTCMonth(),
        linksFrom.getUTCDate(),
      )
    : Infinity;
  const [suggestions, survey, softwareDrafts, openReports] = queue;
  return {
    now,
    accounts: { total: users.length, byMethod },
    weeks: rows,
    linksCountedFrom: linksFrom,
    signIns: Array.from({ length: SIGN_IN_DAYS }, (_, i) => {
      const day = new Date(today - i * DAY);
      const s = counts.get(day.getTime());
      return {
        day,
        count: s?.count ?? 0,
        linksCounted: day.getTime() >= linksFromDay,
        linksSent: s?.linksSent ?? 0,
        linksHeld: s?.linksHeld ?? 0,
        linksRefused: s?.linksRefused ?? 0,
        formsStopped: s?.formsStopped ?? 0,
        throwaway: s?.throwaway ?? 0,
      };
    }),
    visits: visits.map((v) => ({
      day: v.day,
      pageViews: v.pageViews,
      visitors: v.visitors,
      pages: v.pages as Record<string, number>,
      referrers: v.referrers as Record<string, number>,
      devices: v.devices as Record<string, number>,
    })),
    queue: {
      suggestions,
      survey,
      softwareDrafts,
      reports: openReports,
    },
    ai: {
      monthUsd: spend
        .filter((s) => s.currency === "USD")
        .reduce((n, s) => n + (s._sum.amount ?? 0), 0),
      monthEur: spend
        .filter((s) => s.currency === "EUR")
        .reduce((n, s) => n + (s._sum.amount ?? 0), 0),
      byKind: spend
        .map((s) => ({
          kind: s.kind,
          amount: s._sum.amount ?? 0,
          currency: s.currency,
          calls: s._count,
        }))
        .sort(
          (a, b) => a.currency.localeCompare(b.currency) || b.amount - a.amount,
        ),
      batchUsd: batch._sum.amount ?? 0,
      batchBudgetUsd: batchBudgetUsd(),
    },
    assistant: {
      byModel: answers
        .map((a) => ({
          model: a.model,
          answers: a._count,
          amount: a._sum.amount ?? 0,
        }))
        .sort((a, b) => b.answers - a.answers),
      fallbacks,
      spentEur: spend
        .filter((s) => s.currency === "EUR" && s.kind.startsWith("assistant."))
        .reduce((n, s) => n + (s._sum.amount ?? 0), 0),
      budgetEur: assistantBudgetEur(),
    },
  };
}

/** Counts one sign-in today (UTC): a number only. */
export async function countSignIn(
  db: Pick<PrismaClient, "signInDay">,
  now: Date = new Date(),
): Promise<void> {
  const day = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  await db.signInDay.upsert({
    where: { day },
    create: { day, count: 1 },
    update: { count: { increment: 1 } },
  });
}

/**
 * What happened to one sign-in link request (docs/SIGNUP_SPAM.md, the
 * owner, 2026-10-30), a column of SignInDay.
 */
export type SignInLinkOutcome =
  "linksSent" | "linksHeld" | "linksRefused" | "formsStopped" | "throwaway";

/** Counts one sign-in link request today (UTC): a number only. */
export async function countSignInLink(
  db: Pick<PrismaClient, "signInDay">,
  outcome: SignInLinkOutcome,
  now: Date = new Date(),
): Promise<void> {
  const day = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  await db.signInDay.upsert({
    where: { day },
    create: { day, [outcome]: 1 },
    update: { [outcome]: { increment: 1 } },
  });
}
