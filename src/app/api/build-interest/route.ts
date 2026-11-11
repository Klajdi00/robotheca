import { connection } from "next/server";
import {
  buildInterestShown,
  isRobotSlug,
  parseInterestChange,
} from "@/lib/build-interest/rules";
import { interestOn, setInterest } from "@/lib/build-interest/store";
import { revalidatePath } from "@/lib/cache/revalidate";
import { db } from "@/lib/db";
import { rateLimiter } from "@/lib/rate-limit";
import { fromThisSite } from "@/lib/same-site";
import { getSession } from "@/lib/session";
import { authLive } from "@/lib/site";

// "I'd build this" (track A, B13). Robot pages are the same ready copy for
// everyone, so the browser asks here whether the person signed in marked
// this robot, after the page (like /api/favourites).
// GET ?slug=: { marked, count }. POST, JSON { slug, on }: marks the robot or
// takes the mark back, and answers the count as it may be shown (null
// below three people). Signed-in people only; never kept by a cache.

const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });

/** Changes per person per minute: far more than anyone taps. */
const changes = rateLimiter(60, 60_000);

export async function GET(request: Request) {
  await connection();
  if (!buildInterestShown()) return json({ status: "not_found" }, 404);
  const session = authLive ? await getSession() : null;
  if (!session) return json({ status: "sign_in" }, 401);
  const slug = new URL(request.url).searchParams.get("slug");
  if (!isRobotSlug(slug)) return json({ status: "invalid" }, 400);
  const found = await interestOn(db, session.user.id, slug);
  if (!found) return json({ status: "not_found" }, 404);
  return json(found);
}

export async function POST(request: Request) {
  await connection();
  if (!buildInterestShown()) return json({ status: "not_found" }, 404);
  if (!fromThisSite(request)) return json({ status: "forbidden" }, 403);
  const session = authLive ? await getSession() : null;
  if (!session) return json({ status: "sign_in" }, 401);
  let change: ReturnType<typeof parseInterestChange> = null;
  try {
    change = parseInterestChange(await request.json());
  } catch {
    // Not JSON: answered below.
  }
  if (!change) return json({ status: "invalid" }, 400);
  if (!changes.allow(session.user.id)) return json({ status: "too_many" }, 429);
  const result = await setInterest(db, session.user.id, change);
  if (result.status === "not_found") return json(result, 404);
  // The page's own count follows (its ready copy is made again).
  revalidatePath(`/robots/${change.slug}`);
  return json({ status: "ok", on: change.on, count: result.count });
}
