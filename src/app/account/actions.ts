"use server";

import { isAPIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUser, googleEnabled } from "@/lib/session";

// The account page's actions. Each one checks the signed-in user again:
// Server Actions can be called directly.

/** Link GitHub or Google to the signed-in account, then come back. */
export async function linkAccountAction(provider: "github" | "google") {
  if (!(await getUser())) redirect("/login?next=/account");
  if (provider === "google" && !googleEnabled()) redirect("/account");
  const { url } = await auth.api.linkSocialAccount({
    body: { provider, callbackURL: "/account", errorCallbackURL: "/account" },
    headers: await headers(),
  });
  redirect(url || "/account?error=unavailable");
}

/** Sign out, then sign in again (a fresh session, to delete the account). */
export async function signInAgainAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login?next=/account");
}

export interface DeleteState {
  error?: "confirm" | "sign_in_again" | "failed";
}

/**
 * "Delete my account": the user, their sessions, linked accounts and
 * imports. Published robots stay, under their source creator.
 */
export async function deleteAccountAction(
  _prev: DeleteState,
  form: FormData,
): Promise<DeleteState> {
  if (!(await getUser())) redirect("/login?next=/account");
  if (form.get("confirm") !== "yes") return { error: "confirm" };
  try {
    await auth.api.deleteUser({ body: {}, headers: await headers() });
  } catch (e) {
    // Without a password, Better Auth wants a recent sign-in.
    if (isAPIError(e) && e.body?.code === "SESSION_EXPIRED") {
      return { error: "sign_in_again" };
    }
    console.error("Account deletion failed:", e);
    return { error: "failed" };
  }
  redirect("/account/deleted");
}
