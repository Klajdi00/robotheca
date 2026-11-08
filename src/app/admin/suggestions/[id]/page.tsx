import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AutoRefresh } from "@/components/import/auto-refresh";
import { FilesFound } from "@/components/import/files-found";
import { ReviewForms } from "@/components/import/review-forms";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import { actorOf } from "@/lib/import/deps";
import { robotYamlOf } from "@/lib/import/robot-yaml";
import { loadJob } from "@/lib/import/service";
import { generateRobotYaml } from "@/lib/robot-yaml";
import { getUser, isAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Review a suggestion",
  robots: { index: false },
};

export default async function SuggestionPage({
  params,
}: PageProps<"/admin/suggestions/[id]">) {
  const { id } = await params;
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const job = await loadJob(db, actorOf(user), id);
  if (!job || job.kind !== "SUGGESTION") notFound();

  let yaml = "";
  try {
    yaml = generateRobotYaml(
      robotYamlOf(job.draft, job.repoUrl, job.commitSha ?? undefined),
    );
  } catch {
    yaml = "(The card is not complete.)";
  }

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <Link
          href="/admin/suggestions"
          className="inline-flex min-h-11 items-center text-[14px] text-text-2 hover:text-text"
        >
          ← Suggestions to review
        </Link>
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          {job.draft.name ?? `${job.repoOwner}/${job.repoName}`}
        </h1>
        <p className="text-[16px] text-text-2">
          Suggested by {job.user.login ? `@${job.user.login}` : job.user.name} ·{" "}
          <a
            href={`${job.repoUrl}/tree/${job.commitSha}`}
            rel="noopener noreferrer"
            target="_blank"
            className="text-link underline underline-offset-4 hover:text-link-hover"
          >
            github.com/{job.repoOwner}/{job.repoName} at{" "}
            {job.commitSha?.slice(0, 7)}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
        {job.status === "PUBLISHING" && (
          <p
            role="status"
            className="rounded-card bg-selected px-4 py-3 text-[15px] text-text-2"
          >
            <AutoRefresh />
            Publishing: checking the files and building the 3D preview. This
            page updates by itself.
          </p>
        )}
        {job.status === "PUBLISHED" && job.robot && (
          <p
            role="status"
            className="rounded-card bg-panel px-4 py-3 text-[15px] text-text-2"
          >
            Published.{" "}
            <Link
              href={`/robots/${job.robot.slug}`}
              className="font-semibold text-link underline underline-offset-4 hover:text-link-hover"
            >
              See the robot page
            </Link>
          </p>
        )}
        {job.status === "SUBMITTED" && job.notes.problems?.length ? (
          <div
            role="alert"
            className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
          >
            <p>The last attempt to publish did not work:</p>
            <ul className="mt-1 list-disc pl-5">
              {job.notes.problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {!["SUBMITTED", "PUBLISHING", "PUBLISHED"].includes(job.status) && (
          <p
            role="note"
            className="rounded-card bg-panel px-4 py-3 text-[15px] text-text-2"
          >
            This suggestion is no longer waiting for review (
            {job.status.toLowerCase()}).
          </p>
        )}
        <div className="flex flex-wrap items-start gap-6">
          <section
            aria-labelledby="files-title"
            className="flex min-w-0 flex-[1_1_480px] flex-col gap-3"
          >
            <h2 id="files-title" className="text-[22px] font-extrabold">
              Files found
            </h2>
            <FilesFound analysis={job.analysis} />
            {job.status === "SUBMITTED" && <ReviewForms id={job.id} />}
          </section>
          <section
            aria-labelledby="yaml-title"
            className="flex min-w-0 flex-[1_1_420px] flex-col gap-3"
          >
            <h2 id="yaml-title" className="text-[22px] font-extrabold">
              robotheca.yaml as suggested
            </h2>
            {job.aiFields.length > 0 && (
              <p className="text-[14px] text-text-2">
                Filled in automatically and confirmed by the person who
                suggested it: {job.aiFields.join(", ")}.
              </p>
            )}
            <pre
              tabIndex={0}
              className="max-h-[640px] overflow-auto rounded-card border border-border bg-panel p-4 font-mono text-[13px] leading-relaxed text-text-2"
            >
              {yaml}
            </pre>
          </section>
        </div>
      </Container>
    </div>
  );
}
