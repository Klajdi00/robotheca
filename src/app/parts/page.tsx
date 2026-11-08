import type { Metadata } from "next";
import { Container } from "@/components/layout/section";
import {
  type PlannerBudget,
  PartsPlanner,
} from "@/components/parts/parts-planner";
import { getOwnedParts, getPartsIndex } from "@/lib/data/parts";
import { getRobotSummaries } from "@/lib/data/robots";
import { getBudget } from "@/lib/data/workshop";
import { formatMoney } from "@/lib/money/format";
import { getUser } from "@/lib/session";
import { budgetEur, workshopShown } from "@/lib/workshop";

export const metadata: Metadata = {
  title: "What can I build with my parts?",
  description:
    "List the parts and tools you own. Robotheca shows the open-source robots you can build now, and the ones missing only a few parts.",
  alternates: { canonical: "/parts" },
};

export default async function PartsPage() {
  const [index, user] = await Promise.all([getPartsIndex(), getUser()]);
  const saved = user ? await getOwnedParts(user.id) : null;
  const budget =
    user && workshopShown()
      ? await plannerBudget(user.id, new Set(index.robots.map((r) => r.slug)))
      : null;

  return (
    <div className="flex-1 bg-bg-light text-text-dark">
      <Container className="py-10">
        <h1 className="text-[34px] leading-tight font-extrabold sm:text-[42px]">
          What can I build with my parts?
        </h1>
        <p className="mt-2 max-w-[62ch] text-[17px] text-muted-dark">
          List the parts and tools you own. Robotheca compares them with the
          parts lists of {index.robots.length} robots whose lists name model
          numbers, and shows what you can build now and what misses only a few
          parts.
        </p>
        <PartsPlanner
          robots={index.robots}
          catalogue={index.catalogue}
          signedIn={user !== null}
          saved={saved}
          budget={budget}
        />
        <p className="mt-10 max-w-[70ch] text-[14px] text-muted-dark">
          Parts are matched by model number only. Check each line&apos;s details
          (voltage, gear ratio, version) against your parts before you build.
          Lines without a model number, such as screws, cables and printed
          parts, are never matched: each robot says how many it has. Of{" "}
          {index.withPartsList} robots with a parts list,{" "}
          {index.withPartsList - index.robots.length} name no model numbers and
          can&apos;t be matched yet.
        </p>
      </Container>
    </div>
  );
}

/**
 * My workshop's budget for the planner (track C): in euros at the day's
 * ECB rate, with each robot's cost in euros. Null without a budget, or
 * without a rate for its currency.
 */
async function plannerBudget(
  userId: string,
  /** The robots the planner can show (with model numbers). */
  slugs: ReadonlySet<string>,
): Promise<PlannerBudget | null> {
  const budget = await getBudget(userId);
  if (!budget) return null;
  const { robots, rates } = await getRobotSummaries();
  const eur = budgetEur(budget, rates?.perEur ?? {});
  if (eur === null) return null;
  return {
    label: formatMoney(budget.amount, budget.currency),
    eur,
    costs: Object.fromEntries(
      robots
        .filter((r) => slugs.has(r.slug))
        .map((r) => [r.slug, r.cost?.partial ? null : r.costEur]),
    ),
  };
}
