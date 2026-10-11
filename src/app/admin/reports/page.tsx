import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import { reasonLabel } from "@/lib/reports/reasons";
import { getUser, isAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Reports",
  robots: { index: false },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";
const dateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

// The admins' queue of reports (DSA Art. 16, public beta step 2): new ones
// first, oldest first. Deciding, with the statement of reasons, comes with
// step 3.
export default async function ReportsPage() {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const reports = await db.report.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
    take: 200,
    include: {
      robot: { select: { slug: true, name: true } },
      user: { select: { login: true, name: true } },
    },
  });
  const waiting = reports.filter((r) => r.status === "NEW").length;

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
          A person decides each one: read it, check the page, and act from the
          admin tools. Tell the person who reported what you decided.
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
                  <span>
                    {r.robotSlug} (no longer on Robotheca)
                  </span>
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
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
