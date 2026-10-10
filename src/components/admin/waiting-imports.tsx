import Link from "next/link";
import { publishStartedAction, skipStartedAction } from "@/app/admin/actions";
import type { Analysis } from "@/lib/import/analyse";
import { type Draft, suggestionBlockers } from "@/lib/import/draft";
import { CATEGORY_LABELS, LEVEL_LABELS } from "@/lib/robots/explore";

// /admin/survey's top: Robotheca's started imports, each with its card's
// main fields to check and one button to publish it (the owner, 2026-10-10:
// the four-page path through the import card and the review list was too
// long to find). Other details read from the README stay as they are.

export interface WaitingImport {
  candidateId: string;
  jobId: string;
  name: string;
  url: string;
  draft: Draft;
  analysis: Analysis | null;
}

const field =
  "min-h-11 w-full rounded-input border border-border-strong bg-bg px-3 py-2 text-[15px] text-text";
const button =
  "inline-flex h-11 items-center rounded-button px-4 font-semibold disabled:opacity-60";

function licenseText(draft: Draft): string {
  const { hardware, software } = draft.license ?? {};
  if (!hardware || !software) return "license unclear";
  if (hardware === "NONE" && software === "NONE") return "No license";
  return hardware === software ? hardware : `${hardware} + ${software}`;
}

export function WaitingImports({ items }: { items: WaitingImport[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="waiting-title" className="flex flex-col gap-3">
      <h2 id="waiting-title" className="text-[24px] font-extrabold">
        Waiting for you ({items.length})
      </h2>
      <p className="max-w-[75ch] text-[15px] text-text-2">
        Check the name, summary, category and level, then publish. The other
        details read from the README (tools, hours, steps) are kept as they are:
        &ldquo;Full card&rdquo; shows them all.
      </p>
      <ul className="flex flex-col gap-3">
        {items.map((item) => {
          const blocked =
            item.analysis &&
            suggestionBlockers(item.analysis, { allowNoLicense: true }).length >
              0;
          const id = `w-${item.jobId}`;
          return (
            <li
              key={item.jobId}
              className="rounded-card border border-border bg-panel p-4"
            >
              <form
                action={publishStartedAction}
                aria-labelledby={`${id}-title`}
                className="grid gap-3 sm:grid-cols-2"
              >
                <input type="hidden" name="job" value={item.jobId} />
                <input type="hidden" name="id" value={item.candidateId} />
                <div className="sm:col-span-2">
                  <h3 id={`${id}-title`} className="font-bold">
                    {item.name}
                  </h3>
                  <p className="text-[13px] text-muted">
                    <span className="font-mono">
                      {item.url.replace("https://", "")}
                    </span>{" "}
                    · {licenseText(item.draft)}
                  </p>
                </div>
                <label className="flex flex-col gap-1 text-[14px] font-semibold">
                  Name
                  <input
                    name="name"
                    defaultValue={item.draft.name ?? ""}
                    required
                    maxLength={120}
                    className={field}
                  />
                </label>
                <label className="flex flex-col gap-1 text-[14px] font-semibold">
                  Category
                  <select
                    name="category"
                    defaultValue={item.draft.category ?? ""}
                    required
                    className={field}
                  >
                    <option value="">Choose a category</option>
                    {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[14px] font-semibold sm:col-span-2">
                  Summary
                  <textarea
                    name="summary"
                    defaultValue={item.draft.summary ?? ""}
                    required
                    maxLength={200}
                    rows={2}
                    className={field}
                  />
                </label>
                <label className="flex flex-col gap-1 text-[14px] font-semibold">
                  Level
                  <select
                    name="difficulty"
                    defaultValue={item.draft.difficulty ?? ""}
                    required
                    className={field}
                  >
                    <option value="">Choose a level</option>
                    {Object.entries(LEVEL_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="flex flex-wrap items-end gap-3">
                  {blocked ? (
                    <p role="note" className="text-[14px] text-warning">
                      The license is unclear: it can&apos;t be published yet.
                    </p>
                  ) : (
                    <button
                      type="submit"
                      className={`${button} bg-accent text-white hover:brightness-110`}
                    >
                      Publish
                    </button>
                  )}
                  <button
                    type="submit"
                    formAction={skipStartedAction}
                    formNoValidate
                    className={`${button} border border-border-strong hover:bg-panel-2`}
                  >
                    Skip
                  </button>
                  <Link
                    href={`/import/${item.jobId}`}
                    className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-link-hover"
                  >
                    Full card
                  </Link>
                </div>
              </form>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
