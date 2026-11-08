import { connection } from "next/server";
import { db } from "@/lib/db";
import { publicRobots } from "@/lib/robots/visibility";

// The robotheca.yaml Robotheca holds for this robot (the source of truth of the
// page), shown as plain text.
export async function GET(
  _request: Request,
  ctx: RouteContext<"/robots/[slug]/robotheca.yaml">,
) {
  await connection();
  const { slug } = await ctx.params;
  // A listing's robotheca.yaml is Robotheca's, not the creator's: not served.
  const robot = await db.robot.findFirst({
    where: publicRobots({ slug, sourcePlatform: "GITHUB" }),
    select: { robotYaml: true },
  });
  if (!robot) {
    return new Response("Robot not found.\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  return new Response(robot.robotYaml, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
