"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { emailSignInEnabled } from "@/lib/mail";
import { signInLimitCode } from "@/lib/mail/sign-in-limits";
import { googleEnabled, safeNext } from "@/lib/session";

// Sign in with GitHub, Google or an email link (no passwords). Better Auth adds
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

/** A plausible email address (Better Auth checks it again). */
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,63}$/;

/**
 * Email a sign-in link, then say the same thing whatever happened: an
 * account or not, a link sent or held back by the per-address limit.
 */
export async function signInWithEmail(formData: FormData) {
  if (!emailSignInEnabled()) redirect("/login");
  const next = safeNext(formData.get("next"));
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL.test(email) || email.length > 254) {
    redirect(`/login?error=invalid_email&next=${encodeURIComponent(next)}`);
  }
  try {
    await auth.api.signInMagicLink({
      body: {
        email,
        // A new account starts with the address's first part as its name.
        name: email.split("@")[0],
        callbackURL: next,
        newUserCallbackURL: next,
        errorCallbackURL: "/login",
      },
      headers: await headers(),
    });
  } catch (e) {
    // Too many links from this connection, or for the whole site
    // (sign-in-limits.ts): the page says which.
    const limit = signInLimitCode(e);
    if (limit) {
      redirect(`/login?error=${limit}&next=${encodeURIComponent(next)}`);
    }
    console.error("Sign-in link not sent:", e);
    redirect("/login?error=unavailable");
  }
  redirect("/login/check-email");
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
