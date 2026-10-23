import { missingBadge, listedBadge } from "@/lib/badges/svg";
import { robotBadgeScore, svgResponse } from "@/lib/badges/robot";

// "Listed on Robotheca", for the creator's README (docs/RELIABILITY_PLAN.md,
// step A3); it links to the robot's page from the README snippet.
export async function GET(
  _request: Request,
  ctx: RouteContext<"/robots/[slug]/badge.svg">,
) {
  const { slug } = await ctx.params;
  const score = await robotBadgeScore(slug);
  return score === "missing"
    ? svgResponse(missingBadge(), 404)
    : svgResponse(listedBadge());
}
