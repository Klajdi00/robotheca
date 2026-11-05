import type { RobotSummary } from "@/lib/robots/explore";
import type { SoftwareSummary } from "@/lib/software/public";

// "Moonshots" (docs/wow/MOONSHOTS_COLLECTION.md; the owner's yes of
// 2026-10-30, built for real on 2026-11-04): ambitious open projects that
// work, chosen by hand, separate from "Ready to build": a row on the home
// page and /collections/moonshots. A pick shows only once it is published
// and has a real description (the owner, 2026-11-04: never "Description
// coming soon"); the batch entries stay drafts until the owner says
// publish. KungfuBot stays out (the owner, 2026-11-04).

export interface MoonshotPick {
  kind: "robot" | "software";
  slug: string;
  /** Carries a person, is worn on the body, or flies heavy. */
  experimental?: true;
}

/**
 * The row and /collections/moonshots stay hidden until the owner says
 * publish (the owner, 2026-11-04). MOONSHOTS_PREVIEW=1 shows them on a
 * local preview only; the server never sets it.
 */
export const MOONSHOTS_PUBLISHED = false;

export function moonshotsShown(): boolean {
  return MOONSHOTS_PUBLISHED || process.env.MOONSHOTS_PREVIEW === "1";
}

export const MOONSHOTS: readonly MoonshotPick[] = [
  // MABEL, launched 2026-11-04 (the owner's request that day, OWNER_QUEUE
  // 22.27).
  { kind: "robot", slug: "open-mabel" },
  // Robots already listed (MOONSHOTS_COLLECTION.md, "A first set").
  { kind: "robot", slug: "berkeley-humanoid-lite" },
  { kind: "robot", slug: "stanford-doggo" },
  { kind: "robot", slug: "jpl-open-source-rover" },
  { kind: "robot", slug: "super-mav" },
  { kind: "robot", slug: "project-quiver", experimental: true },
  { kind: "robot", slug: "sawppy-the-rover" },
  { kind: "robot", slug: "exomy" },
  { kind: "software", slug: "f-prime" },
  // Moonshots batch 2 (drafts until the owner's go).
  { kind: "software", slug: "asap-humanoid" },
  {
    kind: "software",
    slug: "tum-graph-local-trajectory-planner",
    experimental: true,
  },
  {
    kind: "software",
    slug: "tum-global-race-trajectory-optimization",
    experimental: true,
  },
  { kind: "software", slug: "agile-autonomy" },
  { kind: "software", slug: "robot-parkour-learning" },
  { kind: "software", slug: "extreme-parkour" },
  { kind: "software", slug: "videomimic" },
  { kind: "software", slug: "agopengps", experimental: true },
  { kind: "software", slug: "host-humanoid-standing-up" },
  { kind: "software", slug: "flightmare" },
  { kind: "software", slug: "walk-these-ways" },
  // AI models batch 1 (drafts until the owner's go).
  { kind: "software", slug: "perceptive-humanoid-parkour" },
  { kind: "software", slug: "gmt-general-motion-tracking" },
  { kind: "software", slug: "amo-adaptive-motion-optimization" },
  { kind: "software", slug: "spirit-v1-5" },
  { kind: "software", slug: "go2-rl-lab" },
  { kind: "software", slug: "holomotion" },
  { kind: "software", slug: "motionbricks" },
  { kind: "software", slug: "dm0-5" },
  { kind: "software", slug: "openvla-oft" },
  { kind: "software", slug: "omnivla" },
  { kind: "software", slug: "magma-8b" },
  { kind: "software", slug: "foundationpose" },
  { kind: "software", slug: "graspgen" },
];

/** How many the home page's row shows before "See all". */
export const MOONSHOTS_SHOWN = 10;

/** The one line under the collection's name. */
export const MOONSHOTS_LINE =
  "Ambitious open projects that work. Not all are easy or cheap to rebuild.";

export type Moonshot =
  | { kind: "robot"; robot: RobotSummary; experimental: boolean }
  | { kind: "software"; entry: SoftwareSummary; experimental: boolean };

/**
 * The picks that show, in the list's order: published (the lists given
 * hold published entries only) and with a real description.
 */
export function moonshots(
  picks: readonly MoonshotPick[],
  robots: readonly RobotSummary[],
  software: readonly SoftwareSummary[],
): Moonshot[] {
  const robotBy = new Map(robots.map((r) => [r.slug, r] as const));
  const softwareBy = new Map(software.map((s) => [s.slug, s] as const));
  return picks.flatMap((pick): Moonshot[] => {
    const experimental = Boolean(pick.experimental);
    if (pick.kind === "robot") {
      const robot = robotBy.get(pick.slug);
      return robot && robot.summary.trim()
        ? [{ kind: "robot", robot, experimental }]
        : [];
    }
    const entry = softwareBy.get(pick.slug);
    return entry && entry.summary?.trim()
      ? [{ kind: "software", entry, experimental }]
      : [];
  });
}
