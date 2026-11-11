import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ScoutPasteForm } from "@/components/admin/scout-paste-form";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import { NO_LICENCE } from "@/lib/scout/hardware";
import { PASTE_SURVEY_PREFIX } from "@/lib/scout/paste-links";
import { SCOUT_SURVEY_PREFIX } from "@/lib/scout/run";
import { getUser, isAdmin } from "@/lib/session";
import { repositoryProblems } from "@/lib/updates/weekly";

// The scout (track B, BUILD_PLAN 2c, docs/SCOUT_PLAN.md): the owner's paste
// box, the last daily runs and what the scout and the paste box found in
// the last 7 days. Each candidate is decided on /admin/survey, as for every
// batch: nothing here publishes. Admins only.

export const metadata: Metadata = {
  title: "Scout",
  robots: { index: false },
};

const WHEN = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});
const DAYS = 7;
const STATUS: Record<string, string> = {
  NEW: "waiting",
  QUEUED: "import started",
  IMPORTED: "on Robotheca",
  SKIPPED: "skipped",
};

/** The last runs, and what the scout and the paste box found lately. */
async function recentScout() {
  const since = new Date(Date.now() - DAYS * 86_400_000);
  const [runs, candidates] = await Promise.all([
    db.scoutRun.findMany({ orderBy: { startedAt: "desc" }, take: DAYS }),
    db.candidate.findMany({
      where: {
        createdAt: { gte: since },
        OR: [
          { survey: { startsWith: SCOUT_SURVEY_PREFIX } },
          { survey: { startsWith: PASTE_SURVEY_PREFIX } },
        ],
      },
      orderBy: [{ createdAt: "desc" }, { url: "asc" }],
      take: 200,
    }),
  ]);
  return { runs, candidates };
}

export default async function ScoutAdminPage() {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const [{ runs, candidates }, problems] = await Promise.all([
    recentScout(),
    repositoryProblems(db),
  ]);

  const askCreator = candidates.filter((c) => c.license === NO_LICENCE);
  const buildable = candidates.filter((c) => c.license !== NO_LICENCE);

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-10 py-10 sm:py-14">
        <header>
          <h1 className="text-[clamp(28px,3.2vw,40px)] leading-tight font-extrabold">
            Scout
          </h1>
          <p className="mt-2 max-w-[70ch] text-[16px] text-text-2">
            New robots found on GitHub once a day, and the links you paste here.
            Each one waits on{" "}
            <Link href="/admin/survey" className="text-link underline">
              /admin/survey
            </Link>{" "}
            for a person to decide: nothing is published from this page.
          </p>
        </header>

        <section aria-labelledby="paste-title" className="flex flex-col gap-3">
          <h2 id="paste-title" className="text-[22px] font-extrabold">
            Paste links
          </h2>
          <ScoutPasteForm />
        </section>

        {/* The weekly look (src/lib/updates/weekly.ts): a robot whose
            repository is gone or moved waits for a person; its page is
            unchanged (the lead, 2026-11-09). */}
        <section aria-labelledby="repos-title" className="flex flex-col gap-3">
          <h2 id="repos-title" className="text-[22px] font-extrabold">
            Repositories gone or moved ({problems.length})
          </h2>
          {problems.length === 0 ? (
            <p className="text-[15px] text-text-2">
              None: every robot&apos;s repository answered at its last weekly
              look.
            </p>
          ) : (
            <ul className="flex max-w-[820px] flex-col">
              {problems.map((p) => (
                <li
                  key={p.slug}
                  className="flex min-w-0 flex-col gap-1 border-b border-border py-3"
                >
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <Link
                      href={`/robots/${p.slug}`}
                      className="font-semibold text-link underline underline-offset-4 hover:text-link-hover"
                    >
                      {p.name}
                    </Link>
                    <span className="text-[13px] text-muted">
                      {p.outcome === "gone" ? "gone" : "moved"} ·{" "}
                      {WHEN.format(p.lookedAt)} UTC
                    </span>
                  </span>
                  <span className="font-mono text-[13px] [overflow-wrap:anywhere]">
                    {p.sourceRepo.replace("https://github.com/", "")}
                  </span>
                  {p.reason && (
                    <span className="text-[14px] [overflow-wrap:anywhere] text-text-2">
                      {p.reason}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="runs-title" className="flex flex-col gap-3">
          <h2 id="runs-title" className="text-[22px] font-extrabold">
            Daily runs
          </h2>
          {runs.length === 0 ? (
            <p className="text-[15px] text-text-2">
              No run yet: the daily scout starts once the server has SCOUT=on.
            </p>
          ) : (
            <ul className="flex max-w-[820px] flex-col">
              {runs.map((r) => {
                const report = r.report as {
                  found?: number;
                  added?: string[];
                  overCap?: number;
                  leftOut?: {
                    noHardware: number;
                    notBuilds?: number;
                    unread: number;
                  };
                } | null;
                return (
                  <li
                    key={r.id}
                    className="flex flex-wrap gap-x-4 border-b border-border py-2 text-[15px]"
                  >
                    <span className="font-semibold">{r.day}</span>
                    <span>
                      {r.ok === null
                        ? `running since ${WHEN.format(r.startedAt)} UTC`
                        : r.ok
                          ? `${report?.found ?? 0} found, ${report?.added?.length ?? 0} added${report?.leftOut && report.leftOut.noHardware + (report.leftOut.notBuilds ?? 0) > 0 ? `, ${report.leftOut.noHardware + (report.leftOut.notBuilds ?? 0)} left out (no hardware files, simulators, collections)` : ""}${report?.overCap ? `, ${report.overCap} left for another day` : ""}`
                          : `failed: ${r.error ?? "no reason recorded"}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="found-title" className="flex flex-col gap-3">
          <h2 id="found-title" className="text-[22px] font-extrabold">
            Found in the last {DAYS} days ({candidates.length})
          </h2>
          {candidates.length === 0 ? (
            <p className="text-[15px] text-text-2">Nothing found yet.</p>
          ) : (
            // Possibly buildable first; a find with no licence file is
            // never listed with them (the owner, 2026-11-11).
            [
              { title: "Possibly buildable", list: buildable },
              { title: NO_LICENCE, list: askCreator },
            ]
              .filter((g) => g.list.length > 0)
              .map((g) => (
                <div key={g.title} className="flex flex-col gap-1">
                  <h3 className="text-[17px] font-bold">
                    {g.title} ({g.list.length})
                  </h3>
                  <ul className="flex max-w-[820px] flex-col">
                    {g.list.map((c) => (
                      <li
                        key={c.id}
                        className="flex min-w-0 flex-col gap-1 border-b border-border py-3"
                      >
                        <span className="flex flex-wrap items-baseline gap-x-3">
                          <a
                            href={c.url}
                            className="font-semibold [overflow-wrap:anywhere] text-link underline underline-offset-4 hover:text-link-hover"
                          >
                            {c.url.replace("https://github.com/", "")}
                          </a>
                          <span className="text-[13px] text-muted">
                            {c.survey} · {STATUS[c.status] ?? c.status}
                          </span>
                        </span>
                        <span className="text-[14px] font-semibold">
                          {c.license ?? "Licence not read yet"}
                        </span>
                        {c.notes && (
                          <span className="text-[14px] [overflow-wrap:anywhere] text-text-2">
                            {c.notes}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))
          )}
        </section>
      </Container>
    </div>
  );
}
