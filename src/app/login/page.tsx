import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GitHubSignIn } from "@/components/auth/github-sign-in";
import { EmailSignIn } from "@/components/auth/email-sign-in";
import { GoogleSignIn } from "@/components/auth/google-sign-in";
import { Container } from "@/components/layout/section";
import { emailSignInEnabled } from "@/lib/mail";
import { formStamp } from "@/lib/mail/sign-in-form";
import { getUser, googleEnabled, safeNext } from "@/lib/session";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to Robotheca with GitHub, Google or an email link. No passwords.",
  robots: { index: false },
};

/** What went wrong, from Better Auth's ?error=<code>. */
function errorMessage(code: string): string {
  if (code === "account_not_linked") {
    return "An account with this email address already exists. Sign in the way you did before, then link this one on your account page.";
  }
  if (code === "account_already_linked_to_different_user") {
    return "This account is already linked to another Robotheca account.";
  }
  if (code === "INVALID_TOKEN") {
    return "This sign-in link has expired or was already used.";
  }
  if (code === "invalid_email") {
    return "Please enter a valid email address.";
  }
  if (code === "too_many_links") {
    return "Too many sign-in links were asked for from your connection. Please wait an hour, or sign in with GitHub or Google.";
  }
  if (code === "email_busy") {
    return "Email sign-in is busy right now. Please try again later, or sign in with GitHub or Google.";
  }
  if (code === "throwaway_email") {
    return "Please use an email address you keep: throwaway addresses can't receive sign-in links here. You can also sign in with GitHub or Google.";
  }
  if (code === "form_expired") {
    return "This page was open for more than an hour. Please enter your email address again.";
  }
  if (code === "email_not_verified") {
    return "Your email address is not verified with this provider. Verify it there, then try again.";
  }
  return "Sign-in did not complete. Please try again.";
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const error = [params.error].flat().find((e) => typeof e === "string");
  const user = await getUser();
  // Signed in already: go on, unless a sign-in just failed. A rejected link
  // must say so, not drop the person back into the session they had.
  if (user && error === undefined) redirect(next);
  if (user) {
    return (
      <div className="flex-1 bg-bg text-text">
        <Container className="py-16 sm:py-20">
          <div className="flex max-w-[60ch] flex-col items-start gap-5">
            <h1 className="text-[clamp(32px,3.4vw,42px)] leading-tight font-extrabold">
              Sign-in did not change
            </h1>
            <p
              role="alert"
              className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
            >
              {errorMessage(error!)}
            </p>
            <p className="text-[17px] leading-relaxed text-text-2">
              You are still signed in as {user.email}.
            </p>
            <Link
              href={next}
              className="inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110"
            >
              Continue
            </Link>
          </div>
        </Container>
      </div>
    );
  }
  const google = googleEnabled();
  const email = emailSignInEnabled();

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-16 sm:py-20">
        <div className="flex max-w-[60ch] flex-col gap-5">
          <h1 className="text-[clamp(32px,3.4vw,42px)] leading-tight font-extrabold">
            Sign in to Robotheca
          </h1>
          <p className="text-[17px] leading-relaxed text-text-2">
            There are no passwords. Sign in with GitHub to import robots from
            your own repositories
            {google || email
              ? `, or with ${[google && "Google", email && "a link sent by email"].filter(Boolean).join(" or ")} to suggest robots (you can link GitHub later).`
              : "."}
          </p>
          {error !== undefined && (
            <p
              role="alert"
              className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
            >
              {errorMessage(error)}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <GitHubSignIn next={next} />
            {google && <GoogleSignIn next={next} />}
          </div>
          <p className="text-[14px] text-muted">
            Wrong GitHub account? Switch accounts on github.com first.
          </p>
          {email && <EmailSignIn next={next} stamp={formStamp()} />}
          <div className="flex flex-col gap-2 text-[14px] leading-relaxed text-muted">
            <p>
              Robotheca asks for your public profile (name, and your login and
              picture on GitHub) and your email address. It gets no access to
              your repositories: imports only read public repositories.
            </p>
            <p>
              What we store and why, and how to download or delete your data:{" "}
              <Link
                href="/privacy"
                className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-link-hover"
              >
                privacy
              </Link>
              .
            </p>
          </div>
        </div>
      </Container>
    </div>
  );
}
