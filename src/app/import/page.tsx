import type { Metadata } from "next";
import Link from "next/link";
import { GitHubSignIn } from "@/components/auth/github-sign-in";
import { GoogleSignIn } from "@/components/auth/google-sign-in";
import { ImportSteps } from "@/components/import/steps";
import { StartForm } from "@/components/import/start-form";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import { SuggestOnImport } from "@/components/scout/suggest-robot";
import { getUser, googleEnabled } from "@/lib/session";

export const metadata: Metadata = {
  title: "Import a robot from GitHub",
  description:
    "Paste a GitHub repository link: Robotheca finds the files, reads the docs and fills in the robot page. Nothing is published until you have checked it.",
  alternates: { canonical: "/import" },
};

const STATUS: Record<string, string> = {
  ANALYSED: "Draft",
  SUBMITTED: "Waiting for review",
  PUBLISHED: "Published",
  REJECTED: "Not accepted",
  FAILED: "Failed",
  PENDING: "Draft",
};

/** The link typed in the home page's import band, only to fill the box. */
function linkFrom(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim().slice(0, 300) : "";
}

export default async function ImportPage({
  searchParams,
}: PageProps<"/import">) {
  const repository = linkFrom((await searchParams).repository);
  const user = await getUser();
  const jobs = user
    ? await db.importJob.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true,
          repoOwner: true,
          repoName: true,
          status: true,
          kind: true,
          createdAt: true,
          robot: { select: { slug: true } },
        },
      })
    : [];

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <div className="flex flex-col gap-7">
          <div className="flex max-w-[760px] flex-col gap-3">
            <h1 className="text-[clamp(36px,4vw,52px)] leading-[1.04] font-extrabold">
              Import a robot from GitHub
            </h1>
            <p className="text-[18px] leading-relaxed text-muted">
              Paste a repository link. We find the files, read the docs and fill
              in the robot page for you. Nothing is published until you have
              checked it.
            </p>
          </div>

          <ImportSteps current={1} />

          {user && !user.githubId && (
            <p
              role="note"
              className="max-w-[760px] rounded-card bg-panel px-5 py-3 text-[15px] leading-relaxed text-text-2"
            >
              You are signed in without GitHub: you can suggest any public
              repository. To publish your own,{" "}
              <Link
                href="/account"
                className="text-link underline underline-offset-4 hover:text-link-hover"
              >
                link your GitHub account
              </Link>{" "}
              first, so Robotheca can check that the repository is yours.
            </p>
          )}
          {user ? (
            <StartForm initial={repository} />
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-card border border-border bg-panel p-6">
              <p className="max-w-[60ch] text-[16px] leading-relaxed text-text-2">
                Sign in to import a robot. With GitHub, if the repository is
                yours (or your organisation&apos;s), you publish it yourself.
                Otherwise you can suggest it, and an editor reviews it first.
              </p>
              <div className="flex flex-wrap gap-3">
                <GitHubSignIn next="/import" label="Sign in with GitHub" />
                {googleEnabled() && (
                  <GoogleSignIn next="/import" label="Sign in with Google" />
                )}
              </div>
            </div>
          )}
          {/* The robotheca.yaml guide (queue item 22.14, 2026-11-04), right
              under the box where the repository is entered. */}
          <p className="-mt-6 text-[15px] text-text-2">
            New to robotheca.yaml?{" "}
            <Link
              href="/robotheca-yaml"
              className="inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4 hover:text-link-hover"
            >
              Read the robotheca.yaml guide
            </Link>
          </p>
          <SuggestOnImport signedIn={user !== null} />

          <section
            aria-labelledby="rules-title"
            className="flex max-w-[760px] flex-col gap-2 text-[15px] leading-relaxed text-text-2"
          >
            <h2
              id="rules-title"
              className="text-[19px] font-extrabold text-text"
            >
              How it works
            </h2>
            <ul className="flex list-disc flex-col gap-1.5 pl-5">
              <li>
                Robotheca reads the repository at its latest commit and pins the
                robot to it. Files stay on GitHub: downloads always point there.
              </li>
              <li>
                If the repository has a{" "}
                <code className="font-mono">robotheca.yaml</code> (or{" "}
                <code className="font-mono">robot.yaml</code>, its old name), it
                is used as written. Otherwise the robot card is filled in from
                the README, and every field filled in automatically is marked
                &ldquo;Please check&rdquo;.
              </li>
              <li>
                Creators publish directly and choose the hardware license.
                Anyone else can suggest a robot: its licenses then come only
                from the repository&apos;s license files, and an editor reviews
                it before it is published.
              </li>
            </ul>
          </section>

          {jobs.length > 0 && (
            <section
              aria-labelledby="mine-title"
              className="flex flex-col gap-3"
            >
              <h2 id="mine-title" className="text-[19px] font-extrabold">
                Your imports
              </h2>
              <ul className="overflow-hidden rounded-card border border-border bg-panel">
                {jobs.map((job) => (
                  <li
                    key={job.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-4 py-2 last:border-b-0"
                  >
                    <Link
                      href={
                        job.status === "ANALYSED"
                          ? `/import/${job.id}`
                          : `/import/${job.id}/done`
                      }
                      className="inline-flex min-h-11 items-center font-mono text-[15px] text-link underline-offset-4 hover:text-link-hover hover:underline"
                    >
                      {job.repoOwner}/{job.repoName}
                    </Link>
                    <span className="text-[13px] text-muted">
                      {job.kind === "SUGGESTION" ? "Suggestion" : "Your robot"}{" "}
                      · {STATUS[job.status]} ·{" "}
                      {job.createdAt.toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </Container>
    </div>
  );
}
