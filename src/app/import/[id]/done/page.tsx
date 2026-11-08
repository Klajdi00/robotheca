import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ImportSteps } from "@/components/import/steps";
import { Waiting } from "@/components/import/waiting";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import { actorForJob, actorOf } from "@/lib/import/deps";
import { loadJob } from "@/lib/import/service";
import { getUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Import finished",
  robots: { index: false },
};

const button = "inline-flex h-11 items-center rounded-button px-5 font-bold";

export default async function DonePage({
  params,
}: PageProps<"/import/[id]/done">) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=/import/${id}/done`);
  const job = await loadJob(db, actorOf(user), id);
  if (!job || !actorForJob(user, job)) notFound();
  // Publishing found problems: back to the review, which lists them.
  if (job.status === "ANALYSED" && job.notes.problems?.length) {
    redirect(`/import/${id}/review`);
  }
  if (
    job.status === "ANALYSED" ||
    job.status === "PENDING" ||
    job.status === "FAILED"
  ) {
    redirect(`/import/${id}`);
  }

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-7 py-10 sm:py-14">
        <ImportSteps current={4} />
        {job.status === "PUBLISHING" && (
          <Waiting
            title={`Publishing ${job.draft.name ?? "the robot"}…`}
            href={`/import/${id}/done`}
          >
            Robotheca is checking every file at commit{" "}
            <span className="font-mono">{job.commitSha?.slice(0, 7)}</span> and
            building the 3D preview. Large robots can take a few minutes.
          </Waiting>
        )}
        {job.status === "PUBLISHED" && job.robot && (
          <section className="flex max-w-[70ch] flex-col items-start gap-4">
            <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
              {job.robot.name} is on Robotheca
            </h1>
            <p className="text-[17px] leading-relaxed text-text-2">
              The page is pinned to commit{" "}
              <span className="font-mono">{job.commitSha?.slice(0, 7)}</span> of
              github.com/{job.repoOwner}/{job.repoName}.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/robots/${job.robot.slug}`}
                className={`${button} bg-accent text-white hover:brightness-110`}
              >
                See the robot page
              </Link>
              {job.kind === "OWNER" && (
                <a
                  href={`/import/${job.id}/robot.yaml`}
                  download="robotheca.yaml"
                  className={`${button} border border-border-strong font-semibold hover:bg-panel`}
                >
                  Download robotheca.yaml
                </a>
              )}
            </div>
            {job.kind === "OWNER" && (
              <p className="text-[15px] leading-relaxed text-muted">
                Add robotheca.yaml to the root of your repository: the next
                import (or anyone building your robot) reads it directly, and
                nothing needs to be guessed.
              </p>
            )}
          </section>
        )}
        {job.status === "SUBMITTED" && (
          <section className="flex max-w-[70ch] flex-col items-start gap-4">
            <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
              Thank you for the suggestion
            </h1>
            <p className="text-[17px] leading-relaxed text-text-2">
              An editor will review github.com/{job.repoOwner}/{job.repoName}{" "}
              before it is published. You can follow its status on the{" "}
              <Link
                href="/import"
                className="text-link underline underline-offset-4 hover:text-link-hover"
              >
                import page
              </Link>
              .
            </p>
          </section>
        )}
        {job.status === "REJECTED" && (
          <section className="flex max-w-[70ch] flex-col items-start gap-4">
            <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
              This suggestion was not accepted
            </h1>
            {job.reviewNote && (
              <p className="text-[17px] leading-relaxed text-text-2">
                The editor&apos;s note: {job.reviewNote}
              </p>
            )}
          </section>
        )}
      </Container>
    </div>
  );
}
