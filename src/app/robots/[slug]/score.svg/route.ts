import { missingBadge, scoreBadge } from "@/lib/badges/svg";
import { robotBadgeScore, svgResponse } from "@/lib/badges/robot";

// The live buildability label and score, for the creator's README
// (docs/RELIABILITY_PLAN.md, step A3): the page's own label and score.
export async function GET(
  _request: Request,
  ctx: RouteContext<"/robots/[slug]/score.svg">,
) {
  const { slug } = await ctx.params;
  const score = await robotBadgeScore(slug);
  return score === "missing"
    ? svgResponse(missingBadge(), 404)
    : svgResponse(scoreBadge(score));
}
