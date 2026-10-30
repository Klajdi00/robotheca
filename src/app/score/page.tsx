import type { Metadata } from "next";
import Link from "next/link";
import {
  h2,
  LegalPage,
  link,
  list,
  strong,
} from "@/components/legal/legal-page";
import {
  BUILD_PHOTO_NEEDED_SINCE,
  BUILD_STEPS,
  LINKED_CODE_POINTS,
  LINKED_PARTS_LIST_POINTS,
  COST_NEEDED_SINCE,
  NOT_COUNTED_SINCE,
  README_CHARS,
} from "@/lib/score/buildability";

// /score, "How we score" (the owner, 2026-10-21): the buildability score in
// plain words, with its changes and their dates. The numbers come from
// src/lib/score/buildability.ts; change this page with it.

export const metadata: Metadata = {
  title: "How we score",
  description:
    "How Robotheca's buildability score works: what counts, the parts that don't apply, what the labels mean, and the changes with their dates.",
  alternates: { canonical: "/score" },
};

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export default function ScorePage() {
  const since = day(NOT_COUNTED_SINCE);
  const costSince = day(COST_NEEDED_SINCE);
  const photoSince = day(BUILD_PHOTO_NEEDED_SINCE);
  return (
    <LegalPage title="How we score" updated={photoSince}>
      <p>
        Every robot on Robotheca has a buildability score from 0 to 100: how
        complete its published files are for someone who wants to rebuild it.
        Robotheca computes it from the files in the robot&apos;s repository, at
        the version shown on the robot&apos;s page, and the same files always
        give the same score. It measures the documentation, not how good or how
        safe the robot is.
      </p>

      <h2 className={h2}>What counts</h2>
      <ul className={list}>
        <li>
          <strong className={strong}>3D and CAD files, 20 points:</strong> the
          parts to print (STL or 3MF) 10, and the CAD source (STEP, the CAD
          program&apos;s own files, or a linked CAD document) 10.
        </li>
        <li>
          <strong className={strong}>Parts list, 20 points:</strong> 5 for a
          parts list in the repository, up to 10 more as lines have a price (a
          price without a count, such as &ldquo;Several&rdquo;, counts as one
          lot), and up to 5 more as lines have a shop link. A parts list kept
          outside the repository, or in it as a spreadsheet or a PDF, counts{" "}
          {LINKED_PARTS_LIST_POINTS}, because Robotheca can&apos;t check it.
        </li>
        <li>
          <strong className={strong}>Software, 15 points:</strong> code in the
          repository 5 (code linked in another repository {LINKED_CODE_POINTS}),
          instructions to install or run it 5, and a named framework (ROS 2,
          LeRobot, Arduino…) 5.
        </li>
        <li>
          <strong className={strong}>Documentation, 15 points:</strong> a README
          of at least {README_CHARS.toLocaleString("en")} characters 5, at least{" "}
          {BUILD_STEPS} build steps 5, and pictures 5.
        </li>
        <li>
          <strong className={strong}>Licenses, 10 points:</strong> a hardware
          license 5 and a software license 5, read from the license files.
        </li>
        <li>
          <strong className={strong}>Robot description, 15 points:</strong> a
          URDF with all its mesh files (10 when some are missing).
        </li>
        <li>
          <strong className={strong}>Simulation, 5 points:</strong> simulation
          files for MuJoCo, Gazebo, Webots or Isaac.
        </li>
      </ul>

      <h2 className={h2}>Parts that don&apos;t apply</h2>
      <p>
        Many robots that are easy to build have no URDF and no simulation, and
        you don&apos;t need them to build the robot. Since {since}, a robot
        without a URDF, or without simulation files, is not scored down for it:
        that part is left out, and the score is counted out of the parts that
        apply, then scaled to 100. For example, a robot with neither is scored
        out of 80 points, and 72 of 80 gives 90.
      </p>

      <h2 className={h2}>Closed parts</h2>
      <p>
        Each part whose design is not published, such as a control board, takes
        10 points off, at most 20.
      </p>

      <h2 className={h2}>What the score means</h2>
      <ul className={list}>
        <li>
          <strong className={strong}>80 and more: Ready to build</strong>, when
          the robot has a license, is finished, its cost is known (a parts list
          with prices, or the cost its creator states), and its repository has a
          real photo or video of it built, the proof that someone built it.
          Without a license it shows &ldquo;Well documented, no license&rdquo;;
          when it isn&apos;t finished, &ldquo;Well documented, not finished
          yet&rdquo;; when nobody can tell what it costs, &ldquo;Well
          documented, cost unknown&rdquo;; with only a 3D render or no picture,
          &ldquo;Well documented, no build photo yet&rdquo;.
        </li>
        <li>
          <strong className={strong}>50 to 79:</strong> Buildable with some
          effort.
        </li>
        <li>
          <strong className={strong}>Under 50:</strong> Incomplete
          documentation.
        </li>
      </ul>
      <p>
        Each robot&apos;s page shows the points of every part, why it has them,
        and what would add the missing ones. Start with the{" "}
        <Link href="/collections/ready-to-build" className={link}>
          robots ready to build
        </Link>
        .
      </p>

      <h2 className={h2}>Changes</h2>
      <ul className={list}>
        <li>
          {photoSince}: &ldquo;Ready to build&rdquo; also needs a real photo or
          video of the built robot in its repository; a 3D render alone is not
          enough. A parts list kept in the repository as a spreadsheet or a PDF
          counts like one linked outside it, and a price without a count counts
          as one lot.
        </li>
        <li>
          {costSince}: &ldquo;Ready to build&rdquo; also needs a known cost, and
          MuJoCo simulation models are found under more folder names.
        </li>
        <li>
          {since}: a robot without a URDF or without simulation files is no
          longer scored down for it.
        </li>
        <li>7 October 2026: the first version of the score.</li>
      </ul>
    </LegalPage>
  );
}
