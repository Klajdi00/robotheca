import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CardForm } from "@/components/import/card-form";
import { FilesFound } from "@/components/import/files-found";
import { START_ERRORS } from "@/components/import/messages";
import { ImportSteps } from "@/components/import/steps";
import { Waiting } from "@/components/import/waiting";
import { Container } from "@/components/layout/section";
import { cardInputOf, fileChoices } from "@/lib/import/card";
import { actorForJob, actorOf } from "@/lib/import/deps";
import { suggestionBlockers } from "@/lib/import/draft";
import { isRobothecaJob } from "@/lib/import/robotheca-user";
import { loadJob } from "@/lib/import/service";
import { db } from "@/lib/db";
import { CATEGORY_LABELS, LEVEL_LABELS } from "@/lib/robots/explore";
import { getUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Import: check the files",
  robots: { index: false },
};

export default async function ImportJobPage({
  params,
}: PageProps<"/import/[id]">) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=/import/${id}`);
  const job = await loadJob(db, actorOf(user), id);
  if (!job || !actorForJob(user, job)) notFound();
  const repository = `github.com/${job.repoOwner}/${job.repoName}`;

  if (job.status === "PENDING") {
    // A second reading with the files chosen on the card (item 15): it
    // keeps the card and reads the same commit.
    const again = job.detectedFiles !== null;
    return (
      <div className="flex-1 bg-bg text-text">
        <Container className="flex flex-col gap-7 py-10 sm:py-14">
          <ImportSteps current={2} />
          <Waiting
            title={
              again ? "Reading the files you chose…" : "Reading the repository…"
            }
            href={`/import/${id}`}
          >
            {again ? (
              <>
                Robotheca is reading the files you chose in{" "}
                <span className="font-mono">{repository}</span>, at the same
                commit. Your robot card is kept.
              </>
            ) : (
              <>
                Robotheca is reading the files of{" "}
                <span className="font-mono">{repository}</span>
                {job.robot ? "" : " and filling in the robot card"}.
              </>
            )}{" "}
            This usually takes less than a minute.
          </Waiting>
        </Container>
      </div>
    );
  }
  if (job.status === "FAILED") {
    const failure = job.failure;
    return (
      <div className="flex-1 bg-bg text-text">
        <Container className="flex flex-col gap-7 py-10 sm:py-14">
          <ImportSteps current={2} />
          <section className="flex max-w-[70ch] flex-col items-start gap-4">
            <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
              This repository could not be imported
            </h1>
            <p
              role="alert"
              className="rounded-card bg-warning-bg px-5 py-4 text-[16px] text-warning"
            >
              {START_ERRORS[failure?.error ?? "worker_failed"]}{" "}
              <span className="font-mono">({repository})</span>
            </p>
            {failure?.robot && (
              <Link
                href={`/robots/${failure.robot.slug}`}
                className="inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4 hover:text-link-hover"
              >
                See {failure.robot.name} on Robotheca
              </Link>
            )}
            <Link
              href="/import"
              className="inline-flex h-11 items-center rounded-button border border-border-strong px-5 font-semibold hover:bg-panel"
            >
              Import another repository
            </Link>
          </section>
        </Container>
      </div>
    );
  }
  if (job.status !== "ANALYSED") redirect(`/import/${id}/done`);

  const { analysis, notes } = job;
  // Robotheca's own suggestions (surveys) list unlicensed projects as
  // "No license"; an admin completes them acting as Robotheca.
  const robotheca = isRobothecaJob(job);
  const blockers =
    job.kind === "SUGGESTION"
      ? suggestionBlockers(analysis, { allowNoLicense: robotheca })
      : [];

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-7 py-10 sm:py-14">
        <div className="flex flex-col gap-2">
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            {job.robot
              ? `Edit ${job.robot.name}`
              : "Import a robot from GitHub"}
          </h1>
          <p className="text-[16px] text-muted">
            <span className="font-mono">
              github.com/{job.repoOwner}/{job.repoName}
            </span>{" "}
            at commit{" "}
            <span className="font-mono">{job.commitSha?.slice(0, 7)}</span>
            {" · "}
            {analysis.fileCount.toLocaleString("en")} files
          </p>
        </div>

        <ImportSteps current={2} />

        {job.kind === "SUGGESTION" && (
          <div
            role="note"
            className="rounded-card border border-border-strong bg-panel px-5 py-4 text-[15px] leading-relaxed text-text-2"
          >
            <p className="font-semibold text-text">
              {robotheca
                ? "Robotheca is suggesting this robot (from a survey)."
                : "You are suggesting this robot."}
            </p>
            <p>
              The repository belongs to @{job.repoOwner}. Its licenses come only
              from the repository&apos;s license files, and an editor reviews it
              before it is published. The page will say &ldquo;Suggested by{" "}
              {robotheca
                ? "Robotheca"
                : user.login
                  ? `@${user.login}`
                  : user.name}
              , created by @{job.repoOwner}&rdquo;.
              {robotheca &&
                " Complete the card, then send it: it goes to your review list, where you publish it."}
            </p>
          </div>
        )}
        {blockers.length > 0 && (
          <div
            role="alert"
            className="rounded-card bg-warning-bg px-5 py-4 text-[15px] text-warning"
          >
            <p className="font-semibold">This suggestion cannot be sent.</p>
            <ul className="mt-1 list-disc pl-5">
              {blockers.map((b) => (
                <li key={b.code + ("role" in b ? b.role : "")}>
                  {b.code === "license_unclear"
                    ? "The license files do not say clearly how the hardware and the software are licensed."
                    : `robotheca.yaml gives the ${b.role} license as ${b.yaml}, but the license files say ${b.files}.`}
                </li>
              ))}
            </ul>
            <p className="mt-1">
              Only the creator can publish it, after making the license clear.
            </p>
          </div>
        )}
        {notes.from === "llm" && (
          <p
            role="note"
            className="rounded-card bg-selected px-5 py-3 text-[15px] text-text-2"
          >
            The repository has no robotheca.yaml, so the card below was filled
            in automatically from the README. Check every field marked{" "}
            <span className="font-semibold text-link-hover">Please check</span>.
            {notes.dropped.length > 0 &&
              ` ${notes.dropped.length} value${notes.dropped.length > 1 ? "s were" : " was"} left out because the README does not state ${notes.dropped.length > 1 ? "them" : "it"}.`}
          </p>
        )}
        {notes.filesNote && (
          <p
            role="alert"
            className="rounded-card bg-warning-bg px-5 py-3 text-[15px] text-warning"
          >
            {notes.filesNote}
          </p>
        )}
        {notes.llmNote && (
          <p
            role="note"
            className="rounded-card bg-panel px-5 py-3 text-[15px] text-text-2"
          >
            {notes.llmNote}
          </p>
        )}

        <div className="flex flex-wrap items-start gap-6">
          <section
            aria-labelledby="files-title"
            className="flex min-w-0 flex-[1_1_480px] flex-col gap-3.5"
          >
            <h2 id="files-title" className="text-[26px] font-extrabold">
              Files we found
            </h2>
            <FilesFound analysis={analysis} />
          </section>

          <section
            aria-labelledby="card-title"
            className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5"
          >
            <h2 id="card-title" className="text-[26px] font-extrabold">
              Robot card
            </h2>
            <CardForm
              id={job.id}
              initial={cardInputOf(job.draft)}
              aiFields={job.aiFields}
              kind={job.kind ?? "SUGGESTION"}
              from={notes.from}
              choices={fileChoices(analysis)}
              categories={Object.entries(CATEGORY_LABELS)}
              levels={Object.entries(LEVEL_LABELS)}
              licenseFiles={{
                hardware: analysis.licenses.hardware?.files.join(", ") ?? null,
                software: analysis.licenses.software?.files.join(", ") ?? null,
              }}
            />
          </section>
        </div>
      </Container>
    </div>
  );
}
