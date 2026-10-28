import Link from "next/link";
import type { RobotSummary } from "@/lib/robots/explore";
import { buildLabel, LEVEL_LABELS } from "@/lib/robots/explore";
import { CategoryPill } from "./category-pill";
import { PriceLines } from "./price";
import { LabelChips, robotLabels } from "./robot-card";
import { NoPhotoIcon, RobotImage } from "./robot-photo";
import { StatusDot, statusTone } from "./status-dot";

// The compact list view of Explore (?view=list): one line per robot, three
// times denser than the grid (docs/CATALOGUE_REDESIGN.md). On phones: photo,
// name and cost first, the rest below.

export function RobotListItem({
  robot,
  rateDate,
  eager = false,
}: {
  robot: RobotSummary;
  rateDate: string | null;
  eager?: boolean;
}) {
  const label = buildLabel(robot);
  return (
    <article className="relative grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-3 py-3 text-text-dark hover:bg-bg-light has-[a:focus-visible]:[outline:2px_solid_var(--color-accent)] has-[a:focus-visible]:[outline-offset:-2px] sm:grid-cols-[80px_minmax(0,1fr)_minmax(0,300px)_120px] sm:gap-x-4 sm:px-4">
      <div className="relative row-span-2 h-14 overflow-hidden rounded-button border border-border-light bg-image-bg sm:row-span-1 sm:h-[60px]">
        {robot.image ? (
          <RobotImage
            src={robot.image.src}
            alt=""
            sizes="80px"
            eager={eager}
            video={robot.image.video}
          />
        ) : (
          <span
            className="absolute inset-0 flex items-center justify-center blueprint-light text-muted-dark"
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
        <h3 className="text-[16px] leading-snug font-bold">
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
        <p className="line-clamp-1 text-[13px] text-muted-dark">
          {robot.summary}
        </p>
      </div>
      <div className="col-start-2 col-end-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[12px] text-muted-dark sm:col-start-3 sm:col-end-4">
        <CategoryPill category={robot.category} className="font-sans" />
        <span>{LEVEL_LABELS[robot.difficulty]}</span>
        {robot.buildability !== null && (
          <span className="inline-flex items-center gap-1.5">
            {label && <StatusDot tone={statusTone(label)} />}
            <span>
              <span className="sr-only">Buildability </span>
              <span className="text-text-dark">{robot.buildability}</span>
              /100
              {label && <span className="font-sans"> · {label}</span>}
            </span>
          </span>
        )}
        <LabelChips labels={robotLabels(robot)} className="font-sans" />
      </div>
      <div className="col-start-3 row-start-1 text-right text-[14px] font-bold sm:col-start-4">
        {robot.cost ? (
          <PriceLines
            amount={robot.cost.amount}
            currency={robot.cost.currency}
            eur={robot.costEur}
            from={robot.cost.partial}
            min={robot.cost.min}
            under={robot.cost.under}
            rateDate={rateDate}
          />
        ) : (
          <span className="text-[13px] font-normal text-muted-dark">
            Cost not stated
          </span>
        )}
      </div>
    </article>
  );
}
