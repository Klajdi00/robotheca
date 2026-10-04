import type { GitHubReader } from "@/lib/github";
import { importAnyOwner } from "@/lib/test-mode";

// Who may publish a repository directly (docs/ARCHITECTURE.md §3b): its
// owner, compared by numeric GitHub ID (logins can be renamed), or a public
// member of the owning organisation. Anyone else suggests it for review.

export type ImportKind = "OWNER" | "SUGGESTION";

export async function importKindFor(
  reader: GitHubReader,
  repoOwner: { login: string; id: number; type: "User" | "Organization" },
  user: { githubId?: string | null },
): Promise<ImportKind> {
  if (importAnyOwner()) return "OWNER";
  if (!user.githubId) return "SUGGESTION";
  if (repoOwner.type === "User") {
    return String(repoOwner.id) === user.githubId ? "OWNER" : "SUGGESTION";
  }
  // Organisation membership is checked with the user's current login.
  const login = await reader.loginOf(user.githubId);
  if (!login) return "SUGGESTION";
  return (await reader.isPublicMember(repoOwner.login, login))
    ? "OWNER"
    : "SUGGESTION";
}
