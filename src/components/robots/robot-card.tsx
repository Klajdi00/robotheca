import Link from "next/link";
import type { RobotSummary } from "@/lib/robots/explore";
import { LABEL_NAMES, LEVEL_LABELS } from "@/lib/robots/explore";
import { CategoryPill } from "./category-pill";
import { scoreLabel } from "@/lib/score/buildability";
import { Price } from "./price";
import { NoPhoto, RobotImage } from "./robot-photo";

// Robot card (docs/DESIGN.md): image area on a neutral background with the
// category pill, name, two-line summary, level and cost. No ratings.

export function RobotCard({
  robot,
  rateDate,
  headingLevel = 3,
}: {
  robot: RobotSummary;
  rateDate: string | null;
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article className="relative flex flex-col overflow-hidden rounded-card border border-border-light bg-card-light text-text-dark transition-shadow hover:shadow-md has-[a:focus-visible]:[outline:2px_solid_var(--color-accent)] has-[a:focus-visible]:[outline-offset:2px]">
      <div className="relative h-32 bg-image-bg">
        {robot.image ? (
          <RobotImage
            src={robot.image.src}
            alt=""
            sizes="(max-width: 640px) 50vw, 240px"
          />
        ) : (
          <NoPhoto className="absolute inset-0" />
        )}
        <CategoryPill
          category={robot.category}
          className="absolute bottom-2 left-2"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <Heading className="text-[16px] font-bold">
          {/* The whole card is clickable through this link. */}
          <Link
            data-stretched
            href={`/robots/${robot.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {robot.name}
          </Link>
        </Heading>
        <p className="line-clamp-2 text-[13px] leading-snug text-muted-dark">
          {robot.summary}
        </p>
        {(robot.labels.length > 0 || robot.noLicense) && (
          <ul aria-label="Labels" className="flex flex-wrap gap-1.5">
            {robot.labels
              .filter((l) => LABEL_NAMES[l])
              .map((l) => (
                <li
                  key={l}
                  className="rounded-chip bg-band px-2 py-0.5 text-[12px] font-semibold text-text-dark"
                >
                  {LABEL_NAMES[l]}
                </li>
              ))}
            {robot.noLicense && (
              <li className="rounded-chip bg-band px-2 py-0.5 text-[12px] font-semibold text-text-dark">
                No license
              </li>
            )}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-2 text-[13px]">
          <span className="text-muted-dark">
            {LEVEL_LABELS[robot.difficulty]}
            {robot.buildability !== null && (
              <span className="block">
                Buildability{" "}
                <span className="font-semibold text-text-dark">
                  {robot.buildability}
                </span>
                <span className="block text-text-dark">
                  {scoreLabel(robot.buildability, {
                    noLicense: robot.noLicense,
                    unfinished: robot.unfinished,
                  })}
                </span>
              </span>
            )}
          </span>
          {robot.cost ? (
            <Price
              amount={robot.cost.amount}
              currency={robot.cost.currency}
              eur={robot.costEur}
              rateDate={rateDate}
              tone="light"
              className="justify-end text-right font-bold"
            />
          ) : (
            <span className="text-muted-dark">Cost not stated</span>
          )}
        </div>
      </div>
    </article>
  );
}
