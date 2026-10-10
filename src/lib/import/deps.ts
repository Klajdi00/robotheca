import "server-only";
import { db } from "@/lib/db";
import { githubReader } from "@/lib/github";
import { llmProvider } from "@/lib/llm";
import { isAdmin, type SessionUser } from "@/lib/session";
import { ROBOTHECA_USER } from "./robotheca-user";
import type { Actor, ImportDeps } from "./service";

/** The import's dependencies for this process (fixtures in test mode). */
export function importDeps(): ImportDeps {
  return { db, reader: githubReader(), llm: llmProvider() };
}

export function actorOf(user: SessionUser): Actor {
  return { id: user.id, githubId: user.githubId ?? null, admin: isAdmin(user) };
}

/**
 * Who acts on an import: the user who started it, or, for an import
 * Robotheca started from a survey, an admin acting as Robotheca (to complete
 * the card and send it to the review list). Null for anyone else.
 */
export function actorForJob(
  user: SessionUser,
  job: { userId: string },
): Actor | null {
  if (job.userId === user.id) return actorOf(user);
  if (isAdmin(user) && job.userId === ROBOTHECA_USER.id) {
    return { id: ROBOTHECA_USER.id, githubId: null, admin: true };
  }
  return null;
}
