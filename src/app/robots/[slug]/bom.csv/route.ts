import { connection } from "next/server";
import { bomToCsv } from "@/lib/bom/csv";
import { db } from "@/lib/db";
import { publicRobots } from "@/lib/robots/visibility";

/** At most this many robots at once (src/components/robots/bom-table.tsx). */
const MAX_ROBOTS = 100;

// The robot's parts list as a CSV download. With ?robots=N (the teacher's
// mission, 2026-10-21): quantities for N robots; a line total is the unit
// price times that quantity, and left empty without a unit price (a pack
// for one robot may cover several).
export async function GET(
  request: Request,
  ctx: RouteContext<"/robots/[slug]/bom.csv">,
) {
  await connection();
  const { slug } = await ctx.params;
  const robot = await db.robot.findFirst({
    where: publicRobots({ slug }),
    select: { slug: true, bomItems: { orderBy: { position: "asc" } } },
  });
  if (!robot || robot.bomItems.length === 0) {
    return new Response("No parts list for this robot.\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const asked = Math.floor(
    Number(new URL(request.url).searchParams.get("robots")),
  );
  const robots =
    Number.isFinite(asked) && asked > 1 ? Math.min(asked, MAX_ROBOTS) : 1;
  const items =
    robots === 1
      ? robot.bomItems
      : robot.bomItems.map((item) => {
          const quantity =
            item.quantity === null
              ? null
              : Math.round(item.quantity * robots * 1000) / 1000;
          return {
            ...item,
            quantity,
            totalPrice:
              item.unitPrice !== null && quantity !== null
                ? Math.round(item.unitPrice * quantity * 100) / 100
                : null,
          };
        });
  const name = robots === 1 ? robot.slug : `${robot.slug}-x${robots}`;
  return new Response(bomToCsv(items), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}-parts.csv"`,
      // A download, not a page to find (Search Console plan, 2026-10-30).
      "X-Robots-Tag": "noindex",
    },
  });
}
