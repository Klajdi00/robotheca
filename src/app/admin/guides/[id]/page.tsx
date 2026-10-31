import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideCredit, StepList } from "@/components/guides/step-by-step";
import { Container } from "@/components/layout/section";
import { External, inlineLink } from "@/components/robots/page-ui";
import { db } from "@/lib/db";
import { blockingCount } from "@/lib/guides/check";
import type { GuideSection, GuideSource } from "@/lib/guides/types";
import { getUser, isAdmin } from "@/lib/session";
import { publishGuideAction, rejectGuideAction } from "../actions";

// One step-by-step guide for a person to review (docs/GUIDES_PLAN.md, the
// owner's additions of 2026-10-31): every difference from the original,
// section by section, with the original beside the steps. What the code
// check found must be fixed first: such a guide cannot be published.

export const metadata: Metadata = {
  title: "Review a step-by-step guide",
  robots: { index: false },
};

const DONE: Record<string, string> = {
  published: "Published: the robot page shows it within 5 minutes.",
  rejected: "Rejected: it will not show.",
  blocked: "Not published: problems are left to fix first.",
  not_draft: "Already decided.",
  not_found: "No such guide.",
};
const KIND: Record<string, string> = {
  missing: "Left out",
  changed: "Changed",
  added: "Added",
  strength: "Strength changed",
  order: "Order",
  media: "Picture or video",
  meaning: "Meaning",
};
const button =
  "inline-flex h-11 items-center rounded-button px-4 text-[15px] font-bold disabled:cursor-not-allowed disabled:opacity-50";

