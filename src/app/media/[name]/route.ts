import { connection } from "next/server";
import { db } from "@/lib/db";
import { keptFiles, parseRange } from "@/lib/media/serve";

// An animated GIF photo's looping video and its first frame (capacity fix
// 4, 2026-10-28), made by Robotheca from a photo it may show. The address
// is the video's content hash: the file never changes, so browsers keep it
// a year. Robotheca's own re-encoding, never the creator's source file.

const NAME = /^([0-9a-f]{16})\.(mp4|jpg)$/;
const TYPES = { mp4: "video/mp4", jpg: "image/jpeg" } as const;
const kept = keptFiles();

async function file(hash: string, kind: "mp4" | "jpg") {
  const name = `${hash}.${kind}`;
  const found = kept.get(name);
  if (found) return found;
  const row = await db.photoVideo.findUnique({
    where: { hash },
    select: { outcome: true, mp4: kind === "mp4", poster: kind === "jpg" },
  });
  const bytes = row?.outcome === "VIDEO" ? (row.mp4 ?? row.poster) : null;
  if (!bytes) return null;
  kept.set(name, bytes);
  return bytes;
}

export async function GET(
  request: Request,
  ctx: RouteContext<"/media/[name]">,
) {
  await connection();
  const { name } = await ctx.params;
  const match = NAME.exec(name);
  const bytes = match && (await file(match[1], match[2] as "mp4" | "jpg"));
  if (!match || !bytes) {
    return new Response("Not found.\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const size = bytes.byteLength;
  const headers: Record<string, string> = {
    "Content-Type": TYPES[match[2] as "mp4" | "jpg"],
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
    ETag: `"${match[1]}"`,
    "X-Content-Type-Options": "nosniff",
  };
  const range = parseRange(request.headers.get("range"), size);
  if (range === "unsatisfiable") {
    return new Response(null, {
      status: 416,
      headers: { ...headers, "Content-Range": `bytes */${size}` },
    });
  }
  if (range) {
    const part = bytes.subarray(range.start, range.end + 1);
    return new Response(new Uint8Array(part), {
      status: 206,
      headers: {
        ...headers,
        "Content-Length": String(part.byteLength),
        "Content-Range": `bytes ${range.start}-${range.end}/${size}`,
      },
    });
  }
  return new Response(new Uint8Array(bytes), {
    headers: { ...headers, "Content-Length": String(size) },
  });
}
