import "server-only";
import { getRobotSummaries } from "@/lib/data/robots";
import { scoreLabel } from "@/lib/score/buildability";

/**
 * A public robot's score and label, as its page shows them (the same
 * score and facts: a badge never says more than the page), null when it is
 * not scored yet, or "missing" when it is not public. Read from the robot
 * list kept between requests (the owner's capacity fix, 2026-10-28): a
 * badge in a popular README is asked for on every view of that README.
 */
export async function robotBadgeScore(
  slug: string,
): Promise<{ total: number; label: string } | null | "missing"> {
  const { robots } = await getRobotSummaries();
  const robot = robots.find((r) => r.slug === slug);
  if (!robot) return "missing";
  if (robot.buildability === null) return null;
  return {
    total: robot.buildability,
    label: scoreLabel(robot.buildability, {
      noLicense: robot.noLicense,
      unfinished: robot.unfinished,
      noCost: robot.noCost,
      noBuildPhoto: robot.noBuildPhoto,
    }),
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
      // An image for READMEs, not one to find (Search Console plan, 2026-10-30).
      "X-Robots-Tag": "noindex",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}
