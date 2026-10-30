import type { BetterAuthOptions } from "better-auth";
import { afterEach, describe, expect, it, vi } from "vitest";

// The sign-in rules of docs/SECURITY.md §2, as configured. Better Auth links
// an account automatically only when the provider says the email address is
// verified and the existing account's address is verified too, unless the
// provider is "trusted": none may be.

vi.mock("@/lib/prisma-client", () => ({ prisma: {} }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function options(): Promise<BetterAuthOptions> {
  return (await import("@/lib/auth")).auth.options;
}

/** Google's settings (an object here, never a function). */
async function google() {
  return (await options()).socialProviders?.google as
    { enabled?: boolean; mapProfileToUser?: (p: never) => unknown } | undefined;
}

// Loading Better Auth takes a few seconds while other test files run, and
// once took 39 seconds with about 3.5 GB free (2026-10-16).
describe("auth options", { timeout: 60_000 }, () => {
  it("links accounts only on verified email addresses", async () => {
    const linking = (await options()).account?.accountLinking;
    expect(linking?.enabled).toBe(true);
    expect(linking?.trustedProviders).toBeUndefined();
    expect(linking?.requireLocalEmailVerified).not.toBe(false);
    expect(linking?.disableImplicitLinking).not.toBe(true);
    // Linking renames nobody; the GitHub ID and login come from the
    // account hooks (tests/db/github-sign-in.test.ts runs a real sign-in).
    expect(linking?.updateUserInfoOnLink).toBe(false);
    const hooks = (await options()).databaseHooks?.account;
    expect(hooks?.create?.after).toBeTypeOf("function");
    expect(hooks?.update?.after).toBeTypeOf("function");
  });

  it("lets people choose their GitHub account (2026-10-23)", async () => {
    const github = (await options()).socialProviders?.github as
      { prompt?: string } | undefined;
    expect(github?.prompt).toBe("select_account");
  });

  it("has no passwords, and lets people delete their account", async () => {
    const o = await options();
    expect(o.emailAndPassword?.enabled).not.toBe(true);
    expect(o.user?.deleteUser?.enabled).toBe(true);
    // No email verification step: a fresh session is required instead.
    expect(o.user?.deleteUser?.sendDeleteAccountVerification).toBeUndefined();
    expect(o.account?.encryptOAuthTokens).toBe(true);
  });

  it("sends single-use email links, valid 10 minutes, stored hashed", async () => {
    const plugin = (await options()).plugins?.find(
      (p) => p.id === "magic-link",
    ) as { options?: { expiresIn?: number; storeToken?: unknown } } | undefined;
    expect(plugin?.options).toMatchObject({
      expiresIn: 600,
      storeToken: "hashed",
    });
  });

  it("sends email links through the sign-in form only (2026-10-30)", async () => {
    // The form checks for bots first (src/app/login/actions.ts); the
    // plugin's own address would skip them. The link itself still works.
    const disabled = (await options()).disabledPaths ?? [];
    expect(disabled).toContain("/sign-in/magic-link");
    expect(disabled).not.toContain("/magic-link/verify");
  });

  it("offers Google only when it is configured", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "");
    expect((await google())?.enabled).toBe(false);
    vi.resetModules();
    vi.stubEnv("GOOGLE_CLIENT_ID", "id");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
    const settings = await google();
    expect(settings?.enabled).toBe(true);
    // The Google photo is not kept.
    expect(
      settings?.mapProfileToUser?.({
        picture: "https://lh3.googleusercontent.com/a/x",
      } as never),
    ).toEqual({ image: undefined });
  });
});
