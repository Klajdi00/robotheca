import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { DecisionForm, RestoreForm } from "@/components/reports/decision-forms";
import { areaLabel } from "@/lib/corrections/correction";
import { db } from "@/lib/db";
import { ROBOTHECA_USER } from "@/lib/import/robotheca-user";
import { reasonLabel } from "@/lib/reports/reasons";
import { getUser, isAdmin } from "@/lib/session";
import { SuggestionDecideButtons } from "@/components/suggestions/decide-buttons";
import { fieldLabel } from "@/lib/suggestions/fields";
import {
  cannotApply,
  robotsOfSuggestions,
  storedValue,
} from "@/lib/suggestions/store";
import { currentValue, describeValue } from "@/lib/suggestions/suggestion";
import { correctionDoneAction } from "./actions";

export const metadata: Metadata = {
  title: "Reports",
  robots: { index: false },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";
const DECISION_LABELS = {
  NO_ACTION: "No action",
  UNPUBLISH: "Unpublished",
  OTHER: "Changed",
  RESTORE: "Published again",
} as const;
const dateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

// The admins' queue of reports (DSA Art. 16, public beta step 2): new ones
// first, oldest first, each with its decision form (step 3: the outcome to
// the person who reported, the statement of reasons to whoever added the
// robot); decided ones show what was decided and sent.
export default async function ReportsPage() {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const reports = await db.report.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
    take: 200,
    include: {
      robot: {
        select: {
          slug: true,
          name: true,
          status: true,
          owner: { select: { email: true } },
          suggestedBy: { select: { id: true, email: true } },
        },
      },
      user: { select: { login: true, name: true } },
      decision: true,
    },
  });
  const waiting = reports.filter((r) => r.status === "NEW").length;
  // "Report outdated info" (item 22.16b): new ones first, oldest first.
  const corrections = await db.correction.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
    take: 200,
    include: {
      robot: { select: { slug: true, name: true } },
      user: { select: { login: true, name: true } },
    },
  });
  const newCorrections = corrections.filter((c) => c.status === "NEW").length;
  // "Suggest a correction" (track A, B12): new ones first, oldest first.
  const suggestions = await db.correctionSuggestion.findMany({
    orderBy: [{ status: "desc" }, { createdAt: "asc" }],
    take: 200,
  });
  const suggestionRobots = await robotsOfSuggestions(db, suggestions);
  const suggesters = new Map(
    (
      await db.user.findMany({
        where: { id: { in: [...new Set(suggestions.map((s) => s.userId))] } },
        select: { id: true, login: true, name: true },
      })
    ).map((u) => [u.id, u]),
  );
  const newSuggestions = suggestions.filter((s) => s.status === "NEW").length;

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          Reports
        </h1>
        <p className="text-[15px] text-text-2">
          {waiting === 0
            ? "No report is waiting."
            : `${waiting} ${waiting === 1 ? "report is" : "reports are"} waiting for a decision.`}{" "}
          A person decides each one: read it, check the page, then Decide.
          Saving sends the emails (the outcome, and the statement of reasons
          when a robot is restricted): docs/ADMIN.md.
        </p>
        <ul className="flex flex-col gap-4">
          {reports.map((r) => (
            <li
              key={r.id}
              className="flex flex-col gap-2 rounded-card border border-border bg-panel p-5 text-[15px]"
            >
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[13px] font-bold ${
                    r.status === "NEW"
                      ? "bg-warning-bg text-warning"
                      : "bg-success-bg text-success"
                  }`}
                >
                  {r.status === "NEW" ? "Waiting" : "Decided"}
                </span>
                <strong className="text-text">{reasonLabel(r.reason)}</strong>
                <span className="text-muted">
                  {dateTime.format(r.createdAt)}
                </span>
              </p>
              <p>
                Robot:{" "}
                {r.robot ? (
                  <Link href={`/robots/${r.robot.slug}`} className={link}>
                    {r.robot.name}
                  </Link>
                ) : (
                  <span>{r.robotSlug} (no longer on Robotheca)</span>
                )}
                {r.location && <> · Where: {r.location}</>}
              </p>
              <p className="whitespace-pre-wrap text-text-2">{r.explanation}</p>
              <p className="text-[14px] text-muted">
                From:{" "}
                {[r.name, r.email].filter(Boolean).join(", ") || "anonymous"}
                {r.user &&
                  ` · signed in as ${r.user.login ? `@${r.user.login}` : r.user.name}`}
                {" · "}
                {r.receiptSentAt
                  ? "receipt sent"
                  : r.email
                    ? "receipt NOT sent: confirm by hand"
                    : "no email to confirm"}
                {" · "}Reference: {r.id}
              </p>
              {r.status === "NEW" ? (
                <details className="rounded-card border border-border-strong bg-bg p-4">
                  <summary className="min-h-11 cursor-pointer content-center font-bold">
                    Decide
                  </summary>
                  <div className="mt-3">
                    <DecisionForm
                      reportId={r.id}
                      reporter={r.email}
                      recipient={
                        r.robot?.owner?.email ??
                        (r.robot?.suggestedBy &&
                        r.robot.suggestedBy.id !== ROBOTHECA_USER.id
                          ? r.robot.suggestedBy.email
                          : null)
                      }
                    />
                  </div>
                </details>
              ) : (
                r.decision && (
                  <div className="flex flex-col gap-2 rounded-card bg-bg p-4 text-[14px]">
                    <p>
                      <strong className="text-text">
                        {DECISION_LABELS[r.decision.action]}
                      </strong>
                      {r.decision.change && `: ${r.decision.change}`} ·{" "}
                      {dateTime.format(r.decision.createdAt)}
                    </p>
                    {r.decision.groundDetail && (
                      <p>
                        {r.decision.ground === "ILLEGAL"
                          ? "Illegal content"
                          : "Against the terms"}
                        : {r.decision.groundDetail}
                      </p>
                    )}
                    <p className="whitespace-pre-wrap text-text-2">
                      {r.decision.facts}
                    </p>
                    <p className="text-muted">
                      {r.decision.reporterNotifiedAt
                        ? "Outcome sent to the person who reported"
                        : "Outcome not sent"}
                      {" · "}
                      {r.decision.statementSentAt
                        ? `statement of reasons sent to ${r.decision.recipientEmail}`
                        : "no statement of reasons sent"}
                    </p>
                    {r.decision.action === "UNPUBLISH" &&
                      r.robot?.status === "DRAFT" && (
                        <RestoreForm decisionId={r.decision.id} />
                      )}
                  </div>
                )
              )}
            </li>
          ))}
        </ul>

        <h2
          id="outdated"
          className="mt-6 text-[clamp(24px,2.6vw,30px)] leading-tight font-extrabold"
        >
          Outdated info
        </h2>
        <p className="text-[15px] text-text-2">
          {newCorrections === 0 ? "Nothing new." : `${newCorrections} new.`} Not
          legal notices: read each one, check the page, change it by hand if
          needed, then Done. Deleted a year after it was sent.
        </p>
        <ul className="flex flex-col gap-4">
          {corrections.map((c) => (
            <li
              key={c.id}
              className="flex flex-col gap-2 rounded-card border border-border bg-panel p-5 text-[15px]"
            >
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[13px] font-bold ${
                    c.status === "NEW"
                      ? "bg-warning-bg text-warning"
                      : "bg-success-bg text-success"
                  }`}
                >
                  {c.status === "NEW" ? "New" : "Done"}
                </span>
                <strong className="text-text">{areaLabel(c.area)}</strong>
                <span className="text-muted">
                  {dateTime.format(c.createdAt)}
                </span>
              </p>
              <p>
                Robot:{" "}
                {c.robot ? (
                  <Link href={`/robots/${c.robot.slug}`} className={link}>
                    {c.robot.name}
                  </Link>
                ) : (
                  <span>{c.robotSlug} (no longer on Robotheca)</span>
                )}
              </p>
              <p className="whitespace-pre-wrap text-text-2">{c.text}</p>
              <p className="text-[14px] text-muted">
                From: {c.email ?? "no email"}
                {c.user &&
                  ` · signed in as ${c.user.login ? `@${c.user.login}` : c.user.name}`}
                {c.doneAt && ` · done ${dateTime.format(c.doneAt)}`}
              </p>
              {c.status === "NEW" && (
                <form action={correctionDoneAction}>
                  <input type="hidden" name="id" value={c.id} />
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center rounded-button border-2 border-text px-4 font-bold hover:bg-panel-2"
                  >
                    Done
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>

        <h2
          id="suggestions"
          className="mt-6 text-[clamp(24px,2.6vw,30px)] leading-tight font-extrabold"
        >
          Suggested corrections
        </h2>
        <p className="text-[15px] text-text-2">
          {newSuggestions === 0 ? "Nothing new." : `${newSuggestions} new.`}{" "}
          Check the source first. Accept changes the robot&apos;s robotheca.yaml
          and its page at once (cost, tools, level or time only); Decline leaves
          the page as it is. Kept a year after it was sent.
        </p>
        <ul className="flex flex-col gap-4">
          {suggestions.map((s) => {
            const robot = suggestionRobots.get(s.robotId);
            const who = suggesters.get(s.userId);
            const value = storedValue(s);
            return (
              <li
                key={s.id}
                className="flex flex-col gap-2 rounded-card border border-border bg-panel p-5 text-[15px]"
              >
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[13px] font-bold ${
                      s.status === "NEW"
                        ? "bg-warning-bg text-warning"
                        : s.status === "ACCEPTED"
                          ? "bg-success-bg text-success"
                          : "bg-panel-2 text-text-2"
                    }`}
                  >
                    {s.status === "NEW"
                      ? "New"
                      : s.status === "ACCEPTED"
                        ? "Accepted"
                        : "Declined"}
                  </span>
                  <strong className="text-text">{fieldLabel(s.field)}</strong>
                  <span className="text-muted">
                    {dateTime.format(s.createdAt)}
                  </span>
                </p>
                <p>
                  Robot:{" "}
                  {robot ? (
                    <Link href={`/robots/${robot.slug}`} className={link}>
                      {robot.name}
                    </Link>
                  ) : (
                    <span>{s.robotSlug} (no longer on Robotheca)</span>
                  )}
                </p>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                  {robot && s.status === "NEW" && (
                    <>
                      <dt className="text-muted">Now</dt>
                      <dd>{currentValue(robot, s.field)}</dd>
                    </>
                  )}
                  <dt className="text-muted">Suggested</dt>
                  <dd className="font-semibold text-text">
                    {value ? describeValue(value) : "(unreadable)"}
                  </dd>
                  <dt className="text-muted">Source</dt>
                  <dd className="break-words whitespace-pre-wrap">
                    {/^https?:\/\/\S+$/.test(s.source) ? (
                      <a
                        href={s.source}
                        rel="noopener noreferrer nofollow"
                        target="_blank"
                        className={`break-all ${link}`}
                      >
                        {s.source}
                      </a>
                    ) : (
                      s.source || "(removed after a year)"
                    )}
                  </dd>
                </dl>
                <p className="text-[14px] text-muted">
                  From:{" "}
                  {who
                    ? who.login
                      ? `@${who.login}`
                      : who.name
                    : "a deleted account"}
                  {s.credit
                    ? " · credit by name: yes"
                    : " · credit by name: no"}
                  {s.decidedAt && ` · decided ${dateTime.format(s.decidedAt)}`}
                </p>
                {s.status === "NEW" && (
                  <SuggestionDecideButtons
                    id={s.id}
                    cannot={robot ? cannotApply(robot, s.field) : null}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </div>
  );
}
