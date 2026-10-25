import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { FeaturedForm } from "@/components/admin/featured-form";
import { db } from "@/lib/db";
import { featuredSchedule, MAX_FEATURED } from "@/lib/robots/featured";
import { featuredCandidate, featuredPicks } from "@/lib/robots/featured-store";
import { getUser, isAdmin } from "@/lib/session";
import { moveFeaturedAction, removeFeaturedAction } from "./actions";

export const metadata: Metadata = {
  title: "Featured robots",
  robots: { index: false },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";
const panel = "rounded-panel border border-border bg-panel p-5";
const small =
  "inline-flex min-h-11 items-center rounded-button border border-border-strong px-3 text-[14px] font-semibold hover:bg-panel-2 disabled:opacity-50";
const day = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function Reasons({
  reasons,
  warnings,
}: {
  reasons: string[];
  warnings: string[];
}) {
  return (
    <ul className="flex flex-col gap-1 text-[14px]">
      {reasons.map((r) => (
        <li key={r} className="text-warning">
          ✗ {r}
        </li>
      ))}
      {warnings.map((w) => (
        <li key={w} className="text-text-2">
          ! {w}
        </li>
      ))}
    </ul>
  );
}

// The home page's featured robots (the owner, 2026-10-25): an admin picks
// up to 3, never automatically; one shows each week, in this order. A
// robot that no longer passes a rule is skipped on the home page and says
// why here.
export default async function FeaturedPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; saved?: string }>;
}) {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const { slug, saved } = await searchParams;
  const picks = await featuredPicks(db);
  const now = new Date();
  const passing = picks.filter((p) => p.eligibility.ok);
  const schedule = featuredSchedule(passing, now);
  const wanted = slug
    ?.trim()
    .replace(/^.*\/robots\//, "")
    .replace(/\/.*$/, "");
  const candidate = wanted ? await featuredCandidate(db, wanted) : null;

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <div>
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            Featured robots
          </h1>
          <p className="mt-1 max-w-[70ch] text-[14px] text-text-2">
            Up to {MAX_FEATURED} robots, picked by hand. The home page shows one
            each week in this order; a new week starts on Monday at 00:00 UTC. A
            robot is featured only when its licenses are known, its photo may be
            shown, it has a parts list or build steps, and it is not a weapon or
            a fighting robot.
          </p>
        </div>

        {saved && (
          <p
            role="status"
            className="rounded-card bg-success-bg px-4 py-3 text-[15px] text-success"
          >
            Saved: it is on the home page in its turn.
          </p>
        )}

        <section aria-labelledby="picks-title" className={panel}>
          <h2 id="picks-title" className="text-[19px] font-extrabold">
            The picks ({picks.length} of {MAX_FEATURED})
          </h2>
          {picks.length === 0 ? (
            <p className="mt-2 text-[15px] text-text-2">
              None yet: the home page shows no featured robot.
            </p>
          ) : (
            <ol className="mt-3 flex flex-col gap-4">
              {picks.map((pick, i) => (
                <li
                  key={pick.id}
                  className="flex flex-col gap-2 rounded-card border border-border p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-[16px] font-bold">
                      {pick.position}.{" "}
                      <Link
                        href={`/robots/${pick.robot.slug}`}
                        className={link}
                      >
                        {pick.robot.name}
                      </Link>
                    </p>
                    <p
                      className={
                        pick.eligibility.ok
                          ? "text-[14px] font-semibold text-success"
                          : "text-[14px] font-semibold text-warning"
                      }
                    >
                      {pick.eligibility.ok
                        ? "Passes every rule"
                        : "Skipped on the home page"}
                    </p>
                  </div>
                  {!pick.eligibility.ok && (
                    <Reasons reasons={pick.eligibility.reasons} warnings={[]} />
                  )}
                  <p className="text-[14px] text-text-2">
                    Photo: {pick.photo.path} ({pick.photo.width}×
                    {pick.photo.height}), {pick.photo.license} (
                    {pick.photo.licenseSource}).
                  </p>
                  <p className="text-[14px] text-text-2">
                    What it shows: {pick.photo.alt}
                  </p>
                  <p className="text-[13px] text-muted">
                    Not a weapon: confirmed {day.format(pick.confirmedAt)}
                    {pick.weaponNote ? `. Note: ${pick.weaponNote}` : ""}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <form action={moveFeaturedAction}>
                      <input type="hidden" name="id" value={pick.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button
                        type="submit"
                        disabled={i === 0}
                        className={small}
                      >
                        Move up
                        <span className="sr-only"> {pick.robot.name}</span>
                      </button>
                    </form>
                    <form action={moveFeaturedAction}>
                      <input type="hidden" name="id" value={pick.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button
                        type="submit"
                        disabled={i === picks.length - 1}
                        className={small}
                      >
                        Move down
                        <span className="sr-only"> {pick.robot.name}</span>
                      </button>
                    </form>
                    <form action={removeFeaturedAction}>
                      <input type="hidden" name="id" value={pick.id} />
                      <button type="submit" className={small}>
                        Remove
                        <span className="sr-only"> {pick.robot.name}</span>
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        {schedule.length > 0 && (
          <section aria-labelledby="weeks-title" className={panel}>
            <h2 id="weeks-title" className="text-[19px] font-extrabold">
              The next weeks
            </h2>
            <ul className="mt-2 flex flex-col gap-1 text-[15px]">
              {schedule.map(({ start, pick }, i) => (
                <li key={start.toISOString()}>
                  {i === 0 ? "This week" : `From ${day.format(start)}`}:{" "}
                  {pick.robot.name}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="add-title" className={panel}>
          <h2 id="add-title" className="text-[19px] font-extrabold">
            Feature a robot
          </h2>
          <form method="get" className="mt-3 flex flex-wrap items-end gap-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-[15px] font-bold">Its address or slug</span>
              <input
                name="slug"
                defaultValue={wanted ?? ""}
                placeholder="roboto-origin"
                className="w-72 max-w-full rounded-button border border-border-strong bg-bg px-3 py-2 text-[16px] text-text"
              />
            </label>
            <button type="submit" className={small}>
              Check the rules
            </button>
          </form>

          {wanted && !candidate && (
            <p className="mt-3 text-[15px] text-warning">
              No robot has this address.
            </p>
          )}
          {candidate && (
            <div className="mt-4 flex flex-col gap-4">
              <h3 className="text-[17px] font-bold">
                <Link href={`/robots/${candidate.slug}`} className={link}>
                  {candidate.name}
                </Link>
              </h3>
              {candidate.alreadyPicked ? (
                <p className="text-[15px] text-text-2">
                  It is featured already.
                </p>
              ) : candidate.eligibility.reasons.length > 0 ? (
                <>
                  <p className="text-[15px] font-semibold text-warning">
                    It cannot be featured:
                  </p>
                  <Reasons
                    reasons={candidate.eligibility.reasons}
                    warnings={candidate.eligibility.warnings}
                  />
                </>
              ) : (
                <>
                  <p className="text-[15px] font-semibold text-success">
                    The robot passes the rules
                    {candidate.eligibility.warnings.length > 0
                      ? ", with something to look at:"
                      : ". Now its photo:"}
                  </p>
                  <Reasons
                    reasons={[]}
                    warnings={candidate.eligibility.warnings}
                  />
                  <FeaturedForm
                    slug={candidate.slug}
                    photos={candidate.photos}
                    needsNote={candidate.eligibility.warnings.length > 0}
                    full={picks.length >= MAX_FEATURED}
                  />
                </>
              )}
            </div>
          )}
        </section>
      </Container>
    </div>
  );
}
