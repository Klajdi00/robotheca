import type { Metadata } from "next";
import Link from "next/link";
import {
  h2,
  LegalPage,
  link,
  list,
  strong,
} from "@/components/legal/legal-page";
import { getRobotSummaries, getRobotSummariesForCopy } from "@/lib/data/robots";
import { LATEST_MISSIONS, libraryNumbers, percent } from "@/lib/robots/numbers";
import {
  getPublishedSoftware,
  getPublishedSoftwareForCopy,
} from "@/lib/software/public";

// /numbers (the owner, 2026-10-21): how complete the library is, measured
// with the site's own rules each time the page is read, and the latest
// weekly mission tests. Real numbers only; the weekly report reads them.

export const NUMBERS_METADATA: Metadata = {
  title: "Robotheca in numbers",
  description:
    "How complete Robotheca's library is today: robots ready to build, those under €200, how many show a photo and a cost, and the latest mission tests.",
  alternates: { canonical: "/numbers" },
};

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export async function NumbersPage({
  copy = false,
}: {
  /** A ready copy (src/lib/ready-copies.ts): never connection(). */
  copy?: boolean;
}) {
  const [{ robots }, software] = await Promise.all([
    copy ? getRobotSummariesForCopy() : getRobotSummaries(),
    copy ? getPublishedSoftwareForCopy() : getPublishedSoftware(),
  ]);
  const n = libraryNumbers(robots);
  const models = software.filter((s) => s.kind === "AI_MODEL").length;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <LegalPage title="Robotheca in numbers" updated={day(today)}>
      <p>
        How complete the library is today, measured with the rules the site uses
        everywhere. We publish these every week, good or not, because quality
        comes first.
      </p>

      <h2 className={h2}>The library</h2>
      <ul className={list}>
        <li>
          <strong className={strong}>{n.robots}</strong> robots,{" "}
          <strong className={strong}>{software.length - models}</strong>{" "}
          software projects and <strong className={strong}>{models}</strong> AI
          models.
        </li>
        <li>
          <strong className={strong}>{n.ready}</strong> robots are{" "}
          <Link href="/collections/ready-to-build" className={link}>
            Ready to build
          </Link>{" "}
          (see{" "}
          <Link href="/score" className={link}>
            how we score
          </Link>
          ), and <strong className={strong}>{n.readyUnder200}</strong> of them
          cost €200 or less.
        </li>
        <li>
          <strong className={strong}>{percent(n.withPhoto, n.robots)}%</strong>{" "}
          of robots show a photo ({n.withPhoto} of {n.robots}). A photo is shown
          only when its license allows it.
        </li>
        <li>
          <strong className={strong}>{percent(n.withCost, n.robots)}%</strong>{" "}
          show a cost ({n.withCost} of {n.robots}): the total of a complete
          parts list, or the figure the creator states.
        </li>
      </ul>

      <h2 className={h2}>Mission tests</h2>
      <p>
        Every week, four visitors with a goal use the site and say whether they
        would start a build: a beginner with a 3D printer and €200, a teacher
        who needs ten robots under €100 each, an AI builder who wants an arm,
        its software and a model that fit together, and an experienced maker who
        wants a humanoid or a robot dog. What stops them becomes the next
        week&apos;s work.
      </p>
      <p>
        Latest ({day(LATEST_MISSIONS.date)}):{" "}
        <strong className={strong}>
          {LATEST_MISSIONS.wouldStart} of {LATEST_MISSIONS.of}
        </strong>{" "}
        would start a build. {LATEST_MISSIONS.note}
      </p>
    </LegalPage>
  );
}
