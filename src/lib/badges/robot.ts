import "server-only";
import { getRobotPage } from "@/lib/data/robots";
import { labelFacts, scoreLabel } from "@/lib/score/buildability";

/**
 * A public robot's score and label, as its page shows them (the same
 * functions: a badge never says more than the page), null when it is not
 * scored yet, or "missing" when it is not public.
 */
export async function robotBadgeScore(
  slug: string,
): Promise<{ total: number; label: string } | null | "missing"> {
  const data = await getRobotPage(slug);
  if (!data) return "missing";
  if (!data.buildability) return null;
  const facts = { ...labelFacts(data.robot), noCost: data.cost === null };
  return {
    total: data.buildability.total,
    label: scoreLabel(data.buildability.total, facts),
  };
}

/**
 * Badges change with the robot: no-cache, as GitHub's documentation advises
 * for images that change (its image proxy would keep an old score), and
 * never read as anything but an image.
 */
export function svgResponse(svg: string, status = 200): Response {
  return new Response(svg, {
    status,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-cache, max-age=0, must-revalidate",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}
