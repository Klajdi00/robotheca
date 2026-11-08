import { CopyButton } from "@/components/software/copy-button";
import { listedBadgeMarkdown } from "@/lib/creators/badge";
import type { WeekViews } from "@/lib/creators/visits";

// What a creator gets on their robot's manage page (track A, item 4): the
// "Listed on Robotheca" badge to copy, and the page's views per week, from
// the nightly count (counts only: no personal data, no cookie).

const section =
  "flex flex-col gap-2 rounded-card border border-border bg-panel p-5";

const weekDay = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function BadgeSection({ slug }: { slug: string }) {
  const markdown = listedBadgeMarkdown(slug);
  return (
    <section aria-labelledby="badge-title" className={section}>
      <h2 id="badge-title" className="text-[19px] font-extrabold">
        Add the badge to your README
      </h2>
      <p className="text-[15px] text-text-2">
        It says your robot is listed on Robotheca and links to its page. Text
        only, no logo.
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- our own SVG badge */}
      <img
        src={`/robots/${slug}/badge.svg`}
        alt="Listed on Robotheca"
        height={20}
        className="self-start"
      />
      <pre
        tabIndex={0}
        className="relative max-w-full overflow-x-auto border border-border bg-panel-2 p-3 font-mono text-[13px] whitespace-pre text-text-2"
      >
        <code>{markdown}</code>
      </pre>
      <div>
        <CopyButton
          text={markdown}
          label="Copy the Markdown"
          hiddenLabel="of the badge"
        />
      </div>
    </section>
  );
}

export function VisitsSection({ weeks }: { weeks: WeekViews[] }) {
  return (
    <section aria-labelledby="visits-title" className={section}>
      <h2 id="visits-title" className="text-[19px] font-extrabold">
        Visits to your robot&apos;s page
      </h2>
      {weeks.length === 0 ? (
        <p className="text-[15px] text-text-2">
          No figures yet. Robotheca counts each day&apos;s visits the next
          night; the first week shows here once a day has been counted.
        </p>
      ) : (
        <>
          <table className="w-full max-w-[480px] border-collapse text-[15px]">
            <caption className="sr-only">Page views per week</caption>
            <thead>
              <tr className="border-b border-border text-left text-[13px] text-muted">
                <th scope="col" className="py-2 font-semibold">
                  Week
                </th>
                <th scope="col" className="py-2 text-right font-semibold">
                  Page views
                </th>
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr
                  key={week.start.toISOString()}
                  className="border-b border-border"
                >
                  <th scope="row" className="py-2 text-left font-normal">
                    {weekLabel(week)}
                  </th>
                  <td className="py-2 text-right font-semibold tabular-nums">
                    {week.views.toLocaleString("en")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[14px] text-muted">
            Views of the robot&apos;s page itself, counted each night from the
            server&apos;s logs: numbers only, nothing about the visitors. Search
            engines and other bots are left out, and so are visitors who ask not
            to be tracked.
          </p>
        </>
      )}
    </section>
  );
}

function weekLabel(week: WeekViews): string {
  const from = `Week of ${weekDay.format(week.start)}`;
  if (week.current) {
    return `${from} (so far, ${week.countedDays} ${week.countedDays === 1 ? "day" : "days"} counted)`;
  }
  return week.countedDays < 7
    ? `${from} (${week.countedDays} of 7 days counted)`
    : from;
}
