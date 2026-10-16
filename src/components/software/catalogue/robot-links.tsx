import { External, inlineLink } from "@/components/robots/page-ui";
import { RobotCard } from "@/components/robots/robot-card";
import type { RobotSummary } from "@/lib/robots/explore";
import type { RobotLink } from "@/lib/software/public";

// The robots on Robotheca linked to an entry (docs/SOFTWARE_PLAN.md,
// "Software and robots"), as robot cards with how each link was found
// ("Stated by the creator in robot.yaml", "Found by Robotheca in …",
// "Linked by Robotheca") or, for robots that can run it, the editor's
// reason. Only public robots: the links come from publicRobots() and the
// cards from the public robot list.

export function RobotLinks({
  links,
  robots,
  rateDate,
}: {
  links: RobotLink[];
  /** Every public robot, by slug. */
  robots: Map<string, RobotSummary>;
  rateDate: string | null;
}) {
  const shown = links.filter((l) => robots.has(l.slug));
  if (shown.length === 0) return null;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] sm:gap-4">
      {shown.map((link) => (
        <li key={link.slug} className="flex flex-col gap-2">
          <div className="flex flex-1">
            <RobotCard robot={robots.get(link.slug)!} rateDate={rateDate} />
          </div>
          <p className="text-[13px] leading-snug text-text-2">
            {link.relation === "CAN_RUN" && link.reason ? (
              link.reason
            ) : link.evidence ? (
              <>
                Found by Robotheca in{" "}
                {link.evidence.href ? (
                  <External
                    href={link.evidence.href}
                    className={`font-mono break-all ${inlineLink}`}
                  >
                    {link.evidence.path}
                  </External>
                ) : (
                  <span className="font-mono break-all">
                    {link.evidence.path}
                  </span>
                )}
              </>
            ) : (
              link.how
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** How many of the links have a public robot card to show. */
export function shownCount(
  links: RobotLink[],
  robots: Map<string, RobotSummary>,
): number {
  return links.filter((l) => robots.has(l.slug)).length;
}
