import { connection } from "next/server";
import { db } from "@/lib/db";
import { parseFavouriteChange } from "@/lib/favourite-change";
import { favouriteSlugs, setFavourite } from "@/lib/favourites";
import { rateLimiter } from "@/lib/rate-limit";
import { fromThisSite } from "@/lib/same-site";
import { getSession } from "@/lib/session";
import { authLive } from "@/lib/site";

// Favourites (docs/ACCOUNTS_PLAN.md a): the hearts on robot, software and
// AI model cards and pages. Pages are the same ready copy for everyone, so
// the browser asks here who saved what, after the page (like /api/me).
// GET: { robots, software } (slugs, newest first). POST, JSON
// { kind: "robot" | "software", slug, on }: adds or removes one. Signed-in
// people only; never kept by a cache.

const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });

/** Changes per person per minute: far more than anyone taps. */
const changes = rateLimiter(60, 60_000);

export async function GET() {
  await connection();
  const session = authLive ? await getSession() : null;
  if (!session) return json({ status: "sign_in" }, 401);
  return json(await favouriteSlugs(db, session.user.id));
}

export async function POST(request: Request) {
  await connection();
  if (!fromThisSite(request)) return json({ status: "forbidden" }, 403);
  const session = authLive ? await getSession() : null;
  if (!session) return json({ status: "sign_in" }, 401);
  let change: ReturnType<typeof parseFavouriteChange> = null;
  try {
    change = parseFavouriteChange(await request.json());
  } catch {
    // Not JSON: answered below.
  }
  if (!change) return json({ status: "invalid" }, 400);
  if (!changes.allow(session.user.id)) return json({ status: "too_many" }, 429);
  const result = await setFavourite(db, session.user.id, change);
  if (result === "not_found") return json({ status: "not_found" }, 404);
  if (result === "full") return json({ status: "full" }, 409);
  return json({ status: "ok", on: change.on });
}
