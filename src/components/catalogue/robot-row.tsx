import Link from "next/link";
import type { ReactNode } from "react";
import { SectionHead } from "@/components/home/section-head";
import { licenseLine } from "@/components/robots/robot-card";
import { NoPhoto, RobotImage } from "@/components/robots/robot-photo";
import { cx } from "@/lib/cx";
import { CATEGORY_LABELS, type RobotSummary } from "@/lib/robots/explore";
import type { HomeList } from "@/lib/robots/home-rows";
import { ADDITION_NAMES, type Addition } from "@/lib/whats-new";

// The home page's trending and new robots, as photos (the owner found the
// numbered text lists lifeless, 2026-10-29): "Trending this week" puts the
// first robot large beside the next four; "New" is a row of photos with
// the day each was added. Each tile is a link to its robot page, and says
// what its license allows, as the "Ready to build" cards do (2026-10-30).

const ADDED = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Paris",
});

const rankClass =
  "leading-[0.85] font-extrabold text-accent [font-stretch:62%]";

function Photo({
  robot,
  sizes,
  className,
}: {
  robot: RobotSummary;
  sizes: string;
  className?: string;
}) {
  return (
    <div className={cx("relative overflow-hidden bg-image-bg", className)}>
      {robot.image ? (
        <RobotImage
          src={robot.image.src}
          alt=""
          sizes={sizes}
          video={robot.image.video}
          render={robot.image.render}
          className="transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      ) : (
        <NoPhoto
          className="absolute inset-0"
          message={robot.photoWithheld ? "Photo on GitHub" : undefined}
        />
      )}
    </div>
  );
}

/** The whole tile is clickable through its name. */
function NameLink({ robot }: { robot: RobotSummary }) {
  return (
    <Link
      data-stretched
      href={`/robots/${robot.slug}`}
      // Robot pages are ready copies (capacity fix 3): no prefetch.
      prefetch={false}
      className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
    >
      {robot.name}
    </Link>
  );
}

/** "Open source · free files", "No license yet"… (licenseLine). */
function License({ robot }: { robot: RobotSummary }) {
  return (
    <p className="text-[12px] font-semibold text-muted-dark">
      {licenseLine(robot)}
    </p>
  );
}

const tileClass =
  "group relative min-w-0 flex-col has-[a:focus-visible]:[outline:2px_solid_var(--color-accent)] has-[a:focus-visible]:[outline-offset:4px]";

export function TrendingBlock({ list }: { list: HomeList }) {
  const titleId = `home-${list.id}`;
  return (
    <section aria-labelledby={titleId}>
      <SectionHead id={titleId} title={list.title} />
      {/* The first robot spans two columns on wide screens, and two rows
          when the others fill a second one. */}
      <ol className="mt-5 grid grid-cols-2 gap-x-5 gap-y-7 min-[900px]:grid-cols-4">
        {list.robots.map((robot, i) =>
          i === 0 ? (
            <li
              key={robot.slug}
              className={cx(
                tileClass,
                "col-span-2 flex min-[900px]:pr-3",
                list.robots.length > 3 && "min-[900px]:row-span-2",
              )}
            >
              <Photo
                robot={robot}
                sizes="(max-width: 900px) 100vw, 640px"
                className="aspect-[4/3] min-[900px]:aspect-auto min-[900px]:min-h-[280px] min-[900px]:flex-1"
              />
              <div className="mt-3 flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={cx(rankClass, "text-[52px]")}
                >
                  1
                </span>
                <div className="min-w-0">
                  <License robot={robot} />
                  <h3 className="mt-1 text-[22px] leading-tight font-extrabold tracking-[-0.01em] [overflow-wrap:anywhere] group-hover:text-link-hover">
                    <NameLink robot={robot} />
                  </h3>
                  <p className="mt-0.5 text-[14px] text-muted-dark">
                    {CATEGORY_LABELS[robot.category]}
                  </p>
                  {robot.summary && (
                    <p className="mt-1.5 line-clamp-3 text-[15px] leading-[1.45] text-pretty">
                      {robot.summary}
                    </p>
                  )}
                </div>
              </div>
            </li>
          ) : (
            <li key={robot.slug} className={cx(tileClass, "flex")}>
              <Photo
                robot={robot}
                sizes="(max-width: 900px) 50vw, 300px"
                className="aspect-[4/3]"
              />
              <div className="mt-2.5 flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className={cx(rankClass, "text-[34px]")}
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <License robot={robot} />
                  <h3 className="mt-1 text-[16px] leading-tight font-bold [overflow-wrap:anywhere] group-hover:text-link-hover">
                    <NameLink robot={robot} />
                  </h3>
                  <p className="mt-0.5 text-[13px] text-muted-dark">
                    {CATEGORY_LABELS[robot.category]}
                  </p>
                </div>
              </div>
            </li>
          ),
        )}
      </ol>
      <p className="mt-4 text-[12px] leading-normal text-muted-dark">
        {list.note}
      </p>
    </section>
  );
}

