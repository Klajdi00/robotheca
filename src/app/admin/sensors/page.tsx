import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { db } from "@/lib/db";
import { sensorLabel } from "@/lib/robots/sensors";
import { CHECKS_PER_PAGE, pendingSensors } from "@/lib/robots/sensors-store";
import { getUser, isAdmin } from "@/lib/session";
import { sensorDecisionAction } from "./actions";

export const metadata: Metadata = {
  title: "Sensor and board tags",
  robots: { index: false },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";
const button =
  "inline-flex h-11 items-center rounded-button border-2 border-text px-4 font-bold hover:bg-panel-2";
const WHY = {
  3: "a part's name that can mean something else",
  2: "a model named in the README",
  1: "a word in the README",
} as const;

// "Please check" sensor tags (item 22.17, the owner, 2026-11-05): 20 at a
// time, the most likely first; each shows on the robot's page and in
// Explore only once an admin confirms it. The sure ones (a part's plain
// name) show without this step.
export default async function SensorsPage() {
  const user = await getUser();
  if (!user || !isAdmin(user)) notFound();
  const pending = await pendingSensors(db);
  const shown = pending.slice(0, CHECKS_PER_PAGE);

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
          Sensor and board tags
        </h1>
        <p className="max-w-[70ch] text-[15px] text-text-2">
          {pending.length === 0
            ? "Nothing to check."
            : `${pending.length} to check; the ${shown.length} most likely below.`}{" "}
          Each tag shows on its robot&apos;s page and in Explore only once you
          confirm it. Read what was found, open the robot if needed, then
          answer.
        </p>
        <ul className="flex flex-col gap-4">
          {shown.map((s) => (
            <li
              key={`${s.slug}/${s.tag}`}
              className="flex flex-col gap-2 rounded-card border border-border bg-panel p-5 text-[15px]"
            >
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <strong className="text-text">{sensorLabel(s.tag)}</strong>
                <Link href={`/robots/${s.slug}`} className={link}>
                  {s.name}
                </Link>
                <span className="text-[14px] text-muted">
                  Found in the {s.foundIn}:{" "}
                  {WHY[s.rank as keyof typeof WHY] ?? ""}
                </span>
              </p>
              <blockquote className="border-l-4 border-border-strong pl-3 break-words text-text-2">
                {s.evidence}
              </blockquote>
              <form
                action={sensorDecisionAction}
                className="flex flex-wrap gap-2.5"
              >
                <input type="hidden" name="slug" value={s.slug} />
                <input type="hidden" name="tag" value={s.tag} />
                <button
                  type="submit"
                  name="decision"
                  value="confirmed"
                  className={button}
                >
                  Confirm
                  <span className="sr-only">
                    : {s.name} has {sensorLabel(s.tag)}
                  </span>
                </button>
                <button
                  type="submit"
                  name="decision"
                  value="rejected"
                  className={button}
                >
                  Not this robot
                </button>
              </form>
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
