import { giveRbtNumber } from "@/lib/robots/rbt-store";
import type {
  ModerationAction,
  ModerationGround,
  PrismaClient,
} from "@/generated/prisma/client";

export type { DecisionErrors, DecisionInput } from "./decide-options";
import { ROBOTHECA_USER } from "@/lib/import/robotheca-user";
import type { Email, Mailer } from "@/lib/mail";
import { escapeHtml } from "@/lib/mail/html";
import { contactEmail, siteName } from "@/lib/site";
import {
  type DecisionErrors,
  type DecisionInput,
  restricts,
  validateDecision,
} from "./decide-options";
import { reasonLabel } from "./reasons";

// Decisions about reported robots (public beta step 3, 2026-10-11; DSA
// Art. 16(5)-(6) and 17). A person, an admin, decides: no action, unpublish
// the robot, or another change they describe; on a ground (illegal content,
// or the terms of use) with the facts. The person who reported hears the
// outcome; whoever added the robot gets the statement of reasons when
// Robotheca has their email address. "Publish it again" undoes an
// unpublishing after a review. Reports and decisions go two years after the
// decision (deleteOldModeration, run by the worker).

interface Deps {
  db: PrismaClient;
  mailer: Mailer | null;
  siteUrl: string;
}

export type DecideResult =
  | {
      ok: true;
      decisionId: string;
      statementSent: boolean;
      reporterNotified: boolean;
    }
  | { ok: false; error: "not_allowed" | "not_found" | "decided" }
  | { ok: false; errors: DecisionErrors };

/** The person whose content it is: the owner, else who suggested it. */
async function recipientOf(
  db: PrismaClient,
  robotId: string,
): Promise<string | null> {
  const robot = await db.robot.findUnique({
    where: { id: robotId },
    select: {
      owner: { select: { email: true } },
      suggestedBy: { select: { id: true, email: true } },
    },
  });
  if (robot?.owner?.email) return robot.owner.email;
  const by = robot?.suggestedBy;
  // A robot Robotheca suggested itself has no one else to tell.
  if (by && by.id !== ROBOTHECA_USER.id && by.email) return by.email;
  return null;
}

async function send(
  mailer: Mailer | null,
  email: Email | null,
): Promise<boolean> {
  if (!mailer || !email) return false;
  try {
    await mailer.send(email);
    return true;
  } catch (error) {
    console.error("Moderation email not sent:", error);
    return false;
  }
}

/** An admin decides a report. */
export async function decideReport(
  deps: Deps,
  actor: { id: string; admin: boolean },
  reportId: string,
  input: DecisionInput,
): Promise<DecideResult> {
  if (!actor.admin) return { ok: false, error: "not_allowed" };
  const errors = validateDecision(input);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  const report = await deps.db.report.findUnique({
    where: { id: reportId },
    include: { robot: { select: { id: true, name: true, slug: true } } },
  });
  if (!report) return { ok: false, error: "not_found" };
  if (report.status === "DECIDED") return { ok: false, error: "decided" };

  const action = input.action as Exclude<ModerationAction, "RESTORE">;
  const restrict = restricts(action);
  const robot = report.robot;
  const decision = await deps.db.$transaction(async (tx) => {
    // Claim the report first: two admins never decide it twice.
    const { count } = await tx.report.updateMany({
      where: { id: reportId, status: "NEW" },
      data: { status: "DECIDED" },
    });
    if (count === 0) return null;
    if (action === "UNPUBLISH" && robot) {
      await tx.robot.update({
        where: { id: robot.id },
        data: { status: "DRAFT" },
      });
    }
    return tx.moderationDecision.create({
      data: {
        robotId: robot?.id ?? null,
        robotSlug: report.robotSlug,
        reportId,
        decidedById: actor.id,
        action,
        change: action === "OTHER" ? input.change.trim() : null,
        ground: restrict ? (input.ground as ModerationGround) : null,
        groundDetail: restrict ? input.groundDetail.trim() : null,
        facts: input.facts.trim(),
      },
    });
  });
  if (!decision) return { ok: false, error: "decided" };

  const name = robot?.name ?? report.robotSlug;
  // The person who reported: the outcome (Art. 16(5)).
  const reporterNotified = report.email
    ? await send(
        deps.mailer,
        outcomeEmail(report.email, {
          reportId,
          reason: reasonLabel(report.reason),
          robotName: name,
          url: report.url,
          action,
          change: decision.change,
          facts: decision.facts,
        }),
      )
    : false;
  // Whoever added the robot: the statement of reasons (Art. 17).
  const recipient =
    restrict && robot ? await recipientOf(deps.db, robot.id) : null;
  const statementSent = recipient
    ? await send(
        deps.mailer,
        statementEmail(recipient, {
          decisionId: decision.id,
          robotName: name,
          url: report.url,
          action,
          change: decision.change,
          ground: decision.ground!,
          groundDetail: decision.groundDetail!,
          facts: decision.facts,
          onReport: true,
        }),
      )
    : false;
  await deps.db.moderationDecision.update({
    where: { id: decision.id },
    data: {
      recipientEmail: statementSent ? recipient : null,
      statementSentAt: statementSent ? new Date() : null,
      reporterNotifiedAt: reporterNotified ? new Date() : null,
    },
  });
  return { ok: true, decisionId: decision.id, statementSent, reporterNotified };
}

