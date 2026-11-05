import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import { mayBeBroken, siteSummaries } from "@/lib/links/run";
import { getUser, isAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Link check",
  robots: { index: false },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";
const dateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});
const RESULT = {
  ok: "Answers",
  broken: "Not found",
  no_answer: "No answer",
  not_checked: "Not checked",
} as const;

// The weekly link check's results (item 22.16c): the links that may be
// broken (two failures in a row), each site and why it is or is not asked.
// "May be broken" shows on robot pages only after the owner has read the
// first run here (docs/BOT_LINK_CHECK_DRAFT.md).
export default async function LinksPage() {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const [rows, sites] = await Promise.all([
    db.linkCheck.findMany({ orderBy: [{ host: "asc" }, { url: "asc" }] }),
    siteSummaries(db),
  ]);
  const failing = rows.filter(mayBeBroken);
  const checked = rows.filter((r) => r.lastCheckedAt !== null);
  const count = (result: keyof typeof RESULT) =>
    checked.filter((r) => r.lastResult === result).length;

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          Link check
        </h1>
        <p className="max-w-[70ch] text-[15px] text-text-2">
          {rows.length} links on sites the check may ask, {checked.length}{" "}
          checked so far: {count("ok")} answer, {count("broken")} not found,{" "}
          {count("no_answer")} no answer, {count("not_checked")} not checked.
          Once a week each, at most one request per site every 10 seconds;
          nothing on a page changes.
        </p>

        <h2 className="text-[22px] font-extrabold">
          May be broken ({failing.length})
        </h2>
        {failing.length === 0 ? (
          <p className="text-[15px] text-text-2">None.</p>
        ) : (
          <ul className="flex flex-col gap-2 text-[15px]">
            {failing.map((r) => (
              <li key={r.id} className="break-words">
                <a href={r.url} className={link} rel="noopener noreferrer">
                  {r.url}
                </a>{" "}
                <span className="text-muted">
                  {RESULT[r.lastResult as keyof typeof RESULT] ?? r.lastResult}
                  {r.lastStatus !== null && ` (${r.lastStatus})`},{" "}
                  {r.failuresInRow} times in a row
                  {r.lastCheckedAt &&
                    `, last ${dateTime.format(r.lastCheckedAt)}`}
                </span>
              </li>
            ))}
          </ul>
        )}

        <h2 className="text-[22px] font-extrabold">Sites ({sites.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead>
              <tr className="border-b-2 border-text">
                <th className="py-2 pr-4">Site</th>
                <th className="py-2 pr-4">Links</th>
                <th className="py-2 pr-4">Checked</th>
                <th className="py-2">Why</th>
              </tr>
            </thead>
            <tbody>
              {sites.map((s) => (
                <tr key={s.host} className="border-b border-border">
                  <td className="py-2 pr-4 font-semibold">{s.host}</td>
                  <td className="py-2 pr-4">{s.links}</td>
                  <td className="py-2 pr-4">{s.check ? "Yes" : "No"}</td>
                  <td className="py-2 text-text-2">{s.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </div>
  );
}
