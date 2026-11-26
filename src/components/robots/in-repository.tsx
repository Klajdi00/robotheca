import Link from "next/link";
import { External, inlineLink } from "@/components/robots/page-ui";
import type { RobotCategory } from "@/lib/robot-yaml";
import { CATEGORY_LABELS } from "@/lib/robots/explore";
import type { RepoSibling } from "@/lib/robots/folder-store";
import { fileUrl } from "@/lib/robots/links";

// Several robots in one repository (track A, robotheca.yaml 1.1): what a
// robot page says when its robot lives in a folder of its repository, and
// the row that names the repository's other robots. Nothing is shown for a
// robot that is alone in its repository, as every robot before 1.1.

/**
 * ", folder hardware/arm_rs/" after the repository's link, linked to the
 * folder at the pinned commit. Nothing for a robot that is the whole
 * repository.
 */
export function RobotFolder({
  robot,
}: {
  robot: { sourceRepo: string; sourceRef: string; folder: string | null };
}) {
  if (!robot.folder) return null;
  return (
    <>
      , folder{" "}
      <External
        href={fileUrl(robot, robot.folder)}
        className={`font-mono text-[13px] break-all text-text ${inlineLink}`}
      >
        {robot.folder}
      </External>
    </>
  );
}

/** The repository's other robots on Robotheca, each with its own page. */
export function AlsoInRepository({ robots }: { robots: RepoSibling[] }) {
  if (robots.length === 0) return null;
  return (
    <section aria-labelledby="also-in-repository-title">
      <div className="border-b-2 border-text pb-2.5">
        <h2
          id="also-in-repository-title"
          className="text-[clamp(22px,2vw,26px)] leading-[1.2] font-extrabold tracking-[-0.02em]"
        >
          Also in this repository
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
            {robot.folder ? (
              <span className="font-mono text-[13px] break-all text-text-2">
                {robot.folder}
              </span>
            ) : (
              <span className="text-[14px] text-text-2">
                The whole repository
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
