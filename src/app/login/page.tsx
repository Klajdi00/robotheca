import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GitHubSignIn } from "@/components/auth/github-sign-in";
import { Container } from "@/components/layout/section";
import { getUser, safeNext } from "@/lib/session";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Robotheca with your GitHub account.",
  robots: { index: false },
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = safeNext(params.next);
  if (await getUser()) redirect(next);
  const failed = params.error !== undefined;

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-16 sm:py-20">
        <div className="flex max-w-[60ch] flex-col gap-5">
          <h1 className="text-[clamp(32px,3.4vw,42px)] leading-tight font-extrabold">
            Sign in with GitHub
          </h1>
          <p className="text-[17px] leading-relaxed text-text-2">
            Robotheca uses your GitHub account, so you can import your robots
            from your repositories. There is no separate password.
          </p>
          {failed && (
            <p
              role="alert"
              className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
            >
              GitHub sign-in did not complete. Please try again.
            </p>
          )}
          <div>
            <GitHubSignIn next={next} />
          </div>
          <div className="flex flex-col gap-2 text-[14px] leading-relaxed text-muted">
            <p>
              Robotheca asks GitHub for your public profile (name, login,
              picture) and your email address. It gets no access to your
              repositories: imports only read public repositories.
            </p>
            <p>
              We store your GitHub name, login, picture and email address, and
              nothing else about you.
            </p>
          </div>
        </div>
      </Container>
    </div>
  );
}
