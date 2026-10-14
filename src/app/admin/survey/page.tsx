import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  importCandidatesAction,
  readAgainAction,
  skipCandidatesAction,
} from "@/app/admin/actions";
import {
  type WaitingImport,
  WaitingImports,
} from "@/components/admin/waiting-imports";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import type { Analysis } from "@/lib/import/analyse";
import { type Draft, suggestionBlockers } from "@/lib/import/draft";
import type { ImportFailure } from "@/lib/import/jobs";
import { cardComplete } from "@/lib/import/service";
import { getUser, isAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Import from surveys",
  robots: { index: false },
};

const STATUSES = ["NEW", "QUEUED", "IMPORTED", "SKIPPED"] as const;
type Status = (typeof STATUSES)[number];
const STATUS_LABEL: Record<Status, string> = {
  NEW: "New",
  QUEUED: "Started",
  IMPORTED: "On Robotheca",
  SKIPPED: "Skipped",
};

const button =
  "inline-flex h-11 items-center rounded-button px-4 font-semibold disabled:opacity-60";

/** Where a started import stands, in a few words. */
function progress(job: {
  status: string;
  detectedFiles: unknown;
  prefill: unknown;
  errors: unknown;
}): string {
  switch (job.status) {
    case "PENDING":
      return "Reading the repository…";
    case "SUBMITTED":
      return "Waiting for your review";
    case "PUBLISHING":
      return "Publishing…";
    case "PUBLISHED":
      return "On Robotheca";
    case "REJECTED":
      return "Rejected";
    case "FAILED":
      return `Could not be read (${(job.errors as ImportFailure | null)?.error ?? "error"})`;
    case "ANALYSED": {
      const analysis = job.detectedFiles as Analysis | null;
      if (
        analysis &&
        suggestionBlockers(analysis, { allowNoLicense: true }).length > 0
      ) {
        return "Needs attention: the license is unclear";
      }
      return cardComplete((job.prefill ?? {}) as Draft)
        ? "Read"
        : "Needs attention: the robot card is incomplete";
    }
    default:
      return job.status;
  }
}

