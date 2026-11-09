import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/section";
import { SuggestForm } from "@/components/suggestions/suggest-form";
import { db } from "@/lib/db";
import { publicRobots } from "@/lib/robots/visibility";
import { getUser } from "@/lib/session";
import {
  fieldLabel,
  isSuggestionField,
  SUGGESTION_FIELDS,
  suggestionsShown,
  suggestPath,
} from "@/lib/suggestions/fields";

export const metadata: Metadata = {
  title: "Suggest a correction",
  robots: { index: false },
};

const link = "text-link underline underline-offset-4 hover:text-link-hover";
const choice =
  "flex min-h-11 items-center rounded-button border-2 border-border-strong px-4 font-bold text-text hover:bg-panel-2";

// "Suggest a correction" (track A, B12, the owner's yes of 2026-11-08):
// from the "Before you build" card, a signed-in person suggests a new cost,
// tools, level or time, with a source. One detail per suggestion, chosen
// by a link first, so the form works without JavaScript.
export default async function SuggestPage({
  params,
  searchParams,
}: PageProps<"/robots/[slug]/suggest">) {
  if (!suggestionsShown()) notFound();
  const { slug } = await params;
  const asked = (await searchParams).field;
  const field =
    typeof asked === "string" && isSuggestionField(asked) ? asked : null;
  const robot = await db.robot.findFirst({
    where: publicRobots({ slug }),
    select: {
      slug: true,
      name: true,
      estimatedCostCurrency: true,
      tools: true,
      difficulty: true,
      handsOnHours: true,
      printHours: true,
    },
  });
  if (!robot) notFound();
  const user = await getUser();
  const here = suggestPath(robot.slug, field ?? undefined);

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <div className="flex max-w-[70ch] flex-col gap-5 text-[16px] leading-relaxed text-text-2">
          <p className="text-[14px]">
            <Link href={`/robots/${robot.slug}`} className={link}>
              {robot.name}
            </Link>
          </p>
          <h1 className="text-[clamp(30px,3.4vw,40px)] leading-tight font-extrabold text-text">
            Suggest a correction
            {field && (
              <span className="block text-[0.6em] font-bold text-text-2">
                {fieldLabel(field)}
              </span>
            )}
          </h1>
          <p>
            Read a newer or better figure than the one on this page? Suggest it
            with where you read it. A person at Robotheca checks your source and
            accepts or declines it; nothing changes by itself. For the licence,
            the files, the photo or the guide, use{" "}
            <Link href={`/robots/${robot.slug}/outdated`} className={link}>
              Report outdated info
            </Link>{" "}
            instead.
          </p>

          {!user ? (
            <p className="rounded-card border border-border bg-panel p-5">
              <Link
                href={`/login?next=${encodeURIComponent(here)}`}
                className={link}
              >
                Sign in
              </Link>{" "}
              to suggest a correction.
            </p>
          ) : !field ? (
            <nav aria-label="What to correct" className="flex flex-col gap-3">
              <h2 className="text-[17px] font-bold text-text">
                What do you want to correct?
              </h2>
              <ul className="flex flex-wrap gap-3">
                {SUGGESTION_FIELDS.map((f) => (
                  <li key={f.value}>
                    <Link
                      href={suggestPath(robot.slug, f.value)}
                      className={choice}
                    >
                      {f.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : (
            <>
              <p className="text-[14px]">
                <Link href={suggestPath(robot.slug)} className={link}>
                  Correct something else
                </Link>
              </p>
              <SuggestForm
                slug={robot.slug}
                robotName={robot.name}
                field={field}
                userName={user.name}
                defaults={{
                  currency: robot.estimatedCostCurrency ?? "",
                  tools: robot.tools.join("\n"),
                  level: robot.difficulty,
                  handsOnHours: robot.handsOnHours?.toString() ?? "",
                  printHours: robot.printHours?.toString() ?? "",
                }}
              />
            </>
          )}
        </div>
      </Container>
    </div>
  );
}
