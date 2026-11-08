import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DeleteAccountForm } from "@/components/account/delete-account-form";
import { GoogleMark } from "@/components/auth/google-sign-in";
import { Container } from "@/components/layout/section";
import { linkAccountAction } from "@/app/account/actions";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { emailSignInEnabled } from "@/lib/mail";
import { googleEnabled } from "@/lib/session";
import { workshopShown } from "@/lib/workshop";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false },
};

const LINK_ERRORS: Record<string, string> = {
  account_already_linked_to_different_user:
    "This account is already linked to another Robotheca account.",
  email_not_verified:
    "Your email address is not verified with this provider. Verify it there, then try again.",
  unable_to_link_account:
    "Your email address is not verified with this provider. Verify it there, then try again.",
};

const card =
  "flex flex-col gap-3 rounded-card border border-border bg-panel p-6";
const button =
  "inline-flex h-11 items-center gap-2 rounded-button border border-border-strong px-4 font-semibold hover:bg-panel-2";

export default async function AccountPage({
  searchParams,
}: PageProps<"/account">) {
  // Fresh, not from the session cookie cache: a link just made shows now.
  const session = await auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  });
  if (!session) redirect("/login?next=/account");
  const { user } = session;
  const params = await searchParams;
  const error = [params.error].flat().find((e) => typeof e === "string");
  const accounts = await db.account.findMany({
    where: { userId: user.id },
    select: { providerId: true, createdAt: true },
  });
  const has = (provider: string) =>
    accounts.some((a) => a.providerId === provider);
  const githubLogin = (user as { login?: string | null }).login;

  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-10 sm:py-14">
        <div className="flex max-w-[760px] flex-col gap-6">
          <h1 className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold">
            Your account
          </h1>
          <p className="text-[16px] text-text-2">
            {user.name} · {user.email}
          </p>
          {error !== undefined && (
            <p
              role="alert"
              className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
            >
              {LINK_ERRORS[error] ??
                "The account could not be linked. Please try again."}
            </p>
          )}

          <section aria-labelledby="sign-in-title" className={card}>
            <h2 id="sign-in-title" className="text-[20px] font-extrabold">
              How you sign in
            </h2>
            <ul className="flex flex-col gap-3 text-[15px]">
              <li className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  <span className="font-semibold">GitHub</span>
                  {has("github")
                    ? githubLogin
                      ? `: linked (@${githubLogin})`
                      : ": linked"
                    : ": not linked. Needed to publish your own repositories."}
                </span>
                {!has("github") && (
                  <form action={linkAccountAction.bind(null, "github")}>
                    <button type="submit" className={button}>
                      Link your GitHub account
                    </button>
                  </form>
                )}
              </li>
              {emailSignInEnabled() && (
                <li>
                  <span className="font-semibold">Email link</span>: sign-in
                  links go to {user.email}
                </li>
              )}
              {(googleEnabled() || has("google")) && (
                <li className="flex flex-wrap items-center justify-between gap-3">
                  <span>
                    <span className="font-semibold">Google</span>
                    {has("google") ? ": linked" : ": not linked"}
                  </span>
                  {!has("google") && googleEnabled() && (
                    <form action={linkAccountAction.bind(null, "google")}>
                      <button type="submit" className={button}>
                        <GoogleMark />
                        Link your Google account
                      </button>
                    </form>
                  )}
                </li>
              )}
            </ul>
          </section>

          <section aria-labelledby="favourites-title" className={card}>
            <h2 id="favourites-title" className="text-[20px] font-extrabold">
              Your favourites
            </h2>
            <p className="text-[15px] text-text-2">
              The robots, software and AI models you marked with the heart. Only
              you see them.
            </p>
            <div>
              <Link href="/account/favourites" className={button}>
                See your favourites
              </Link>
            </div>
          </section>

          {/* My workshop (track C), hidden until the owner approves its
              /privacy line (src/lib/workshop.ts). */}
          {workshopShown() && (
            <section aria-labelledby="workshop-title" className={card}>
              <h2 id="workshop-title" className="text-[20px] font-extrabold">
                My workshop
              </h2>
              <p className="text-[15px] text-text-2">
                Your tools, parts and budget: &ldquo;What can I build?&rdquo;
                shows first the robots you can build with them. Only you see it.
              </p>
              <div>
                <Link href="/account/workshop" className={button}>
                  Open your workshop
                </Link>
              </div>
            </section>
          )}

          <section aria-labelledby="data-title" className={card}>
            <h2 id="data-title" className="text-[20px] font-extrabold">
              Your data
            </h2>
            <p className="text-[15px] text-text-2">
              Everything Robotheca stores about you, as a JSON file: your
              profile, sign-ins, sessions, imports, favourites and the robots
              you manage or suggested.{" "}
              <Link
                href="/privacy"
                className="text-link underline underline-offset-4 hover:text-link-hover"
              >
                What we store and why
              </Link>
              .
            </p>
            <div>
              <a href="/account/data" download className={button}>
                Download my data
              </a>
            </div>
          </section>

          <section aria-labelledby="delete-title" className={card}>
            <h2 id="delete-title" className="text-[20px] font-extrabold">
              Delete your account
            </h2>
            <p className="text-[15px] text-text-2">
              Your profile, sign-ins, sessions, imports and favourites are
              deleted. Robots you published stay on Robotheca, credited to the
              creator of their repository, and keep linking to it.
            </p>
            <DeleteAccountForm />
          </section>
        </div>
      </Container>
    </div>
  );
}
