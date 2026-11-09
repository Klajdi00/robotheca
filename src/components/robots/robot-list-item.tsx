import Link from "next/link";
import { formatCostAmount } from "@/lib/money/format";
import type { RobotSummary } from "@/lib/robots/explore";
import { CATEGORY_LABELS, LEVEL_LABELS } from "@/lib/robots/explore";
import { approxEur, licenseLine, ScoreBar } from "./robot-card";
import { NoPhotoIcon, RobotImage } from "./robot-photo";

// The table view of Explore (?view=list; the redesign's "Table",
// docs/design/Robotheca Explore.dc.html): one row per robot under the
// column heads of TableHead: photo, robot, type, level, buildability, cost.
// Below 768px: photo, name, type and level, then the score and the cost.

export const TABLE_COLUMNS =
  "md:grid-cols-[72px_minmax(0,1.6fr)_minmax(0,1fr)_104px_150px_104px]";

/** The column heads (seen only: each row reads on its own). */
export function TableHead() {
  return (
    <div
      aria-hidden="true"
      className={`hidden gap-x-4 border-b border-border-light py-2.5 text-[12px] font-semibold text-muted-dark md:grid ${TABLE_COLUMNS}`}
    >
      <span>Photo</span>
      <span>Robot</span>
      <span>Type</span>
      <span>Level</span>
      <span>Buildability</span>
      <span className="text-right">Cost</span>
    </div>
  );
}

function Cost({
  robot,
  rateDate,
}: {
  robot: RobotSummary;
  rateDate: string | null;
}) {
  if (!robot.cost)
    return <span className="text-[13px] text-muted-dark">Not stated</span>;
  const approx = approxEur(robot, rateDate);
  return (
    <>
      <span className="block text-[14px] font-bold whitespace-nowrap">
        {robot.cost.partial && "from "}
        {formatCostAmount(
          robot.cost.amount,
          robot.cost.currency,
          robot.cost.min,
          robot.cost.under,
        )}
      </span>
      {approx && (
        <span className="block text-[12px] whitespace-nowrap text-muted-dark">
          {approx}
        </span>
      )}
      {robot.cost.leavesOut && (
        <span className="block text-[12px] font-semibold">
          {robot.cost.leavesOut}
        </span>
      )}
    </>
  );
}

function Score({ score }: { score: number | null }) {
  if (score === null)
    return <span className="text-[13px] text-muted-dark">Not measured</span>;
  return (
    <>
      <ScoreBar score={score} className="max-w-[120px] flex-1" />
      <span className="text-[13px] font-bold">
        <span className="sr-only">Buildability </span>
        {score}
      </span>
    </>
  );
}

export function RobotListItem({
  robot,
  rateDate,
  eager = false,
  partLine,
}: {
  robot: RobotSummary;
  rateDate: string | null;
  eager?: boolean;
  /** A parts search's matching line (partHitText). */
  partLine?: string;
}) {
  const kind = `${CATEGORY_LABELS[robot.category]} · ${LEVEL_LABELS[robot.difficulty]}`;
  return (
    <article
      className={`relative grid grid-cols-[80px_minmax(0,1fr)] items-center gap-x-3 border-b border-border-light py-2.5 text-text-dark hover:bg-panel-2 has-[a:focus-visible]:[outline:2px_solid_var(--color-accent)] has-[a:focus-visible]:[outline-offset:-2px] md:gap-x-4 md:py-2 ${TABLE_COLUMNS}`}
    >
      <div className="relative h-[60px] w-20 overflow-hidden bg-image-bg md:h-[54px] md:w-[72px]">
        {robot.image ? (
          <RobotImage
            src={robot.image.src}
            alt=""
            sizes="80px"
            eager={eager}
            video={robot.image.video}
            render={robot.image.render}
          />
        ) : (
          <span
            className="absolute inset-0 flex items-center justify-center text-muted-dark"
            title={
              robot.filesOn
                ? `Photo on ${robot.filesOn}`
                : robot.photoWithheld
                  ? "Photo on GitHub"
                  : "No photo yet"
            }
          >
            <NoPhotoIcon className="size-7" />
          </span>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="text-[15px] leading-snug font-bold [overflow-wrap:anywhere]">
          <Link
            data-stretched
            href={`/robots/${robot.slug}`}
            // Robot and software pages are ready copies: Next would fetch every
            // card's page in advance (the owner's capacity fix 3, 2026-10-28).
            prefetch={false}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {robot.name}
          </Link>
        </h3>
        <p className="text-[12px] leading-snug text-muted-dark">
          <span className="md:hidden">{kind}</span>
          <span className="hidden md:inline">{licenseLine(robot)}</span>
        </p>
        {partLine && (
          <p className="text-[12px] leading-snug [overflow-wrap:anywhere]">
            <span className="text-muted-dark">Parts list: </span>
            {partLine}
          </p>
        )}
        <div className="mt-1 flex items-center gap-2 md:hidden">
          <Score score={robot.buildability} />
          <span className="ml-auto text-right">
            <Cost robot={robot} rateDate={rateDate} />
          </span>
        </div>
      </div>
      <span className="hidden text-[14px] md:block">
        {CATEGORY_LABELS[robot.category]}
      </span>
      <span className="hidden text-[14px] md:block">
        {LEVEL_LABELS[robot.difficulty]}
      </span>
      <span className="hidden items-center gap-2 md:flex">
        <Score score={robot.buildability} />
      </span>
      <span className="hidden text-right md:block">
        <Cost robot={robot} rateDate={rateDate} />
      </span>
    </article>
  );
}
