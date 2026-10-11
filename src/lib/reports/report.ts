import type { PrismaClient, ReportReason } from "@/generated/prisma/client";
import type { Email, Mailer } from "@/lib/mail";
import { escapeHtml } from "@/lib/mail/html";
import { contactEmail, siteName } from "@/lib/site";
import { type ReportInput, reasonLabel } from "./reasons";

// Reports (EU Digital Services Act, Art. 16; public beta step 2, 2026-10-11):
// anyone tells Robotheca about a robot page they think is illegal or
// against the terms of use (the fields and checks: ./reasons.ts). A person
// reads every report (Art. 16(6)).

export interface ReportedRobot {
  id: string;
  slug: string;
  name: string;
}

export interface CreatedReport {
  id: string;
  receiptSent: boolean;
}

/**
 * Stores a valid report, sends the confirmation of receipt (Art. 16(4)) when
 * an email address was given, and tells the admins. A mail failure never
 * loses the report: it is stored first.
 */
export async function createReport(
  deps: { db: PrismaClient; mailer: Mailer | null; siteUrl: string },
  robot: ReportedRobot,
  input: ReportInput,
  userId: string | null,
): Promise<CreatedReport> {
  const url = `${deps.siteUrl}/robots/${robot.slug}`;
  const email = input.email.trim() || null;
  const report = await deps.db.report.create({
    data: {
      robotId: robot.id,
      robotSlug: robot.slug,
      url,
      location: input.location.trim().slice(0, 300) || null,
      reason: input.reason as ReportReason,
      explanation: input.explanation.trim(),
      name: input.name.trim() || null,
      email,
      userId,
    },
  });

  let receiptSent = false;
  if (deps.mailer && email) {
    try {
      await deps.mailer.send(receiptEmail(email, report.id, robot.name, url));
      await deps.db.report.update({
        where: { id: report.id },
        data: { receiptSentAt: new Date() },
      });
      receiptSent = true;
    } catch (error) {
      console.error("Report receipt not sent:", error);
    }
  }
  if (deps.mailer) {
    try {
      await deps.mailer.send(
        adminEmail(report.id, robot.name, url, input, deps.siteUrl),
      );
    } catch (error) {
      console.error("Report notice to the admins not sent:", error);
    }
  }
  return { id: report.id, receiptSent };
}

/** The confirmation of receipt (Art. 16(4)). */
export function receiptEmail(
  to: string,
  id: string,
  robotName: string,
  url: string,
): Email {
  const subject = `We received your report (${siteName})`;
  const lines = [
    `Thank you. We received your report about "${robotName}":`,
    url,
    "",
    `Reference: ${id}`,
    "",
    "A person will read it and decide what to do; no automated system",
    "decides for us. We will email you our decision.",
    "",
    `If you have more to add, reply to this email or write to ${contactEmail}.`,
  ];
  const html = `<!doctype html><html lang="en"><body style="font-family:system-ui,sans-serif;line-height:1.5;color:#111">
<p>Thank you. We received your report about &ldquo;${escapeHtml(robotName)}&rdquo;:<br><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></p>
<p>Reference: ${escapeHtml(id)}</p>
<p>A person will read it and decide what to do; no automated system decides for us. We will email you our decision.</p>
<p style="color:#555;font-size:14px">If you have more to add, reply to this email or write to ${escapeHtml(contactEmail)}.</p>
</body></html>`;
  return { to, subject, text: lines.join("\n"), html, tag: "report" };
}

/** The admins' notice of a new report, sent to the contact address. */
export function adminEmail(
  id: string,
  robotName: string,
  url: string,
  input: ReportInput,
  siteUrl: string,
): Email {
  const queue = `${siteUrl}/admin/reports`;
  const who =
    [input.name.trim(), input.email.trim()].filter(Boolean).join(", ") ||
    "anonymous (child sexual abuse material)";
  const lines = [
    `New report about "${robotName}" (${url})`,
    `Reason: ${reasonLabel(input.reason as ReportReason)}`,
    `From: ${who}`,
    "",
    `Review it: ${queue}`,
    `Reference: ${id}`,
  ];
  const html = `<!doctype html><html lang="en"><body style="font-family:system-ui,sans-serif;line-height:1.5;color:#111">
<p>New report about &ldquo;${escapeHtml(robotName)}&rdquo; (<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>)</p>
<p>Reason: ${escapeHtml(reasonLabel(input.reason as ReportReason))}<br>From: ${escapeHtml(who)}</p>
<p><a href="${escapeHtml(queue)}">Review it</a> · Reference: ${escapeHtml(id)}</p>
</body></html>`;
  return {
    to: contactEmail,
    subject: `New report: ${robotName}`,
    text: lines.join("\n"),
    html,
    tag: "report",
  };
}