function CodeProblems({ section }: { section: GuideSection }) {
  const c = section.code;
  const items = [
    ...c.added.map((t) => `"${t}" is in the steps but not in the original.`),
    ...c.missing.map((t) => `"${t}" is in the original but not in the steps.`),
    ...c.notExact.map((t) => `Not copied exactly: ${t}`),
    ...c.badMedia.map((t) => `A picture or video not in the original: ${t}`),
    ...c.lostMedia.map((t) => `A picture or video left out: ${t}`),
    ...c.strength.map(
      (t) => `The steps say ${t}, which the original does not.`,
    ),
  ];
  if (items.length === 0) return null;
  return (
    <div className="rounded-card bg-warning-bg p-4 text-warning">
      <p className="font-bold">Code check: to fix before publishing</p>
      <ul className="mt-1 list-disc pl-5 text-[15px] break-words">
        {items.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

export default async function GuideReviewPage({
  params,
  searchParams,
}: PageProps<"/admin/guides/[id]">) {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const { id } = await params;
  const done = [(await searchParams).done].flat()[0];
  const guide = await db.robotGuide.findUnique({
    where: { id },
    include: { robot: { select: { slug: true, name: true } } },
  });
  if (!guide) notFound();
  const sources = guide.sources as unknown as GuideSource[];
  const sections = guide.sections as unknown as GuideSection[];
  const steps = sections.reduce((n, s) => n + s.steps.length, 0);
  const differences = sections.reduce((n, s) => n + s.differences.length, 0);
  const draft = guide.status === "DRAFT";
  // Each section's first step number, counted across the whole guide.
  const starts = sections.map(
    (_, i) => 1 + sections.slice(0, i).reduce((n, s) => n + s.steps.length, 0),
  );

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <p className="text-[14px]">
          <Link
            href="/admin/guides"
            className="inline-flex min-h-11 items-center text-text-2 hover:text-text"
          >
            Step-by-step guides
          </Link>
        </p>
        <h1 className="text-[clamp(28px,3.2vw,40px)] leading-tight font-extrabold">
          {guide.robot.name}: step by step
        </h1>
        {done && DONE[done] && (
          <p
            role="status"
            className="rounded-card bg-panel-2 px-4 py-3 text-[15px]"
          >
            {DONE[done]}
          </p>
        )}
        <p className="max-w-[760px] text-[16px] text-text-2">
          {steps} steps from {sections.length} sections of the original;{" "}
          <strong className="text-text">{differences} differences</strong>{" "}
          listed below, section by section, for you to approve.{" "}
          {guide.blocking > 0 ? (
            <strong className="text-warning">
              {guide.blocking} problems must be fixed first.
            </strong>
          ) : (
            "Nothing is left that changes a fact or how strong an instruction is."
          )}{" "}
          Written by {guide.model} for ${guide.costUsd.toFixed(2)}.{" "}
          <Link href={`/robots/${guide.robot.slug}`} className={inlineLink}>
            The robot page
          </Link>
          .
        </p>
        <GuideCredit
          sources={sources}
          licence={guide.licence}
          shareAlike={guide.shareAlike}
          publishedAt={null}
        />

        {draft ? (
          <div className="flex flex-col gap-4 rounded-panel border border-border-strong bg-panel p-5">
            <form action={publishGuideAction}>
              <input type="hidden" name="id" value={guide.id} />
              <button
                type="submit"
                disabled={guide.blocking > 0}
                className={`${button} bg-accent text-white hover:bg-[#1a5cc8]`}
              >
                Publish on the robot page
              </button>
              {guide.blocking > 0 && (
                <p className="mt-2 text-[14px] text-warning">
                  It can be published once the problems below are fixed (write
                  it again with npm run guides:write).
                </p>
              )}
            </form>
            <form action={rejectGuideAction} className="flex flex-col gap-2">
              <input type="hidden" name="id" value={guide.id} />
              <label htmlFor="reason" className="text-[15px] font-semibold">
                Or reject it, saying why
              </label>
              <textarea
                id="reason"
                name="reason"
                rows={2}
                maxLength={500}
                className="w-full max-w-[640px] rounded-card border border-border-strong bg-bg p-2 text-[15px]"
              />
              <div>
                <button
                  type="submit"
                  className={`${button} border border-border-strong hover:bg-panel-2`}
                >
                  Reject
                </button>
              </div>
            </form>
          </div>
        ) : (
          <p className="text-[15px] text-text-2">
            {guide.status === "PUBLISHED"
              ? "Published"
              : guide.status === "REJECTED"
                ? `Rejected${guide.rejectReason ? `: ${guide.rejectReason}` : ""}`
                : "Replaced by a newer guide"}
            {guide.reviewedAt
              ? ` on ${guide.reviewedAt.toISOString().slice(0, 10)}`
              : ""}
            .
          </p>
        )}

        {sections.map((section, i) => {
          const start = starts[i];
          const last = start + section.steps.length - 1;
          const blocking = blockingCount(section.code, section.differences);
          return (
            <section
              key={i}
              aria-labelledby={`section-${i}`}
              // Quoted addresses wrap instead of widening the page on phones.
              className="flex flex-col gap-4 border-t-2 border-text pt-5 [overflow-wrap:anywhere]"
            >
              <h2 id={`section-${i}`} className="text-[22px] font-extrabold">
                {section.heading}
              </h2>
              <p className="text-[14px] text-text-2">
                Steps {start}–{last} ·{" "}
                <External href={section.link} className={inlineLink}>
                  original, lines {section.firstLine}–{section.lastLine}
                </External>
                {section.partsTable &&
                  " · its parts table is left out (the page shows it as “What to buy”)"}
                {section.rounds > 0 &&
                  ` · written again ${section.rounds === 1 ? "once" : `${section.rounds} times`} after the checks`}
                {blocking > 0 && ` · ${blocking} to fix`}
              </p>
              <CodeProblems section={section} />
              {section.unresolvedLinks.length > 0 && (
                <p className="text-[14px] text-text-2">
                  Links of the original not found in its repository (left as
                  written): {section.unresolvedLinks.join(", ")}
                </p>
              )}
              <div>
                <h3 className="text-[17px] font-bold">
                  {section.differences.length === 0
                    ? "No difference found"
                    : `Differences (${section.differences.length})`}
                </h3>
                {section.differences.length > 0 && (
                  <ol className="mt-2 flex flex-col gap-2 text-[15px]">
                    {section.differences.map((d, j) => (
                      <li
                        key={j}
                        className={`rounded-card border p-3 ${d.changesFact ? "border-warning" : "border-border"}`}
                      >
                        <p>
                          <span className="font-semibold">
                            {d.step > 0
                              ? `Step ${start + d.step - 1}`
                              : "Section"}{" "}
                            · {KIND[d.kind] ?? d.kind}
                            {d.changesFact && " · to fix first"}:
                          </span>{" "}
                          {d.note}
                        </p>
                        {d.original && (
                          <p className="mt-1 text-[14px] text-text-2">
                            Original: “{d.original}”
                          </p>
                        )}
                        {d.adapted && (
                          <p className="mt-1 text-[14px] text-text-2">
                            Steps: “{d.adapted}”
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="min-w-0">
                  <h3 className="text-[17px] font-bold">The original</h3>
                  <pre
                    tabIndex={0}
                    className="relative mt-2 max-h-[520px] overflow-auto rounded-card border border-border bg-panel-2 p-3 font-mono text-[13px] leading-relaxed whitespace-pre-wrap"
                  >
                    {section.original}
                  </pre>
                </div>
                <div className="min-w-0">
                  <h3 className="text-[17px] font-bold">The steps</h3>
                  <StepList sections={[section]} start={start} />
                </div>
              </div>
            </section>
          );
        })}
      </Container>
    </div>
  );
}
