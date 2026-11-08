import {
  addOrderLinkAction,
  adminEditAction,
  removeOrderLinkAction,
} from "@/app/robots/[slug]/manage/actions";
import type { RelatedRepo } from "@/lib/robots/admin-edit";
import { CATEGORY_LABELS, LEVEL_LABELS } from "@/lib/robots/explore";
import {
  MAKER_NAMES,
  MAX_ORDER_LINKS,
  type OrderLink,
  projectName,
} from "@/lib/robots/order-links";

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
            One per line: https://github.com/owner/repo, or the robot&apos;s
            page on OSHWHub or MakerWorld | a short note (for example
            &ldquo;variant&rdquo; or &ldquo;main repository: code and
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

const linkText =
  "break-all text-link underline underline-offset-4 hover:text-link-hover";
const secondary =
  "inline-flex h-11 flex-none items-center rounded-button border border-border-strong px-4 font-semibold hover:bg-panel-2";

/**
 * "Order this board" (public beta step 6, 2026-10-14): the creator's own
 * PCBWay or Elecrow projects linked from the robot page. For any robot,
 * claimed or not; the creator links theirs in their repository.
 */
export function AdminOrderLinksForm({
  slug,
  links,
}: {
  slug: string;
  /** readOrderLinks(robot.orderLinks), refusals included. */
  links: OrderLink[];
}) {
  const shown = links.filter((l) => !l.refused);
  const refused = links.filter((l) => l.refused);
  return (
    <section
      aria-labelledby="order-links-title"
      className="flex w-full max-w-3xl flex-col gap-3 rounded-card border border-border bg-panel p-5"
    >
      <h2 id="order-links-title" className="text-[19px] font-extrabold">
        Order this board
      </h2>
      <p className="text-[15px] text-text-2">
        A link to the creator&apos;s own project on PCBWay (Shared Projects) or
        Elecrow (Project Community): the maker pays its author a share of each
        order. Never add a project someone else shared: their share would go to
        them. Links found in the README or robotheca.yaml come back with each
        refresh; removing one refuses it for good. The robot page shows them
        only when the licenses allow commercial use.
      </p>

      {shown.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {shown.map((link) => (
            <li
              key={link.url}
              className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border p-3"
            >
              <div className="min-w-0 text-[14px]">
                <a
                  href={link.url}
                  rel="noopener noreferrer"
                  target="_blank"
                  className={linkText}
                >
                  {MAKER_NAMES[link.maker]}: {projectName(link)}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <span className="block text-muted">
                  {link.source === "repository"
                    ? `Found in ${link.foundIn ?? "the repository"}`
                    : "Added by an admin who checked the author"}
                  {link.checkedAt && `, ${link.checkedAt.slice(0, 10)}`}
                </span>
              </div>
              <form action={removeOrderLinkAction.bind(null, slug, link.url)}>
                <button type="submit" className={secondary}>
                  {link.source === "repository" ? "Refuse" : "Remove"}
                  <span className="sr-only">
                    {" "}
                    {MAKER_NAMES[link.maker]} project {projectName(link)}
                  </span>
                </button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-card border border-dashed border-border-strong p-4 text-[15px] text-text-2">
          No PCBWay or Elecrow project is linked to this robot.
        </p>
      )}

      {shown.length < MAX_ORDER_LINKS && (
        <form
          action={addOrderLinkAction.bind(null, slug)}
          className="flex flex-col gap-3"
        >
          <label className="flex flex-col gap-1 text-[14px] font-semibold">
            Project page
            <input
              name="url"
              type="url"
              required
              maxLength={400}
              placeholder="https://www.pcbway.com/project/shareproject/….html"
              aria-describedby="order-link-help"
              className={`${field} font-mono`}
            />
            <span id="order-link-help" className="font-normal text-muted">
              A project page only:
              pcbway.com/project/shareproject/&lt;name&gt;.html or
              elecrow.com/sharepj/&lt;name&gt;-&lt;number&gt;.html. Profiles,
              lists and sponsor pages are refused; anything after
              &ldquo;?&rdquo; is removed.
            </span>
          </label>
          <label className="flex min-h-11 items-start gap-3 text-[15px]">
            <input
              type="checkbox"
              name="creatorChecked"
              value="yes"
              required
              className="mt-1 size-5 flex-none accent-accent"
            />
            <span>
              I checked that the author of this project on PCBWay/Elecrow is the
              robot&apos;s creator.
            </span>
          </label>
          <div>
            <button
              type="submit"
              className="inline-flex h-11 items-center rounded-button bg-accent px-4 font-semibold text-white hover:brightness-110"
            >
              Add the link
            </button>
          </div>
        </form>
      )}

      {refused.length > 0 && (
        <>
          <h3 className="mt-2 text-[15px] font-bold">Refused</h3>
          <p className="text-[14px] text-muted">
            Never shown, and not taken from the repository again.
          </p>
          <ul className="flex flex-col gap-2">
            {refused.map((link) => (
              <li
                key={link.url}
                className="flex flex-wrap items-center justify-between gap-2 text-[14px]"
              >
                <span className="min-w-0 break-all">{link.url}</span>
                <form action={removeOrderLinkAction.bind(null, slug, link.url)}>
                  <button type="submit" className={secondary}>
                    Lift the refusal
                    <span className="sr-only">
                      {" "}
                      for {MAKER_NAMES[link.maker]} project {projectName(link)}
                    </span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
