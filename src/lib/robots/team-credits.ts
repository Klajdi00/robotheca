// Robots made by a team, whose page credits the team and its members rather
// than the one GitHub account the repository sits in (the owner,
// 2026-11-09: Thing Tendon Hand's repository moved from SeMinKong/THING,
// now gone, to s0415j/THING, the same commit; its LICENSE reads "Copyright
// 2026 C103 Team" and its README names both among the team). Matched by
// repository, never by slug (lessons.md).

export interface TeamCredit {
  repo: string;
  /** The team's name, as its licence file writes it. */
  team: string;
  /** Members' GitHub logins, the repository's owner first. */
  members: string[];
}

export const TEAM_CREDITS: TeamCredit[] = [
  {
    repo: "https://github.com/s0415j/THING",
    team: "C103 Team",
    members: ["s0415j", "SeMinKong"],
  },
];

export function teamCredit(sourceRepo: string): TeamCredit | null {
  const repo = sourceRepo.replace(/\/+$/, "").toLowerCase();
  return TEAM_CREDITS.find((t) => t.repo.toLowerCase() === repo) ?? null;
}
