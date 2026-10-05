"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { googleEnabled, safeNext } from "@/lib/session";

// Sign in with GitHub or Google (no passwords). Better Auth adds
// ?error=<code> to /login when a sign-in does not complete.

async function signIn(provider: "github" | "google", formData: FormData) {
  const next = safeNext(formData.get("next"));
  const { url } = await auth.api.signInSocial({
    body: { provider, callbackURL: next, errorCallbackURL: "/login" },
    headers: await headers(),
  });
  if (!url) redirect("/login?error=unavailable");
  redirect(url);
}

/** Start the GitHub sign-in, then come back to `next`. */
export async function signInWithGitHub(formData: FormData) {
  await signIn("github", formData);
}

/** Start the Google sign-in (when configured), then come back to `next`. */
export async function signInWithGoogle(formData: FormData) {
  if (!googleEnabled()) redirect("/login");
  await signIn("google", formData);
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
