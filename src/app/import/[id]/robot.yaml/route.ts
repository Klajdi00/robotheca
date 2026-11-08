import { connection } from "next/server";
import { db } from "@/lib/db";
import { actorOf } from "@/lib/import/deps";
import { robotYamlForRepository } from "@/lib/import/robot-yaml";
import { loadJob } from "@/lib/import/service";
import { getUser } from "@/lib/session";

// The robot.yaml a creator adds to their repository (no pinned commit).
export async function GET(
  _request: Request,
  ctx: RouteContext<"/import/[id]/robot.yaml">,
) {
  await connection();
  const { id } = await ctx.params;
  const user = await getUser();
  const job = user ? await loadJob(db, actorOf(user), id) : null;
  if (!user || !job || job.userId !== user.id || job.kind !== "OWNER") {
    return new Response("Not found.\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  let text: string;
  try {
    text = robotYamlForRepository(job.draft, job.repoUrl);
  } catch {
    return new Response("The robot card is not complete yet.\n", {
      status: 409,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  return new Response(text, {
    headers: {
      "Content-Type": "text/yaml; charset=utf-8",
      "Content-Disposition": 'attachment; filename="robotheca.yaml"',
      "Cache-Control": "private, no-store",
    },
  });
}
