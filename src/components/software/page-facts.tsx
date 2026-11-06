import Link from "next/link";
import { External, inlineLink } from "@/components/robots/page-ui";
import { Spec } from "@/components/robots/robot-section";
import { StatusDot } from "@/components/robots/status-dot";
import { STATUS_TONES } from "@/components/software/catalogue/software-card";
import { parametersInWords } from "@/lib/software/hub";
import { DIFFICULTY_NAMES, PLATFORM_NAMES } from "@/lib/software/names";
import {
  entryHref,
  formatDate,
  shortUrl,
  type SoftwarePageData,
  STATUS_NAMES,
  STATUS_RULES,
} from "@/lib/software/public";
import { SideSection, StackedRow } from "./page-side";

// The side facts (item 21) of a
// software or AI model page, the way Hugging Face puts a model's figures
// beside its card (its structure, never its look). Real data only, from
// getSoftwarePage(); a fact shows only when Robotheca has it (the owner,
// 2026-11-06: no "not stored yet" for visitors; /admin lists what is
// missing, missingFacts in lib/software/missing.ts).
// Maintenance (status, newest commit, archived, discontinued, moved, when
// it was checked) moved here from the current page's Maintenance panel.

export function SoftwareFacts({ data }: { data: SoftwarePageData }) {
  const { entry, about, status, successor, discontinued, hub } = data;
  const ai = entry.kind === "AI_MODEL";
  const platform = PLATFORM_NAMES[entry.platform];

  const successorLink =
    successor?.kind === "entry" ? (
      <Link href={entryHref(successor.slug)} className={inlineLink}>
        {successor.name}
      </Link>
    ) : successor?.kind === "url" ? (
      <External href={successor.url} className={inlineLink}>
        {shortUrl(successor.url)}
      </External>
    ) : null;

  return (
    <SideSection id="facts" title="Facts">
      <dl>
        {ai
          ? hub &&
            entry.hubReadAt && (
              <>
                {hub.parameters !== null && (
                  <Spec term="Parameters" stacked>
                    {parametersInWords(hub.parameters)}
                    <span className="block text-[13px] font-normal text-muted">
                      {hub.parameters.toLocaleString("en-GB")}, counted by
                      Hugging Face from the weight files
                    </span>
                  </Spec>
                )}
                <Spec term="Downloads on Hugging Face" stacked>
                  {hub.downloads.toLocaleString("en-GB")}
                  <span className="block text-[13px] font-normal text-muted">
                    in the 30 days before {formatDate(entry.hubReadAt)}
                  </span>
                </Spec>
                <Spec term="Likes on Hugging Face" stacked>
                  {hub.likes.toLocaleString("en-GB")}
                  <span className="block text-[13px] font-normal text-muted">
                    read on {formatDate(entry.hubReadAt)}
                  </span>
                </Spec>
                {hub.gated && (
                  <StackedRow term="Access">
                    <span className="text-text-2">
                      Gated on Hugging Face: downloading the weights needs
                      accepting the creator&apos;s terms there.
                    </span>
                  </StackedRow>
                )}
              </>
            )
          : entry.platform !== "OTHER" &&
            entry.stars !== null &&
            entry.starsAt && (
              <Spec term={`${platform} stars`} stacked>
                {entry.stars.toLocaleString("en-GB")}
                <span className="block text-[13px] font-normal text-muted">
                  read on{" "}
                  {entry.starsAt.toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </Spec>
            )}

        {entry.lastCommitAt && (
          <Spec term={ai ? "Code last updated" : "Last update"} stacked>
            {formatDate(entry.lastCommitAt)}
            <span className="block text-[13px] font-normal text-muted">
              Newest commit
              {entry.defaultBranch && (
                <>
                  {" "}
                  on <span className="font-mono">{entry.defaultBranch}</span>
                </>
              )}
            </span>
          </Spec>
        )}

        {status && (
          <Spec term="Maintenance" stacked>
            <span className="inline-flex items-center gap-2">
              <StatusDot tone={STATUS_TONES[status]} />
              {STATUS_NAMES[status]}
            </span>
            <span className="block text-[13px] font-normal text-muted">
              {STATUS_RULES[status]}
            </span>
          </Spec>
        )}

        {entry.difficulty && (
          <Spec term="Difficulty">{DIFFICULTY_NAMES[entry.difficulty]}</Spec>
        )}

        {about?.hardware && (
          <StackedRow term="Hardware it needs, as the project states it">
            <span className="text-text-2">{about.hardware}</span>
          </StackedRow>
        )}

        {entry.archived && status !== "archived" && (
          <StackedRow term="Archived">
            <span className="text-text-2">
              The repository is archived on {platform} (read-only).
            </span>
          </StackedRow>
        )}
        {discontinued && (
          <StackedRow term="Discontinued">
            <span className="text-text-2">
              {discontinued.date
                ? `Ended on ${formatDate(discontinued.date)}`
                : "Ended by its makers"}
              {discontinued.note ? `: ${discontinued.note}` : "."}
              {discontinued.source && (
                <>
                  {" "}
                  <External href={discontinued.source} className={inlineLink}>
                    Source: {shortUrl(discontinued.source)}
                  </External>
                </>
              )}
            </span>
          </StackedRow>
        )}
        {successor && (
          <StackedRow term="Moved">
            <span className="text-text-2">
              {successorLink ? (
                <>Its successor or new home: {successorLink}.</>
              ) : (
                "Its new home is not on Robotheca yet."
              )}
            </span>
          </StackedRow>
        )}
      </dl>
      {(entry.checkedAt || entry.checkedByHandAt) && (
        <p className="mt-2 text-[13px] text-muted">
          {entry.checkedAt &&
            `Checked on ${platform} on ${formatDate(entry.checkedAt)}.`}
          {entry.checkedAt && entry.checkedByHandAt && " "}
          {entry.checkedByHandAt &&
            `Checked by hand on ${formatDate(entry.checkedByHandAt)}.`}
        </p>
      )}
    </SideSection>
  );
}
