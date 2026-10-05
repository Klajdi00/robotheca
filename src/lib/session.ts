import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { auth } from "./auth";

// The signed-in user, read once per request. Every Server Action and page
// that needs a user checks it again here: actions are reachable by direct
// POST requests.

export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

export type SessionUser = NonNullable<
  Awaited<ReturnType<typeof getSession>>
>["user"];

export async function getUser(): Promise<SessionUser | null> {
  return (await getSession())?.user ?? null;
}

/** Admins are listed by numeric GitHub ID (ADMIN_GITHUB_IDS): logins can be renamed. */
export function isAdmin(user: { githubId?: string | null } | null): boolean {
  if (!user?.githubId) return false;
  const ids = (process.env.ADMIN_GITHUB_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  return ids.includes(user.githubId);
}

/** Google sign-in is offered only when it is configured. */
export function googleEnabled(): boolean {
  return !!process.env.GOOGLE_CLIENT_ID;
}

/** A same-site path to return to after signing in, or "/". */
export function safeNext(next: unknown): string {
  return typeof next === "string" &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/\\")
    ? next
    : "/";
}
