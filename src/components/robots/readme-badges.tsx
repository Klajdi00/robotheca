import { panel } from "@/components/robots/page-ui";
import { siteUrl } from "@/lib/site";

// "Add a badge to your README" (docs/RELIABILITY_PLAN.md, step A3): the two
// badges and the Markdown a creator pastes, linking back to this page. No
// script: the snippet is selected with one click (select-all).
export function ReadmeBadges({ slug }: { slug: string }) {
  const page = `${siteUrl}/robots/${slug}`;
  const snippet = [
    `[![Listed on Robotheca](${page}/badge.svg)](${page})`,
    `[![Robotheca buildability](${page}/score.svg)](${page})`,
  ].join("\n");
  return (
    <section aria-labelledby="badges-title" className={panel}>
      <details>
        <summary className="flex min-h-11 cursor-pointer items-center">
          <h2 id="badges-title" className="text-[16px] font-extrabold">
            Add a badge to your README
          </h2>
        </summary>
        <p className="mb-3 text-[13px] text-muted">
          For the creator: two badges that link back here. The second always
          shows this page&apos;s current label and score.
        </p>
        <div className="mb-3 flex flex-wrap gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- our own SVG badges */}
          <img
            src={`/robots/${slug}/badge.svg`}
            alt="Listed on Robotheca"
            height={20}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- our own SVG badges */}
          <img
            src={`/robots/${slug}/score.svg`}
            alt="Robotheca buildability"
            height={20}
          />
        </div>
        <p id="badges-snippet-title" className="mb-1 text-[13px] text-muted">
          Markdown (one click selects it)
        </p>
        <pre
          aria-labelledby="badges-snippet-title"
          className="overflow-x-auto rounded-lg border border-border bg-panel-2 p-3 font-mono text-[12px] break-all whitespace-pre-wrap select-all"
        >
          {snippet}
        </pre>
      </details>
    </section>
  );
}
