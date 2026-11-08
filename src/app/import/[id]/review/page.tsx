import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FinishForm } from "@/components/import/finish-form";
import { GitHubImg } from "@/components/robots/files/github-img";
import { ModelPanel } from "@/components/robots/model-viewer/panel";
import { importViewerModel } from "@/lib/import/preview";
import { rawUrl } from "@/lib/robots/links";
import { ImportSteps } from "@/components/import/steps";
import { Buildability } from "@/components/robots/sections/buildability";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import { actorForJob, actorOf } from "@/lib/import/deps";
import { suggestionBlockers } from "@/lib/import/draft";
import { isRobothecaJob } from "@/lib/import/robotheca-user";
import { robotYamlOf } from "@/lib/import/robot-yaml";
import { loadJob } from "@/lib/import/service";
import { classifyRobotLicenses } from "@/lib/licenses";
import { generateRobotYaml, RobotYamlInvalidError } from "@/lib/robot-yaml";
import { buildabilityScore, labelFacts } from "@/lib/score/buildability";
import { factsFromImport } from "@/lib/score/import";
import { getUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Import: review and publish",
  robots: { index: false },
};

const AI_LABELS: Record<string, string> = {
  name: "name",
  summary: "summary",
  category: "category",
  difficulty: "level",
  build_time_hours: "hands-on time",
  print_time_hours: "print time",
  tools: "tools",
  estimated_cost: "cost",
  specs: "specifications",
  software: "software framework",
  build_steps: "build steps",
};

const USE = { YES: "Allowed", NO: "Not allowed", UNKNOWN: "Unknown" } as const;

