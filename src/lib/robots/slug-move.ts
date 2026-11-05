import type { PrismaClient } from "@/generated/prisma/client";
import type { SlugMove } from "./slug-moves";

// `npm run robots:slug-move` (the owner, 2026-11-05): writes the new slug of
// each move in SLUG_MOVES. Refused when the old address is not the move's
// repository or the new one is taken; already moved is "same". Favourites,
// reports and the rest follow the robot's id; the old address redirects
// (next.config.ts).

export interface SlugMoveResult {
  moved: number;
  refused: number;
  same: number;
  lines: string[];
}

const sameRepo = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export async function moveSlugs(
  db: PrismaClient,
  moves: SlugMove[],
  options: { apply: boolean },
): Promise<SlugMoveResult> {
  const result: SlugMoveResult = { moved: 0, refused: 0, same: 0, lines: [] };
  for (const m of moves) {
    const label = `/robots/${m.from} → /robots/${m.to}`;
    const [from, to] = await Promise.all(
      [m.from, m.to].map((slug) =>
        db.robot.findUnique({
          where: { slug },
          select: { id: true, sourceRepo: true },
        }),
      ),
    );
    const refuse = (why: string) => {
      result.refused++;
      result.lines.push(`REFUSED  ${label}: ${why}`);
    };
    if (!from && to && sameRepo(to.sourceRepo, m.repo)) {
      result.same++;
      result.lines.push(`SAME     ${label}: already moved`);
    } else if (!from) {
      refuse(`no robot at /robots/${m.from}`);
    } else if (!sameRepo(from.sourceRepo, m.repo)) {
      refuse(`/robots/${m.from} is ${from.sourceRepo}, not ${m.repo}`);
    } else if (to) {
      refuse(`/robots/${m.to} is taken (${to.sourceRepo})`);
    } else {
      if (options.apply) {
        await db.robot.update({ where: { id: from.id }, data: { slug: m.to } });
      }
      result.moved++;
      result.lines.push(
        `${options.apply ? "MOVED   " : "WOULD   "} ${label} (${m.why})`,
      );
    }
  }
  return result;
}
