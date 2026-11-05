// Robot addresses the owner moved: the old address redirects for good
// (next.config.ts), its sub-pages too (badge.svg, files, try…), and
// `npm run robots:slug-move` writes the new slug, checked against the
// repository. Imported by next.config.ts: no "@/" imports here.

export interface SlugMove {
  from: string;
  to: string;
  /** The robot, as Robot.sourceRepo writes it. */
  repo: string;
  why: string;
}

export const SLUG_MOVES: SlugMove[] = [
  {
    from: "mabel-2",
    to: "open-mabel",
    repo: "https://github.com/robotmabel/open_mabel",
    why: "the owner, 2026-11-05: like its repository, open_mabel (/robots/mabel is raspibotics/MABEL)",
  },
];

/** The permanent redirects, for next.config.ts. */
export function slugRedirects(moves: SlugMove[] = SLUG_MOVES) {
  return moves.map((m) => ({
    source: `/robots/${m.from}/:path*`,
    destination: `/robots/${m.to}/:path*`,
    permanent: true,
  }));
}

/**
 * A moved-away address is never given to another robot (it redirects): for
 * an import of the moved robot's own repository, its new address; for any
 * other, "taken". Null: not a moved address.
 */
export function movedSlug(
  slug: string,
  repository: string,
  moves: SlugMove[] = SLUG_MOVES,
): string | "taken" | null {
  const move = moves.find((m) => m.from === slug);
  if (!move) return null;
  return move.repo.toLowerCase() === repository.toLowerCase()
    ? move.to
    : "taken";
}
