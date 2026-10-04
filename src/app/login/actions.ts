"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { safeNext } from "@/lib/session";

/** Start the GitHub sign-in, then come back to `next`. */
export async function signInWithGitHub(formData: FormData) {
  const next = safeNext(formData.get("next"));
  const { url } = await auth.api.signInSocial({
    body: {
      provider: "github",
      callbackURL: next,
      errorCallbackURL: "/login?error=github",
    },
    headers: await headers(),
  });
  if (!url) redirect("/login?error=github");
  redirect(url);
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
