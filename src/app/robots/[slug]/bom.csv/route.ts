import { connection } from "next/server";
import { bomToCsv } from "@/lib/bom/csv";
import { db } from "@/lib/db";
import { publicRobots } from "@/lib/robots/visibility";

// The robot's parts list as a CSV download.
export async function GET(
  _request: Request,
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
  return new Response(bomToCsv(robot.bomItems), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${robot.slug}-parts.csv"`,
    },
  });
}
