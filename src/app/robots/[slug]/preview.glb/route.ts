import { connection } from "next/server";
import { db } from "@/lib/db";
import { publicRobots } from "@/lib/robots/visibility";

// The stored 3D preview (converted, compressed glTF). Never the creator's
// source files: those are always downloaded from GitHub. Served only while
// the preview is allowed (previewAllowed: commercial use YES, no opt-out),
// as the viewer asks.
export async function GET(
  request: Request,
  ctx: RouteContext<"/robots/[slug]/preview.glb">,
) {
  await connection();
  const { slug } = await ctx.params;
  const robot = await db.robot.findFirst({
    where: publicRobots({ slug, commercialUse: "YES", previewOptOut: false }),
    select: {
      sourceRef: true,
      model: { select: { previewGlb: true, converterVersion: true } },
    },
  });
  const glb = robot?.model?.previewGlb;
  if (!robot || !glb) {
    return new Response("No 3D preview for this robot.\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  // The URL names the commit and converter: that exact file never changes.
  const version = `${robot.sourceRef}-${robot.model?.converterVersion}`;
  const pinned = new URL(request.url).searchParams.get("v") === version;
  return new Response(new Uint8Array(glb), {
    headers: {
      "Content-Type": "model/gltf-binary",
      "Content-Length": String(glb.byteLength),
      "Cache-Control": pinned
        ? "public, max-age=31536000, immutable"
        : "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
