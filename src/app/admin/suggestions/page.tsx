import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  publishSelectedAction,
  rejectSelectedAction,
} from "@/app/admin/actions";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import { getUser, isAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Suggestions to review",
  robots: { index: false },
};

const button =
  "inline-flex h-11 items-center rounded-button px-4 font-semibold";

export default async function SuggestionsPage({
  searchParams,
}: PageProps<"/admin/suggestions">) {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const params = await searchParams;
  const message = [
    Number(params.publishing) > 0 &&
      `${params.publishing} being published by the worker.`,
    Number(params.refused) > 0 &&
      `${params.refused} could not be published (open them to see why).`,
    Number(params.rejected) > 0 && `${params.rejected} rejected.`,
  ]
    .filter(Boolean)
    .join(" ");
  const jobs = await db.importJob.findMany({
    where: { status: "SUBMITTED" },
    orderBy: { updatedAt: "asc" },
    include: { user: { select: { login: true, name: true } } },
  });

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          Suggestions to review
        </h1>
        {message && (
          <p
            role="status"
            className="rounded-card bg-selected px-4 py-3 text-[15px]"
          >
            {message}
          </p>
        )}
        {jobs.length === 0 ? (
          <p className="rounded-card border border-dashed border-border-strong p-6 text-[15px] text-text-2">
            No suggestion is waiting for review.
          </p>
        ) : (
          <form className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                formAction={publishSelectedAction}
                className={`${button} bg-accent text-white hover:brightness-110`}
              >
                Publish selected
              </button>
              <button
                type="submit"
                formAction={rejectSelectedAction}
                className={`${button} border border-border-strong hover:bg-panel-2`}
              >
                Reject selected
              </button>
            </div>
            <ul className="overflow-hidden rounded-card border border-border bg-panel">
              {jobs.map((job) => (
                <li
                  key={job.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-4 py-3 last:border-b-0"
                >
                  <input
                    type="checkbox"
                    name="id"
                    value={job.id}
                    aria-label={`Select ${(job.prefill as { name?: string } | null)?.name ?? job.repoName}`}
                    className="size-5 flex-none accent-accent"
                  />
                  <Link
                    href={`/admin/suggestions/${job.id}`}
                    className="inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 hover:text-link-hover hover:underline"
                  >
                    {(job.prefill as { name?: string } | null)?.name ??
                      `${job.repoOwner}/${job.repoName}`}
                  </Link>
                  <span className="font-mono text-[14px] text-muted">
                    github.com/{job.repoOwner}/{job.repoName}
                  </span>
                  <span className="text-[13px] text-muted">
                    Suggested by{" "}
                    {job.user.login ? `@${job.user.login}` : job.user.name}
                  </span>
                </li>
              ))}
            </ul>
          </form>
        )}
      </Container>
    </div>
  );
}