/** After a review: an unpublished robot is published again. */
export async function restoreRobot(
  deps: Deps,
  actor: { id: string; admin: boolean },
  decisionId: string,
  facts: string,
): Promise<
  | { ok: true; decisionId: string; told: boolean }
  | { ok: false; error: "not_allowed" | "not_found" | "facts" }
> {
  if (!actor.admin) return { ok: false, error: "not_allowed" };
  if (facts.trim().length < 20) return { ok: false, error: "facts" };
  const earlier = await deps.db.moderationDecision.findUnique({
    where: { id: decisionId },
    include: {
      robot: { select: { id: true, name: true, slug: true, status: true } },
    },
  });
  if (!earlier?.robot || earlier.action !== "UNPUBLISH") {
    return { ok: false, error: "not_found" };
  }
  const robot = earlier.robot;
  const restored = await deps.db.$transaction(async (tx) => {
    await tx.robot.update({
      where: { id: robot.id },
      data: { status: "PUBLISHED" },
    });
    // Shown again: its RBT number if it had none (it keeps one it had).
    await giveRbtNumber(tx, robot.id);
    return tx.moderationDecision.create({
      data: {
        robotId: robot.id,
        robotSlug: robot.slug,
        decidedById: actor.id,
        action: "RESTORE",
        facts: facts.trim(),
      },
    });
  });
  const recipient = await recipientOf(deps.db, robot.id);
  const url = `${deps.siteUrl}/robots/${robot.slug}`;
  const told = recipient
    ? await send(
        deps.mailer,
        restoredEmail(recipient, robot.name, url, facts.trim()),
      )
    : false;
  if (told) {
    await deps.db.moderationDecision.update({
      where: { id: restored.id },
      data: { recipientEmail: recipient, statementSentAt: new Date() },
    });
  }
  return { ok: true, decisionId: restored.id, told };
}

const TWO_YEARS_MS = 2 * 365.25 * 24 * 60 * 60 * 1000;

/** Reports and decisions are deleted two years after the decision. */
export async function deleteOldModeration(
  db: PrismaClient,
  now = new Date(),
): Promise<{ reports: number; decisions: number }> {
  const before = new Date(now.getTime() - TWO_YEARS_MS);
  const old = await db.moderationDecision.findMany({
    where: { createdAt: { lt: before } },
    select: { id: true, reportId: true },
  });
  const reportIds = old
    .map((d) => d.reportId)
    .filter((id): id is string => !!id);
  const [decisions, reports] = await db.$transaction([
    db.moderationDecision.deleteMany({
      where: { id: { in: old.map((d) => d.id) } },
    }),
    db.report.deleteMany({ where: { id: { in: reportIds } } }),
  ]);
  return { reports: reports.count, decisions: decisions.count };
}

