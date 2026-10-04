import "server-only";
import { db } from "@/lib/db";
import { githubReader } from "@/lib/github";
import { llmProvider } from "@/lib/llm";
import { isAdmin, type SessionUser } from "@/lib/session";
import type { Actor, ImportDeps } from "./service";

/** The import's dependencies for this process (fixtures in test mode). */
export function importDeps(): ImportDeps {
  return { db, reader: githubReader(), llm: llmProvider() };
}

export function actorOf(user: SessionUser): Actor {
  return { id: user.id, githubId: user.githubId ?? null, admin: isAdmin(user) };
}
