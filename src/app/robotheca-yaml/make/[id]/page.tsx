import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeSection } from "@/components/creators/creator-sections";
import { AutoRefresh } from "@/components/import/auto-refresh";
import { START_ERRORS } from "@/components/import/messages";
import { Container } from "@/components/layout/section";
import { inlineLink } from "@/components/robots/page-ui";
import { CopyButton } from "@/components/software/copy-button";
import { db } from "@/lib/db";
import type { AnalyseError } from "@/lib/import/jobs";
import { CHECK_PATH, GUIDE_PATH } from "@/lib/robot-yaml";
import { loadProposal, PROPOSAL_DAYS } from "@/lib/robot-yaml/proposals";
import { withFolders } from "@/lib/robots/folder-store";
import { publicRobots } from "@/lib/robots/visibility";
import { simReady, simReadyShown } from "@/lib/simulate/sim-ready";
import { getUser } from "@/lib/session";

// The robotheca.yaml Robotheca proposes for a repository (the guide's
// "Make my robotheca.yaml" box). Only the person who asked sees it; it is
// kept 7 days. The worker reads the repository; the page waits for it.

export const metadata: Metadata = {
  title: "Your robotheca.yaml",
  robots: { index: false, follow: false },
};

const box =
  "relative max-w-full overflow-x-auto border border-border bg-panel-2 p-4 font-mono text-[13px] leading-relaxed whitespace-pre text-text-2";

/** The required fields left to fill in, in plain words. */
/** What the page reads of a robot already listed from this repository. */
const listedFields = {
  id: true,
  slug: true,
  name: true,
  sourceRepo: true,
  sourceRef: true,
  model: { select: { simulation: true } },
} as const;

const FIELD_WORDS: Record<string, string> = {
  summary: "summary: one or two sentences about the robot",
  category: "category: the robot's type",
  difficulty: "difficulty: how hard it is to build",
  "license.hardware": "license.hardware: no hardware licence file was found",
  "license.software": "license.software: no software licence file was found",
};

