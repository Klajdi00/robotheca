import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GitHubSignIn } from "@/components/auth/github-sign-in";
import { GoogleSignIn } from "@/components/auth/google-sign-in";
import { Container } from "@/components/layout/section";
import { getUser, googleEnabled, safeNext } from "@/lib/session";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Robotheca with GitHub or Google. No passwords.",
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
  if (code === "email_not_verified") {
    return "Your email address is not verified with this provider. Verify it there, then try again.";
  }
  return "Sign-in did not complete. Please try again.";
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = safeNext(params.next);
  if (await getUser()) redirect(next);
  const error = [params.error].flat().find((e) => typeof e === "string");
  const google = googleEnabled();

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
            {google
              ? ", or with Google to suggest robots (you can link GitHub later)."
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
