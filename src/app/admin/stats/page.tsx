import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { adminStats, type SignInMethod } from "@/lib/admin/stats";
import { db } from "@/lib/db";
import { getUser, isAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Stats",
  robots: { index: false },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";
const panel = "rounded-panel border border-border bg-panel p-5";
const cell = "px-2 py-2 text-right tabular-nums";
const head = "px-2 py-2 text-right font-semibold";
const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const fullDay = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
/** A count from before counting began is not a 0. */
function LinkCount({ counted, n }: { counted: boolean; n: number }) {
  if (counted) return <>{n}</>;
  return (
    <>
      <span aria-hidden="true">–</span>
      <span className="sr-only">not counted yet</span>
    </>
  );
}
const usd = (n: number) => `$${n.toFixed(2)}`;
const eur = (n: number) => `€${n.toFixed(2)}`;
const METHODS: Array<[SignInMethod, string]> = [
  ["github", "GitHub"],
  ["google", "Google"],
  ["email", "Email link"],
];

// The admins' stats (the owner, 2026-10-21): counts only, from data
// Robotheca already keeps (src/lib/admin/stats.ts). Never about one person.
export default async function StatsPage() {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const stats = await adminStats(db);
  const { accounts, queue, ai, assistant } = stats;

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <div>
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            Stats
          </h1>
          <p className="mt-1 text-[14px] text-text-2">
            Counts only, from the data Robotheca keeps. Weeks start on Monday
            (UTC).
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <section aria-labelledby="accounts-title" className={panel}>
            <h2 id="accounts-title" className="text-[17px] font-extrabold">
              Accounts
            </h2>
            <p className="mt-2 text-[28px] font-extrabold tabular-nums">
              {accounts.total}
            </p>
            <ul className="mt-1 text-[14px] text-text-2">
              {METHODS.map(([key, label]) => (
                <li key={key}>
                  {label}: {accounts.byMethod[key]}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="queue-title" className={panel}>
            <h2 id="queue-title" className="text-[17px] font-extrabold">
              Waiting for review
            </h2>
            <ul className="mt-2 flex flex-col gap-1 text-[14px]">
              <li>
                <Link href="/admin/suggestions" className={link}>
                  Suggestions
                </Link>
                : {queue.suggestions}
              </li>
              <li>
                <Link href="/admin/survey" className={link}>
                  Robotheca&apos;s imports
                </Link>
                : {queue.survey}
              </li>
              <li>
                <Link href="/admin/software" className={link}>
                  Software drafts
                </Link>
                : {queue.softwareDrafts}
              </li>
              <li>
                <Link href="/admin/reports" className={link}>
                  Open reports
                </Link>
                : {queue.reports}
              </li>
            </ul>
          </section>
          <section aria-labelledby="ai-title" className={panel}>
            <h2 id="ai-title" className="text-[17px] font-extrabold">
              AI spend this month
            </h2>
            <p className="mt-2 text-[28px] font-extrabold tabular-nums">
              {usd(ai.monthUsd)}
              {ai.monthEur > 0 && <> + {eur(ai.monthEur)}</>}
            </p>
            <ul className="mt-1 text-[14px] text-text-2">
              {ai.byKind.map((k) => (
                <li key={`${k.kind} ${k.currency}`}>
                  {k.kind}:{" "}
                  {k.currency === "EUR" ? eur(k.amount) : usd(k.amount)} (
                  {k.calls} calls)
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[13px] text-muted">
              Batch budget: {usd(ai.batchUsd)} of {usd(ai.batchBudgetUsd)} spent
              in all.
            </p>
          </section>
          <section aria-labelledby="assistant-title" className={panel}>
            <h2 id="assistant-title" className="text-[17px] font-extrabold">
              Assistant this month
            </h2>
            {assistant.byModel.length === 0 ? (
              <p className="mt-2 text-[14px] text-text-2">No answers yet.</p>
            ) : (
              <ul className="mt-2 text-[14px] text-text-2">
                {assistant.byModel.map((m) => (
                  <li key={m.model}>
                    Answered by {m.model}: {m.answers} ({eur(m.amount)})
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-[14px] text-text-2">
              Answers that needed the fallback model: {assistant.fallbacks}
            </p>
            <p className="mt-2 text-[13px] text-muted">
              Budget: {eur(assistant.spentEur)} of {eur(assistant.budgetEur)}{" "}
              spent (answers and search).
            </p>
          </section>
        </div>

        <section aria-labelledby="weeks-title" className={panel}>
          <h2 id="weeks-title" className="text-[17px] font-extrabold">
            By week
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-[14px]">
              <caption className="sr-only">
                New accounts, imports, reports and published entries per week
              </caption>
              <thead>
                <tr className="border-b border-border text-[12px] text-muted">
                  <th scope="col" className="px-2 py-2 text-left font-semibold">
                    Week of
                  </th>
                  {METHODS.map(([key, label]) => (
                    <th key={key} scope="col" className={head}>
                      New: {label}
                    </th>
                  ))}
                  <th scope="col" className={head}>
                    Imports
                  </th>
                  <th scope="col" className={head}>
                    Imports published
                  </th>
                  <th scope="col" className={head}>
                    Reports
                  </th>
                  <th scope="col" className={head}>
                    Robots published
                  </th>
                  <th scope="col" className={head}>
                    Software published
                  </th>
                  <th scope="col" className={head}>
                    AI models published
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.weeks.map((w) => (
                  <tr
                    key={w.week.toISOString()}
                    className="border-b border-border/70"
                  >
                    <th scope="row" className="px-2 py-2 text-left font-normal">
                      {day.format(w.week)}
                    </th>
                    {METHODS.map(([key]) => (
                      <td key={key} className={cell}>
                        {w.accounts[key]}
                      </td>
                    ))}
                    <td className={cell}>{w.imports.started}</td>
                    <td className={cell}>{w.imports.published}</td>
                    <td className={cell}>{w.reports}</td>
                    <td className={cell}>{w.published.robots}</td>
                    <td className={cell}>{w.published.software}</td>
                    <td className={cell}>{w.published.models}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[13px] text-muted">
            Robots count in the week they were added; software and AI models in
            the week they were published.
          </p>
        </section>

        <section aria-labelledby="visits-title" className={panel}>
          <h2 id="visits-title" className="text-[17px] font-extrabold">
            Visits
          </h2>
          {stats.visits.length === 0 ? (
            <p className="mt-1 text-[14px] text-text-2">
              Not counted yet: counting starts once /privacy describes it. Then
              the server counts each day from its access log, and keeps the
              day&apos;s totals only.
            </p>
          ) : (
            <>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[360px] border-collapse text-[14px]">
                  <caption className="sr-only">Visits per day</caption>
                  <thead>
                    <tr className="border-b border-border text-[12px] text-muted">
                      <th
                        scope="col"
                        className="px-2 py-2 text-left font-semibold"
                      >
                        Day
                      </th>
                      <th scope="col" className={head}>
                        Page views
                      </th>
                      <th scope="col" className={head}>
                        Visitors
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.visits.map((v) => (
                      <tr
                        key={v.day.toISOString()}
                        className="border-b border-border/70"
                      >
                        <th
                          scope="row"
                          className="px-2 py-2 text-left font-normal"
                        >
                          {day.format(v.day)}
                        </th>
                        <td className={cell}>{v.pageViews}</td>
                        <td className={cell}>{v.visitors}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3 className="mt-4 text-[15px] font-bold">
                {day.format(stats.visits[0].day)}: most viewed pages and sites
                that linked here
              </h3>
              <div className="mt-2 grid gap-4 text-[14px] sm:grid-cols-3">
                {[
                  ["Pages", stats.visits[0].pages],
                  ["Linked from", stats.visits[0].referrers],
                  ["Devices", stats.visits[0].devices],
                ].map(([title, counts]) => (
                  <div key={title as string} className="min-w-0">
                    <p className="font-semibold">{title as string}</p>
                    <ul className="mt-1 text-text-2">
                      {Object.entries(counts as Record<string, number>)
                        .slice(0, 10)
                        .map(([name, count]) => (
                          <li key={name} className="break-words">
                            {name}: {count}
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <section aria-labelledby="signins-title" className={panel}>
          <h2 id="signins-title" className="text-[17px] font-extrabold">
            Sign-ins and email links per day
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Numbers only: never who signed in, from where or with what browser.
            Sign-ins counted since 21 October 2026; email links since{" "}
            {stats.linksCountedFrom
              ? fullDay.format(stats.linksCountedFrom)
              : "their counting starts"}
            . Held: that inbox already had enough links. Refused: too many from
            one connection, or for the whole site. Stopped: the form&apos;s
            checks against bots (nothing sent, the page looks the same).
          </p>
          <div className="relative mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[14px]">
              <caption className="sr-only">
                Sign-ins and email sign-in links per day
              </caption>
              <thead>
                <tr className="border-b border-border text-[12px] text-muted">
                  <th scope="col" className="px-2 py-2 text-left font-semibold">
                    Day
                  </th>
                  <th scope="col" className={head}>
                    Sign-ins
                  </th>
                  <th scope="col" className={head}>
                    Links sent
                  </th>
                  <th scope="col" className={head}>
                    Held
                  </th>
                  <th scope="col" className={head}>
                    Refused
                  </th>
                  <th scope="col" className={head}>
                    Stopped
                  </th>
                  <th scope="col" className={head}>
                    Throwaway
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.signIns.map((s) => (
                  <tr
                    key={s.day.toISOString()}
                    className="border-b border-border/70"
                  >
                    <th scope="row" className="px-2 py-2 text-left font-normal">
                      {day.format(s.day)}
                    </th>
                    <td className={cell}>{s.count}</td>
                    {(
                      [
                        "linksSent",
                        "linksHeld",
                        "linksRefused",
                        "formsStopped",
                        "throwaway",
                      ] as const
                    ).map((column) => (
                      <td key={column} className={cell}>
                        <LinkCount counted={s.linksCounted} n={s[column]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </Container>
    </div>
  );
}
