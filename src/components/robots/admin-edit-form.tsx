import { adminEditAction } from "@/app/robots/[slug]/manage/actions";
import type { RelatedRepo } from "@/lib/robots/admin-edit";
import { CATEGORY_LABELS, LEVEL_LABELS } from "@/lib/robots/explore";

// The editor's corrections to a robot Robotheca suggested (2026-10-10):
// name, summary, category, level and the robot's other repositories.

const field =
  "min-h-11 w-full rounded-input border border-border-strong bg-bg px-3 py-2 text-[15px] text-text";

export function AdminEditForm({
  slug,
  robot,
}: {
  slug: string;
  robot: {
    name: string;
    summary: string;
    category: string;
    difficulty: string;
    relatedRepos: RelatedRepo[];
    origin: string | null;
  };
}) {
  return (
    <section
      aria-labelledby="admin-edit-title"
      className="flex w-full max-w-3xl flex-col gap-3 rounded-card border border-border bg-panel p-5"
    >
      <h2 id="admin-edit-title" className="text-[19px] font-extrabold">
        Correct it
      </h2>
      <p className="text-[15px] text-text-2">
        Robotheca suggested this robot and its creator has not claimed it, so an
        editor can correct its card. Licenses and files stay as read from the
        repository.
      </p>
      <form
        action={adminEditAction.bind(null, slug)}
        className="grid gap-3 sm:grid-cols-2"
      >
        <label className="flex flex-col gap-1 text-[14px] font-semibold">
          Name
          <input
            name="name"
            defaultValue={robot.name}
            required
            maxLength={80}
            className={field}
          />
        </label>
        <label className="flex flex-col gap-1 text-[14px] font-semibold">
          Category
          <select
            name="category"
            defaultValue={robot.category}
            required
            className={field}
          >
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
            defaultValue={robot.summary}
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
            defaultValue={robot.difficulty}
            required
            className={field}
          >
            {Object.entries(LEVEL_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[14px] font-semibold">
          Origin
          <input
            name="origin"
            defaultValue={robot.origin ?? ""}
            maxLength={2}
            pattern="[A-Za-z]{2}"
            placeholder="e.g. CN"
            aria-describedby="origin-help"
            className={`${field} uppercase`}
          />
          <span id="origin-help" className="font-normal text-muted">
            Where the project was published: its platform or its
            organisation&apos;s country (two letters). Never guessed for a
            person; leave empty if unknown.
          </span>
        </label>
        <label className="flex flex-col gap-1 text-[14px] font-semibold sm:col-span-2">
          Other repositories of this robot
          <textarea
            name="related"
            defaultValue={robot.relatedRepos
              .map((r) => (r.note ? `${r.url} | ${r.note}` : r.url))
              .join("\n")}
            rows={2}
            className={`${field} font-mono`}
            aria-describedby="related-help"
          />
          <span id="related-help" className="font-normal text-muted">
            One per line: https://github.com/owner/repo | a short note (for
            example &ldquo;variant&rdquo; or &ldquo;main repository: code and
            documentation&rdquo;).
          </span>
        </label>
        <div>
          <button
            type="submit"
            className="inline-flex h-11 items-center rounded-button bg-accent px-4 font-semibold text-white hover:brightness-110"
          >
            Save
          </button>
        </div>
      </form>
    </section>
  );
}