/** Which new robots show at each width: 2 by 2 on phones, 3, then 5. */
function newTileClass(i: number): string {
  if (i < 3) return "flex";
  if (i < 4) return "flex min-[600px]:hidden min-[900px]:flex";
  return "hidden min-[900px]:flex";
}

export function NewRow({ list, aside }: { list: HomeList; aside?: ReactNode }) {
  const titleId = `home-${list.id}`;
  return (
    <section aria-labelledby={titleId}>
      <SectionHead id={titleId} title={list.title} aside={aside} />
      <ul className="mt-5 grid grid-cols-2 gap-x-5 gap-y-7 min-[600px]:grid-cols-3 min-[900px]:grid-cols-5">
        {list.robots.map((robot, i) => (
          <li key={robot.slug} className={cx(tileClass, newTileClass(i))}>
            <Photo
              robot={robot}
              sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 260px"
              className="aspect-[4/3]"
            />
            <div className="mt-2.5">
              <License robot={robot} />
            </div>
            <h3 className="mt-1 text-[16px] leading-tight font-bold [overflow-wrap:anywhere] group-hover:text-link-hover">
              <NameLink robot={robot} />
            </h3>
            <p className="mt-0.5 text-[13px] text-muted-dark">
              {CATEGORY_LABELS[robot.category]} · Added{" "}
              <time dateTime={robot.createdAt.toISOString()}>
                {ADDED.format(robot.createdAt)}
              </time>
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[12px] leading-normal text-muted-dark">
        {list.note}
      </p>
    </section>
  );
}

/**
 * "New on Robotheca" (the owner, 2026-11-06, item 4a), right under the
 * home page's top section: the newest robots with a real photo first, then
 * the newest software and AI models (lib/whats-new.ts), each with the day
 * it was added. A software tile shows its summary where a robot shows its
 * photo.
 */
export function NewAdditionsRow({
  items,
  aside,
}: {
  items: Addition[];
  aside?: ReactNode;
}) {
  const titleId = "home-new-on-robotheca";
  return (
    <section aria-labelledby={titleId}>
      <SectionHead id={titleId} title="New on Robotheca" aside={aside} />
      <ul className="mt-5 grid grid-cols-2 gap-x-5 gap-y-7 min-[600px]:grid-cols-3 min-[900px]:grid-cols-5">
        {items.map((item, i) => (
          <li
            key={`${item.kind}:${item.slug}`}
            className={cx(tileClass, additionTileClass(i))}
          >
            {item.robot ? (
              <Photo
                robot={item.robot}
                sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 260px"
                className="aspect-[4/3]"
              />
            ) : (
              <div className="flex aspect-[4/3] items-end bg-panel-2 p-3">
                <p className="line-clamp-4 text-[13px] leading-snug text-text-2">
                  {item.summary}
                </p>
              </div>
            )}
            <p className="mt-2.5 text-[12px] font-semibold text-muted-dark">
              {item.robot
                ? licenseLine(item.robot)
                : `${ADDITION_NAMES[item.kind]} · ${item.detail}`}
            </p>
            <h3 className="mt-1 text-[16px] leading-tight font-bold [overflow-wrap:anywhere] group-hover:text-link-hover">
              <Link
                data-stretched
                href={item.href}
                prefetch={false}
                className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
              >
                {item.name}
              </Link>
            </h3>
            <p className="mt-0.5 text-[13px] text-muted-dark">
              {item.robot ? `${CATEGORY_LABELS[item.robot.category]} · ` : ""}
              Added{" "}
              <time dateTime={item.addedAt.toISOString()}>
                {ADDED.format(item.addedAt)}
              </time>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Which additions show at each width: 4 on phones, 6, then 10. */
function additionTileClass(i: number): string {
  if (i < 4) return "flex";
  if (i < 6) return "hidden min-[600px]:flex";
  return "hidden min-[900px]:flex";
}
