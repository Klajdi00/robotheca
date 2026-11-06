import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import {
  type ReviewDefaults,
  ReviewForm,
} from "@/components/software/review-form";
import { db } from "@/lib/db";
import { getUser, isAdmin } from "@/lib/session";
import {
  LABEL_NAMES,
  maintenanceStatus,
  licenceChanged,
  openConflicts,
  softwareLabels,
} from "@/lib/software/facts";
import { missingFacts, NOT_STORED_ANYWHERE } from "@/lib/software/missing";
import { CATEGORY_NAMES, KIND_NAMES } from "@/lib/software/names";
import { publishBlockers } from "@/lib/software/publish";
import { PublishButtons } from "@/components/software/publish-buttons";
import {
  type Recommendation,
  softwareRecommendations,
} from "@/lib/software/recommendations";

export const metadata: Metadata = {
  title: "Software catalogue",
  robots: { index: false },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";
const chip =
  "rounded-chip border border-border px-2 py-0.5 text-[13px] text-text-2";
const date = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Europe/Paris",
});
const USE_NAMES = { YES: "Yes", NO: "No", UNKNOWN: "Unknown" } as const;

// The software catalogue's admin page (Phase 10, step 6): the entries a
// person must review first (a license the check could not settle, a README
// that disagrees, no license, no difficulty), each pre-filled with the
// lead's recommendation when there is one (seed/software-review.json);
// then every other entry. Publishing comes with the summaries (step 7).
export default async function SoftwareAdminPage() {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const [entries, recommendations] = await Promise.all([
    db.software.findMany({ orderBy: { name: "asc" } }),
    softwareRecommendations(),
  ]);
  const now = new Date();
  const waitingForOwner = new Set(recommendations.keys());

  const problem = (e: (typeof entries)[number]) =>
    (e.licenseSources as { problem?: string | null } | null)?.problem ?? null;
  // Waiting: never reviewed and the check could not settle it (or there is a
  // recommendation); and, even after a review, a new README conflict or a
  // license gone. A missing difficulty is asked when an entry is published.
  const waiting = (e: (typeof entries)[number]) =>
    e.codeLicense === null ||
    openConflicts(e).length > 0 ||
    licenceChanged(e) ||
    (!e.review &&
      (recommendations.has(e.slug) ||
        e.codeLicense === "NONE" ||
        problem(e) !== null));
  const first = entries.filter(waiting);
  const rest = entries.filter((e) => !waiting(e));

  const defaultsFor = (
    e: (typeof entries)[number],
    r: Recommendation | undefined,
  ): ReviewDefaults => {
    const parts = (r ? r.closedParts : e.closedParts) as Array<{
      name: string;
      note: string;
    }> | null;
    const sources = e.licenseSources as { conflict?: unknown } | null;
    return {
      codeLicense: (r ? r.codeLicense : e.codeLicense) ?? "",
      weightsLicense: (r ? r.weightsLicense : e.weightsLicense) ?? "",
      weightsSource: (r ? r.weightsSource : e.weightsSource) ?? "",
      assetsLicense: (r ? r.assetsLicense : e.assetsLicense) ?? "",
      closedParts: (parts ?? []).map((p) => `${p.name} | ${p.note}`).join("\n"),
      commercialUseOverride: r
        ? r.commercialUseOverride
        : (e.commercialUseOverride ?? ""),
      commercialUseNote: (r ? r.commercialUseNote : e.commercialUseNote) ?? "",
      difficulty: e.difficulty ?? r?.difficulty ?? "",
      note: e.note ?? "",
      dismissConflicts: r ? r.dismissConflicts : false,
      perPackage: r
        ? Boolean(r.perPackage)
        : Boolean((e.review as { perPackage?: unknown } | null)?.perPackage),
      conflicts: Array.isArray(sources?.conflict)
        ? (sources.conflict as string[])
        : [],
    };
  };

  const card = (e: (typeof entries)[number]) => {
    const r = e.review ? undefined : recommendations.get(e.slug);
    const status = maintenanceStatus(e, now);
    const labels = softwareLabels(e, now);
    const review = e.review as { at?: string } | null;
    const blockers = publishBlockers(e, waitingForOwner);
    const missing = missingFacts(e);
    return (
      <li
        key={e.id}
        className="flex flex-col gap-3 rounded-card border border-border bg-panel p-5 text-[15px]"
      >
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <a href={e.sourceUrl} className={`${link} font-bold`}>
            {e.name}
          </a>
          <span className="text-muted">{e.slug}</span>
          <span className={chip}>{KIND_NAMES[e.kind]}</span>
          <span className={chip}>{CATEGORY_NAMES[e.category]}</span>
          <span className={chip}>
            {e.status === "PUBLISHED" ? "Published" : "Draft"}
          </span>
        </p>
        <p className="text-text-2">
          Code license:{" "}
          <span className="font-mono text-text">
            {e.codeLicense ?? "not settled"}
          </span>
          {e.weightsLicense && (
            <>
              {" "}
              · Weights:{" "}
              <span className="font-mono text-text">{e.weightsLicense}</span>
            </>
          )}
          {e.assetsLicense && (
            <>
              {" "}
              · Assets:{" "}
              <span className="font-mono text-text">{e.assetsLicense}</span>
            </>
          )}{" "}
          · Commercial use:{" "}
          <strong className="text-text">
            {e.commercialUse ? USE_NAMES[e.commercialUse] : "not known yet"}
          </strong>
          {problem(e) === "several_licenses" &&
            " · several licenses in its files"}
          {problem(e) === "not_recognised" &&
            " · a license text the reader does not know"}
        </p>
        {licenceChanged(e) && (
          <p
            role="note"
            className="border-l-2 border-warning pl-3 text-[14px] text-warning"
          >
            <strong>Licence changed: check again.</strong>{" "}
            {(() => {
              const change = (
                e.licenseSources as {
                  changedSinceReview?: {
                    at: string;
                    files: string[];
                    read: string | null;
                  };
                } | null
              )?.changedSinceReview;
              return change
                ? `${change.files.join(", ")} changed after your review (seen ${date.format(new Date(change.at))}); Robotheca's reader now finds ${change.read ?? "no licence it knows"}. The page keeps the licence you reviewed until you review it again.`
                : null;
            })()}
          </p>
        )}
        {labels.length > 0 && (
          <p className="flex flex-wrap gap-2">
            {labels.map((l) => (
              <span
                key={l}
                className="rounded-chip bg-warning-bg px-2 py-0.5 text-[13px] font-semibold text-warning"
              >
                {LABEL_NAMES[l]}
              </span>
            ))}
          </p>
        )}
        <p className="text-[14px] text-muted">
          {e.checkedAt
            ? `Checked ${date.format(e.checkedAt)}`
            : "Not checked yet"}
          {e.checkError && ` · last check failed: ${e.checkError}`}
          {status && ` · ${status}`}
          {e.lastCommitAt && ` (newest commit ${date.format(e.lastCommitAt)})`}
          {review?.at && ` · reviewed ${date.format(new Date(review.at))}`}
          {e.publishedAt &&
            ` · published ${date.format(e.publishedAt)}${e.publishedBy === "review-agent" ? " by the review agent" : ""}`}
        </p>
        {e.summary ? (
          <p className="text-text-2">{e.summary}</p>
        ) : (
          <p className="text-muted">No description yet.</p>
        )}
        {/* Left out of the public page until Robotheca has them (the
            owner, 2026-11-06). */}
        {missing.length > 0 && (
          <p className="text-[14px] text-text-2">
            <strong className="text-text">Not shown on its page:</strong>{" "}
            {missing.join("; ")}.
          </p>
        )}
        <p className="text-[14px]">
          <Link href={`/admin/software/${e.slug}/use-it`} className={link}>
            Use it: the creator&apos;s commands
          </Link>
        </p>
        <div className="flex flex-wrap items-start gap-4">
          <PublishButtons
            slug={e.slug}
            published={e.status === "PUBLISHED"}
            ready={blockers.length === 0}
          />
          {e.status !== "PUBLISHED" && blockers.length > 0 && (
            <p className="text-[14px] text-muted">
              Not ready: {blockers.join("; ")}.
            </p>
          )}
        </div>
        {r && (
          <div className="flex flex-col gap-2 rounded-card border border-border-strong bg-bg p-4 text-[14px]">
            <p className="text-[15px]">
              <strong className="text-text">Recommended:</strong> {r.reason}
            </p>
            <ul className="flex flex-col gap-1 text-text-2">
              {r.evidence.map((ev) => (
                <li key={`${ev.path}-${ev.commit}`}>
                  {/^[0-9a-f]{7,40}$/.test(ev.commit) &&
                  !/[s:]/.test(ev.path) ? (
                    <a
                      href={`${e.sourceUrl}/blob/${ev.commit}/${ev.path}`}
                      className={link}
                    >
                      {ev.path}
                    </a>
                  ) : (
                    <span className="text-text">{ev.path}</span>
                  )}{" "}
                  @ {ev.commit.slice(0, 7)}: &ldquo;{ev.quote}&rdquo;
                </li>
              ))}
            </ul>
            {r.unverified && (
              <p className="text-warning">Not verified: {r.unverified}</p>
            )}
          </div>
        )}
        <details
          className="rounded-card border border-border-strong bg-bg p-4"
          open={Boolean(r)}
        >
          <summary className="min-h-11 cursor-pointer content-center font-bold">
            {r ? "Confirm or change the recommendation" : "Review"}
          </summary>
          <div className="mt-3">
            <ReviewForm
              softwareId={e.id}
              slug={e.slug}
              defaults={defaultsFor(e, r)}
              fromRecommendation={Boolean(r)}
            />
          </div>
        </details>
      </li>
    );
  };

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          Software catalogue
        </h1>
        <p className="text-[15px] text-text-2">
          {entries.length} entries.{" "}
          {first.length === 0
            ? "Nothing is waiting for you."
            : `${first.length} ${first.length === 1 ? "is" : "are"} waiting for you: confirm or change each recommendation.`}{" "}
          The weekly check reads licenses from each project&apos;s files; what
          it cannot settle comes here. Publishing comes with the descriptions.
        </p>
        <p className="text-[14px] text-text-2">
          Pages show a fact only when Robotheca has it; each entry below lists
          what its page leaves out. Not stored for any entry yet:{" "}
          {NOT_STORED_ANYWHERE.join(", ")}.
        </p>
        {first.length > 0 && (
          <section className="flex flex-col gap-4">
            <h2 className="text-[22px] font-extrabold">Waiting for you</h2>
            <ul className="flex flex-col gap-4">{first.map(card)}</ul>
          </section>
        )}
        <section className="flex flex-col gap-4">
          <h2 className="text-[22px] font-extrabold">Every other entry</h2>
          <ul className="flex flex-col gap-4">{rest.map(card)}</ul>
        </section>
      </Container>
    </div>
  );
}