export default async function ReviewPage({
  params,
}: PageProps<"/import/[id]/review">) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=/import/${id}/review`);
  const job = await loadJob(db, actorOf(user), id);
  if (!job || !actorForJob(user, job)) notFound();
  if (job.status === "PENDING" || job.status === "FAILED") {
    redirect(`/import/${id}`);
  }
  if (job.status !== "ANALYSED") redirect(`/import/${id}/done`);

  let yaml: string | null = null;
  let invalid: string[] = [];
  try {
    yaml = generateRobotYaml(
      robotYamlOf(job.draft, job.repoUrl, job.commitSha ?? undefined),
    );
  } catch (e) {
    if (!(e instanceof RobotYamlInvalidError)) throw e;
    invalid = e.errors.map(
      (err) => `${err.path || "robotheca.yaml"}: ${err.message}`,
    );
  }
  const license = job.draft.license;
  const classified =
    license?.hardware && license.software
      ? classifyRobotLicenses({
          hardware: license.hardware,
          software: license.software,
        })
      : null;
  // The preview of the chosen files (item 15).
  const model = importViewerModel(job);
  const photoPath = job.draft.files?.images?.[0];
  const photo =
    photoPath && job.commitSha
      ? rawUrl({ sourceRepo: job.repoUrl, sourceRef: job.commitSha }, photoPath)
      : null;
  const photoView = photo ? (
    <figure className="flex flex-col gap-1">
      <GitHubImg
        src={photo}
        alt={`Photo of ${job.draft.name || "the robot"}`}
        direct
        className="max-h-[360px] rounded-card border border-border object-contain"
      />
      <figcaption className="font-mono text-[13px] break-words text-muted">
        {photoPath}
      </figcaption>
    </figure>
  ) : (
    <p className="rounded-card border border-border bg-panel px-4 py-3 text-[15px] text-muted">
      No photo chosen.
    </p>
  );
  // The score the robot will get once published (Phase 9).
  const facts = factsFromImport(job.analysis, job.draft);
  const score = facts ? buildabilityScore(facts) : null;
  const blocked =
    !yaml ||
    (job.kind === "SUGGESTION" &&
      suggestionBlockers(job.analysis, {
        allowNoLicense: isRobothecaJob(job),
      }).length > 0);

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-7 py-10 sm:py-14">
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          {job.kind === "OWNER" ? "Review and publish" : "Review and send"}
        </h1>
        <ImportSteps current={4} />

        {invalid.length > 0 && (
          <div
            role="alert"
            className="rounded-card bg-warning-bg px-5 py-4 text-[15px] text-warning"
          >
            <p className="font-semibold">The robot card is not complete yet.</p>
            <ul className="mt-1 list-disc pl-5">
              {invalid.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Link
              href={`/import/${id}`}
              className="mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Back to the card
            </Link>
          </div>
        )}

        <div className="flex flex-wrap items-start gap-6">
          <section
            aria-labelledby="summary-title"
            className="flex min-w-0 flex-[1_1_420px] flex-col gap-4"
          >
            <h2 id="summary-title" className="text-[24px] font-extrabold">
              {job.draft.name || "Unnamed robot"}
            </h2>
            <p className="text-[16px] text-text-2">{job.draft.summary}</p>
            {/* The preview (item 15, 2026-11-04): the photo and the 3D view
                of the files chosen on the card, straight from GitHub at
                the pinned commit; nothing is stored before publishing. */}
            <section
              aria-labelledby="preview-title"
              className="flex flex-col gap-2"
            >
              <h3 id="preview-title" className="text-[17px] font-bold">
                Preview: the photo and the 3D view
              </h3>
              {model ? (
                <ModelPanel
                  model={model}
                  robotName={job.draft.name || "the robot"}
                  hasPhoto={photo !== null}
                >
                  {photoView}
                </ModelPanel>
              ) : (
                <>
                  {photoView}
                  <p className="text-[14px] text-muted">
                    {job.draft.files?.urdf
                      ? "The 3D view of this URDF is made when the robot is published (its meshes are not STL files, or they were read before previews existed)."
                      : "No 3D robot description chosen: the robot page shows the photo and the files."}
                  </p>
                </>
              )}
            </section>
            {classified && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-card border border-border bg-panel p-4 text-[15px]">
                <dt className="text-muted">Hardware license</dt>
                <dd className="font-mono">{classified.hardware.expression}</dd>
                <dt className="text-muted">Software license</dt>
                <dd className="font-mono">{classified.software.expression}</dd>
                <dt className="text-muted">Commercial use</dt>
                <dd
                  className={
                    classified.commercialUse === "YES"
                      ? "font-semibold text-success"
                      : "font-semibold text-warning"
                  }
                >
                  {USE[classified.commercialUse]}
                </dd>
              </dl>
            )}
            <FinishForm
              id={job.id}
              kind={job.kind ?? "SUGGESTION"}
              aiLabels={job.aiFields.map((f) => AI_LABELS[f] ?? f)}
              blocked={blocked}
              lastProblems={job.notes.problems}
            />
            <Buildability
              score={score}
              facts={labelFacts({
                hardwareLicense: job.draft.license?.hardware ?? "",
                softwareLicense: job.draft.license?.software ?? "",
                projectStatus: job.draft.status?.toUpperCase() ?? null,
                labels: job.labels,
              })}
              note={
                <>
                  The score this robot will get once published, from the files
                  found in the repository and this robot card. After publishing,
                  Robotheca reads the documents for install and run instructions
                  (5 more points under Software when they are there).
                </>
              }
            />
          </section>

          {yaml && (
            <section
              aria-labelledby="yaml-title"
              className="flex min-w-0 flex-[1_1_420px] flex-col gap-3"
            >
              <h2 id="yaml-title" className="text-[19px] font-extrabold">
                The robotheca.yaml that will be published
              </h2>
              <p className="text-[14px] text-muted">
                Everything on the robot page comes from this file and from the
                repository at commit {job.commitSha?.slice(0, 7)}.
              </p>
              <pre
                tabIndex={0}
                className="max-h-[560px] overflow-auto rounded-card border border-border bg-panel p-4 font-mono text-[13px] leading-relaxed text-text-2"
              >
                {yaml}
              </pre>
            </section>
          )}
        </div>
      </Container>
    </div>
  );
}
