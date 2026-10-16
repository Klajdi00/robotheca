import Link from "next/link";
import { RobotCard } from "@/components/robots/robot-card";
import { SoftwareCard } from "@/components/software/catalogue/software-card";
import { Icon } from "@/components/ui/icon";
import type { HomeRow } from "@/lib/robots/home-rows";

// A home page row (docs/CATALOGUE_REDESIGN.md): at most 8 cards that
// scroll sideways with snapping, so it shows that the row goes on.
// "See all" comes before the cards; every card is a real link, so Tab
// moves through the row and scrolls it (no focus trap).

export function RobotRow({
  row,
  rateDate,
  eager = 0,
}: {
  row: HomeRow;
  rateDate: string | null;
  /** How many photos load first (the first row only). */
  eager?: number;
}) {
  const titleId = `row-${row.id}`;
  return (
    <section aria-labelledby={titleId}>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2
            id={titleId}
            className="text-[21px] leading-tight font-extrabold sm:text-[23px]"
          >
            {row.title}
          </h2>
          <p className="mt-1 font-mono text-[12px] text-muted-dark">
            {row.note}
          </p>
        </div>
        {row.href && (
          <Link
            href={row.href}
            className="inline-flex min-h-11 flex-none items-center gap-1.5 text-[15px] font-semibold text-link-light underline-offset-4 hover:underline"
          >
            See all<span className="sr-only"> {row.title}</span>
            <Icon name="arrowRight" className="size-4" />
          </Link>
        )}
      </div>
      <ul className="-mx-4 mt-2 grid snap-x snap-mandatory [scroll-padding-inline:1rem] auto-cols-[158px] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain px-4 pt-1.5 pb-4 sm:-mx-10 sm:[scroll-padding-inline:2.5rem] sm:auto-cols-[220px] sm:gap-4 sm:px-10">
        {(
          row.items ??
          row.robots.map((robot) => ({ kind: "robot" as const, robot }))
        ).map((item, i) =>
          item.kind === "robot" ? (
            <li key={`robot-${item.robot.slug}`} className="flex snap-start">
              <RobotCard
                robot={item.robot}
                rateDate={rateDate}
                eager={i < eager}
              />
            </li>
          ) : (
            <li key={`software-${item.entry.slug}`} className="flex snap-start">
              <SoftwareCard entry={item.entry} />
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
