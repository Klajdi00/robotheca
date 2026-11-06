import { db } from "@/lib/db";
import { classify, clickHost, countClick, underCap } from "@/lib/links/clicks";
import { knownHosts } from "@/lib/links/known-hosts";

// An outbound click, counted (src/lib/links/clicks.ts; the owner,
// 2026-11-06): the browser sends the address it leaves for (navigator.
// sendBeacon), and only the site's name is counted for the day. Nothing
// else of the request is read: no cookie is set or read, the visitor's
// address is never looked at or kept. Always "204 No Content", so the
// answer says nothing about what was counted.

const done = () => new Response(null, { status: 204 });

export async function POST(request: Request) {
  try {
    const text = await request.text();
    if (text.length > 2_000) return done();
    const { href } = JSON.parse(text) as { href?: unknown };
    if (typeof href !== "string") return done();
    const host = clickHost(href);
    if (!host) return done();
    const kind = classify(host, await knownHosts(db));
    if (kind && underCap(host)) await countClick(db, host, kind);
  } catch {
    // A malformed request counts nothing.
  }
  return done();
}