export default async function ProposalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getUser();
  if (!user) {
    return (
      <Shell title="Your robotheca.yaml">
        <p className="text-[16px] text-text-2">
          <Link
            href={`/login?next=${encodeURIComponent(`/robotheca-yaml/make/${id}`)}`}
            className={inlineLink}
          >
            Sign in
          </Link>{" "}
          to see the file Robotheca made for you.
        </p>
      </Shell>
    );
  }
  const proposal = await loadProposal(db, user.id, id);
  if (!proposal) notFound();
  const repo = `github.com/${proposal.repoOwner}/${proposal.repoName}`;

  if (proposal.status === "PENDING") {
    return (
      <Shell title="Making your robotheca.yaml">
        <AutoRefresh />
        <p className="text-[17px] text-text-2" aria-live="polite">
          Reading <span className="font-mono">{repo}</span> at its latest
          commit… This can take up to a minute. The page updates by itself.
        </p>
      </Shell>
    );
  }

  if (proposal.status === "FAILED" || !proposal.text) {
    const why =
      START_ERRORS[(proposal.error ?? "worker_failed") as AnalyseError] ??
      START_ERRORS.worker_failed;
    return (
      <Shell title="Your robotheca.yaml">
        <p
          role="alert"
          className="rounded-card bg-warning-bg px-4 py-3 text-[16px] text-warning"
        >
          {why}
        </p>
        <p className="text-[16px]">
          <Link href={`${GUIDE_PATH}#make`} className={inlineLink}>
            Try another repository
          </Link>
        </p>
      </Shell>
    );
  }

  // Already listed: the badge for its README is offered too. This file
  // describes the whole repository, so only for the robot that is the
  // whole repository: never one that lives in a folder of it (several
  // robots in one repository, track A, 1.1).
  const sameRepo = await withFolders(
    db,
    await db.robot.findMany({
      where: publicRobots({
        sourcePlatform: "GITHUB",
        sourceRepo: { equals: proposal.repoUrl, mode: "insensitive" },
      }),
      select: listedFields,
    }),
  );
  const listed = sameRepo.find((r) => r.folder === null) ?? null;
  // Its Sim-ready result, as its page reads it; only while the label shows
  // (the owner's rule of 2026-11-08).
  const sim =
    listed && simReadyShown()
      ? simReady({ ...listed, simulation: listed.model?.simulation })
      : null;

  return (
    <Shell title="Your robotheca.yaml">
      <p className="text-[17px] leading-relaxed text-text-2">
        {proposal.fromCreator ? (
          <>
            <span className="font-mono">{repo}</span> already has a valid
            robotheca.yaml: here it is, as Robotheca reads it.
          </>
        ) : (
          <>
            Made from the files and licence files of{" "}
            <span className="font-mono">{repo}</span>
            {proposal.commitSha && (
              <>
                {" "}
                at commit{" "}
                <span className="font-mono">
                  {proposal.commitSha.slice(0, 7)}
                </span>
              </>
            )}
            . Nothing was guessed and nothing was published.
          </>
        )}
      </p>
      {proposal.toFill.length > 0 && (
        <section
          aria-labelledby="to-fill"
          className="flex flex-col gap-2 rounded-card border border-border bg-panel p-5"
        >
          <h2 id="to-fill" className="text-[18px] font-extrabold">
            Fill in {proposal.toFill.length === 1 ? "this line" : "these lines"}{" "}
            first
          </h2>
          <p className="text-[15px] text-text-2">
            The repository does not say, so Robotheca left{" "}
            {proposal.toFill.length === 1 ? "it" : "them"} empty, with a comment
            saying what to write:
          </p>
          <ul className="flex list-disc flex-col gap-1 pl-6 text-[15px] text-text-2">
            {proposal.toFill.map((field) => (
              <li key={field} className="[overflow-wrap:anywhere]">
                {FIELD_WORDS[field] ?? field}
              </li>
            ))}
          </ul>
        </section>
      )}
      <figure className="flex min-w-0 flex-col gap-1.5">
        <figcaption className="font-mono text-[13px] text-muted">
          robotheca.yaml
        </figcaption>
        <pre tabIndex={0} className={box}>
          <code>{proposal.text.trimEnd()}</code>
        </pre>
      </figure>
      <div className="flex flex-wrap items-center gap-3">
        <CopyButton text={proposal.text} label="Copy the file" />
      </div>
      <ol className="flex list-decimal flex-col gap-1.5 pl-6 text-[16px] leading-relaxed text-text-2">
        <li>Check every line, and fill in the empty ones.</li>
        <li>
          <Link href={CHECK_PATH} className={inlineLink}>
            Check the file
          </Link>{" "}
          in your browser.
        </li>
        <li>
          Add it to the root of your repository, named{" "}
          <span className="font-mono">robotheca.yaml</span>.
        </li>
      </ol>
      {listed && (
        <>
          <p className="text-[16px] text-text-2">
            {listed.name} is already on Robotheca:{" "}
            <Link href={`/robots/${listed.slug}`} className={inlineLink}>
              see its page
            </Link>
            .
          </p>
          {sim && (
            <p className="text-[16px] text-text-2">
              {sim.ready
                ? "Sim-ready on Robotheca: its model loads in MuJoCo at the commit its page is pinned to, and holds together with gravity."
                : `Not Sim-ready yet on Robotheca: ${sim.reasons[0] ?? "not checked yet."}`}
            </p>
          )}
          <BadgeSection slug={listed.slug} />
        </>
      )}
      <p className="text-[14px] text-muted">
        Only you can see this page. Robotheca keeps it {PROPOSAL_DAYS} days,
        then removes it.
      </p>
    </Shell>
  );
}

function Shell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <div className="flex max-w-[860px] flex-col gap-6">
          <h1 className="text-[clamp(32px,4vw,48px)] leading-[1.05] font-extrabold tracking-[-0.03em]">
            {title}
          </h1>
          {children}
        </div>
      </Container>
    </div>
  );
}
