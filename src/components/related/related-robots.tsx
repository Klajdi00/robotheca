import Link from "next/link";
import type { RobotCategory } from "@/lib/robot-yaml";
import type { Related } from "@/lib/related/pick";
import { CATEGORY_LABELS } from "@/lib/robots/explore";

// "Related robots" on a robot page (track A, B13): robots that share its
// software framework or a main part, each with the reason in words. Shown
// only when there is at least one; the same-type row below is another
// thing ("Other arms").

export function RelatedRobots({ robots }: { robots: Related[] }) {
  if (robots.length === 0) return null;
  return (
    <section aria-labelledby="related-title">
      <div className="border-b-2 border-text pb-2.5">
        <h2
          id="related-title"
          className="text-[clamp(22px,2vw,26px)] leading-[1.2] font-extrabold tracking-[-0.02em]"
        >
          Related robots
        </h2>
      </div>
      <ul className="mt-2 grid gap-x-8 sm:grid-cols-2">
        {robots.map((robot) => (
          <li
            key={robot.slug}
            className="flex min-h-11 flex-col justify-center border-b border-border py-2.5"
          >
            <span className="text-[16px]">
              <Link
                href={`/robots/${robot.slug}`}
                className="font-bold text-link underline underline-offset-4 hover:text-link-hover"
              >
                {robot.name}
              </Link>
              <span className="text-text-2">
                {" "}
                ·{" "}
                {CATEGORY_LABELS[robot.category as RobotCategory] ??
                  robot.category}
              </span>
            </span>
            <span className="text-[14px] text-text-2">{robot.reason}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