// The emails. Plain words; every element of DSA Art. 17(3) in the statement.

const ACTION_DONE: Record<Exclude<ModerationAction, "RESTORE">, string> = {
  NO_ACTION:
    "We took no action: we did not find it illegal or against our terms of use.",
  UNPUBLISH:
    "We unpublished the robot's page: it no longer shows on Robotheca, anywhere in the world, until the problem is solved.",
  OTHER: "We changed the robot's page:",
};

const REDRESS =
  "If you disagree, reply to this email within six months: a person looks at the decision again, with anything new you send. You can also go to court.";

function html(paragraphs: string[]): string {
  const body = paragraphs
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
  return `<!doctype html><html lang="en"><body style="font-family:system-ui,sans-serif;line-height:1.5;color:#111">\n${body}\n</body></html>`;
}

function email(to: string, subject: string, paragraphs: string[]): Email {
  return {
    to,
    subject,
    text: paragraphs.join("\n\n"),
    html: html(paragraphs),
    tag: "moderation",
  };
}

/** To the person who reported: what we decided (Art. 16(5)). */
export function outcomeEmail(
  to: string,
  d: {
    reportId: string;
    reason: string;
    robotName: string;
    url: string;
    action: Exclude<ModerationAction, "RESTORE">;
    change: string | null;
    facts: string;
  },
): Email {
  return email(
    to,
    `Your report about "${d.robotName}": our decision (${siteName})`,
    [
      `You reported "${d.robotName}" (${d.url}) for this reason: ${d.reason}.`,
      `A person read your report and decided. ${ACTION_DONE[d.action]}${d.action === "OTHER" && d.change ? ` ${d.change}` : ""}`,
      `Why: ${d.facts}`,
      `No automated system took this decision. ${REDRESS}`,
      `Reference: ${d.reportId}. Questions: ${contactEmail}.`,
    ],
  );
}

/** To whoever added the robot: the statement of reasons (Art. 17). */
export function statementEmail(
  to: string,
  d: {
    decisionId: string;
    robotName: string;
    url: string;
    action: "UNPUBLISH" | "OTHER" | "NO_ACTION";
    change: string | null;
    ground: ModerationGround;
    groundDetail: string;
    facts: string;
    onReport: boolean;
  },
): Email {
  const what =
    d.action === "OTHER"
      ? `We changed the page of "${d.robotName}" (${d.url}): ${d.change ?? ""}`
      : `We unpublished the page of "${d.robotName}" (${d.url}): it no longer shows on Robotheca, anywhere in the world, until the problem is solved.`;
  const ground =
    d.ground === "ILLEGAL"
      ? `The ground: we consider the content illegal. ${d.groundDetail}`
      : `The ground: the content is against our terms of use (${"https://robotheca.org/terms"}). ${d.groundDetail}`;
  return email(
    to,
    `About your robot "${d.robotName}" on ${siteName}: a decision and its reasons`,
    [
      what,
      `The facts: ${d.facts}`,
      d.onReport
        ? "We acted on a report someone sent us; we do not share who sent it."
        : "We acted on our own review, without a report.",
      ground,
      "A person took this decision; no automated system was used to find the content or to decide.",
      REDRESS,
      `Reference: ${d.decisionId}. Questions: ${contactEmail}.`,
    ],
  );
}

/** To whoever added the robot: it is published again after a review. */
export function restoredEmail(
  to: string,
  robotName: string,
  url: string,
  facts: string,
): Email {
  return email(to, `"${robotName}" is published again on ${siteName}`, [
    `We looked at our decision again: "${robotName}" is published again (${url}).`,
    `Why: ${facts}`,
    `Questions: ${contactEmail}.`,
  ]);
}
