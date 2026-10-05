import type { PrismaClient } from "@/generated/prisma/client";

// The GitHub ID and login on the user (ownership, admin rights, "@login").
// Better Auth 1.7.7 never copies fields marked `input: false` from a sign-in
// profile (mapProfileToUser), at sign-up or when linking, and they must stay
// `input: false` so nobody can set them through the API. So they are set
// here, from the GitHub sign-in itself, each time it is created or updated
// (every GitHub sign-in updates it).

export interface SignInAccount {
  userId?: string;
  providerId?: string;
  /** For GitHub: the numeric user ID. */
  accountId?: string;
}

export async function syncGitHubIdentity(
  db: PrismaClient,
  account: SignInAccount,
  loginOf: (githubId: string) => Promise<string | null>,
): Promise<void> {
  const { userId, providerId, accountId } = account;
  if (providerId !== "github" || !userId || !accountId) return;
  if (!/^\d+$/.test(accountId)) return;
  // The login is only shown ("@login"): keep the old one if GitHub is down.
  const login = await loginOf(accountId).catch(() => null);
  await db.user.update({
    where: { id: userId },
    data: { githubId: accountId, ...(login && { login }) },
  });
}