export default async function SurveyPage({
  searchParams,
}: PageProps<"/admin/survey">) {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const params = await searchParams;
  const status = STATUSES.find((s) => s === params.status);

  const [candidates, counts] = await Promise.all([
    db.candidate.findMany({
      where: status ? { status } : {},
      orderBy: [{ stars: { sort: "desc", nulls: "last" } }, { name: "asc" }],
    }),
    db.candidate.groupBy({ by: ["status"], _count: true }),
  ]);
  const jobs = new Map(
    (
      await db.importJob.findMany({
        where: {
          id: {
            in: candidates.flatMap((c) =>
              c.importJobId ? [c.importJobId] : [],
            ),
          },
        },
        select: {
          id: true,
          status: true,
          detectedFiles: true,
          prefill: true,
          errors: true,
          robot: { select: { slug: true } },
        },
      })
    ).map((j) => [j.id, j]),
  );
  const count = (s: Status) => counts.find((c) => c.status === s)?._count ?? 0;
  // Robotheca's started imports waiting for the admin, whatever the filter.
  const started = await db.candidate.findMany({
    where: { status: "QUEUED", importJobId: { not: null } },
    orderBy: [{ stars: { sort: "desc", nulls: "last" } }, { name: "asc" }],
    select: { id: true, name: true, url: true, importJobId: true },
  });
  const startedJobs = new Map(
    (
      await db.importJob.findMany({
        where: {
          id: { in: started.map((c) => c.importJobId!) },
          status: { in: ["ANALYSED", "SUBMITTED"] },
        },
        select: {
          id: true,
          prefill: true,
          detectedFiles: true,
          repoUrl: true,
          commitSha: true,
          errors: true,
        },
      })
    ).map((j) => [j.id, j]),
  );
  const waiting: WaitingImport[] = started.flatMap((c) => {
    const job = startedJobs.get(c.importJobId!);
    return job
      ? [
          {
            candidateId: c.id,
            jobId: job.id,
            name: c.name,
            url: c.url,
            draft: (job.prefill ?? {}) as Draft,
            analysis: job.detectedFiles as Analysis | null,
            // The license text Robotheca could not read, at the commit.
            licenseText: (() => {
              const path = (
                job.detectedFiles as Analysis | null
              )?.licenses.problems.find((p) => p.code === "unrecognised");
              return path && "path" in path && job.commitSha
                ? `${job.repoUrl}/blob/${job.commitSha}/${path.path}`
                : null;
            })(),
            reviewReasons:
              (job.errors as { batchReview?: string[] } | null)?.batchReview ??
              [],
          },
        ]
      : [];
  });
  const message = [
    params.queued && `${params.queued} import(s) started.`,
    Number(params.already) > 0 && `${params.already} already on Robotheca.`,
    params.skipped && `${params.skipped} skipped.`,
    params.reread && `${params.reread} import(s) being read again.`,
    params.licenseRead &&
      `License read by hand for ${params.licenseRead}: it can be published now.`,
    params.published &&
      `Published: ${params.published}. The worker adds it to Robotheca in a minute.`,
    params.refused &&
      `Not published: ${params.refused} (${params.why ?? "error"}).`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <div className="flex flex-col gap-2">
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            Import from surveys
          </h1>
          <p className="max-w-[70ch] text-[16px] text-text-2">
            Projects found by the surveys (docs/surveys/). Each import is
            suggested by Robotheca and read by the worker; complete ones go to{" "}
            <Link
              href="/admin/suggestions"
              className="text-link underline underline-offset-4 hover:text-link-hover"
            >
              your review list
            </Link>
            .
          </p>
        </div>
        {message && (
          <p
            role="status"
            className="rounded-card bg-selected px-4 py-3 text-[15px]"
          >
            {message}
          </p>
        )}
        <WaitingImports items={waiting} />

        <h2 className="text-[24px] font-extrabold">All projects</h2>
        <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
          <Link
            href="/admin/survey"
            aria-current={!status ? "page" : undefined}
            className={`${button} border border-border-strong aria-[current=page]:bg-panel-2`}
          >
            All ({STATUSES.reduce((n, s) => n + count(s), 0)})
          </Link>
          {STATUSES.map((s) => (
            <Link
              key={s}
              href={`/admin/survey?status=${s}`}
              aria-current={status === s ? "page" : undefined}
              className={`${button} border border-border-strong aria-[current=page]:bg-panel-2`}
            >
              {STATUS_LABEL[s]} ({count(s)})
            </Link>
          ))}
        </nav>

        {candidates.length === 0 ? (
          <p className="rounded-card border border-dashed border-border-strong p-6 text-[15px] text-text-2">
            No project here. Load a survey with{" "}
            <code>npm run survey:load -- docs/surveys/&lt;file&gt;.json</code>.
          </p>
        ) : (
          <form className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                formAction={importCandidatesAction}
                className={`${button} bg-accent text-white hover:brightness-110`}
              >
                Import selected
              </button>
              <button
                type="submit"
                formAction={readAgainAction}
                className={`${button} border border-border-strong hover:bg-panel-2`}
              >
                Read again
              </button>
              <button
                type="submit"
                formAction={skipCandidatesAction}
                className={`${button} border border-border-strong hover:bg-panel-2`}
              >
                Skip selected
              </button>
            </div>
            <p className="text-[14px] text-text-2">
              A started project that needs attention: open its card to complete
              it and send it to your review list, read it again after the
              import&apos;s rules changed, or skip it.
            </p>
            <ul className="overflow-hidden rounded-card border border-border bg-panel">
              {candidates.map((c) => {
                const job = c.importJobId ? jobs.get(c.importJobId) : undefined;
                return (
                  <li
                    key={c.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-4 py-2 last:border-b-0"
                  >
                    <label className="flex min-h-11 flex-[1_1_280px] items-center gap-3">
                      <input
                        type="checkbox"
                        name="id"
                        value={c.id}
                        // Started imports can be read again or skipped
                        // until they are sent to the review list.
                        disabled={
                          c.status === "IMPORTED" ||
                          (c.status === "QUEUED" &&
                            !["ANALYSED", "FAILED"].includes(job?.status ?? ""))
                        }
                        className="size-5 flex-none accent-accent"
                      />
                      <span className="flex min-w-0 flex-col">
                        <span className="font-semibold">{c.name}</span>
                        <span className="truncate font-mono text-[13px] text-muted">
                          {c.url.replace("https://", "")}
                        </span>
                      </span>
                    </label>
                    <span className="text-[13px] text-text-2">
                      {[
                        c.category,
                        c.license ?? "license ?",
                        c.stars !== null && `★ ${c.stars}`,
                        c.progress === "wip" && "work in progress",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                    <span className="text-[13px] font-semibold">
                      {job?.robot ? (
                        <Link
                          href={`/robots/${job.robot.slug}`}
                          className="text-link underline underline-offset-4 hover:text-link-hover"
                        >
                          On Robotheca
                        </Link>
                      ) : job?.status === "ANALYSED" ? (
                        <span className="flex flex-wrap items-center gap-x-3">
                          <span>{progress(job)}</span>
                          <Link
                            href={`/import/${job.id}`}
                            className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-link-hover"
                          >
                            Open card
                            <span className="sr-only"> of {c.name}</span>
                          </Link>
                        </span>
                      ) : job ? (
                        progress(job)
                      ) : (
                        STATUS_LABEL[c.status]
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </form>
        )}
      </Container>
    </div>
  );
}
