import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";
import { TEST_DATABASE_URL } from "./setup";

// A real GitHub sign-in through Better Auth, with GitHub's answers faked:
// the GitHub ID and login must end up on the user (ownership and admin
// rights depend on them). Missed before (2026-10-05): Better Auth never
// copied them from the profile, and the other tests create users directly.

// Loaded after the environment points at the test database: the shared
// client that Better Auth uses is created when its module loads.
let db: PrismaClient;
const BASE = "http://localhost:3100";
const EMAIL = "oauth-alice@example.com";
const GOOGLE_EMAIL = "oauth-carol@example.com";

function fakeProviders(realFetch: typeof fetch): typeof fetch {
  return async (input, init) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    if (url.startsWith("https://github.com/login/oauth/access_token")) {
      return Response.json({
        access_token: "gho_test",
        token_type: "bearer",
        scope: "read:user,user:email",
      });
    }
    if (url === "https://api.github.com/user") {
      return Response.json({
        id: 1001,
        login: "alice",
        name: "Alice",
        email: EMAIL,
        avatar_url: "https://avatars.githubusercontent.com/u/1001?v=4",
      });
    }
    if (url === "https://api.github.com/user/emails") {
      return Response.json([{ email: EMAIL, primary: true, verified: true }]);
    }
    return realFetch(input, init);
  };
}

async function auth() {
  return (await import("@/lib/auth")).auth;
}

/** Start a GitHub sign-in, then come back from GitHub with a code. */
async function signInWithGitHub(cookie = "") {
  const a = await auth();
  const start = await a.handler(
    new Request(`${BASE}/api/auth/sign-in/social`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: BASE, cookie },
      body: JSON.stringify({ provider: "github", callbackURL: "/" }),
    }),
  );
  const { url } = (await start.json()) as { url: string };
  // GitHub shows its account picker every time (2026-10-23).
  expect(new URL(url).searchParams.get("prompt")).toBe("select_account");
  const state = new URL(url).searchParams.get("state");
  const cookies = [
    cookie,
    ...start.headers.getSetCookie().map((c) => c.split(";")[0]),
  ]
    .filter(Boolean)
    .join("; ");
  return a.handler(
    new Request(
      `${BASE}/api/auth/callback/github?code=test-code&state=${state}`,
      { headers: { cookie: cookies } },
    ),
  );
}

beforeAll(async () => {
  vi.stubEnv("DATABASE_URL", TEST_DATABASE_URL);
  vi.stubEnv("BETTER_AUTH_SECRET", "a-test-secret-for-the-sign-in-test-only");
  vi.stubEnv("BETTER_AUTH_URL", BASE);
  vi.stubEnv("GITHUB_CLIENT_ID", "test-id");
  vi.stubEnv("GITHUB_CLIENT_SECRET", "test-secret");
  // GitHub logins are looked up in tests/fixtures/github (1001 = alice).
  vi.stubEnv("ROBOTHECA_TEST_MODE", "1");
  vi.stubGlobal("fetch", fakeProviders(globalThis.fetch));
  db = (await import("@/lib/prisma-client")).prisma;
  await db.user.deleteMany({ where: { email: { in: [EMAIL, GOOGLE_EMAIL] } } });
});

afterAll(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await db.user.deleteMany({ where: { email: { in: [EMAIL, GOOGLE_EMAIL] } } });
});

describe("GitHub sign-in", { timeout: 30_000 }, () => {
  it("stores the GitHub ID and login at sign-up", async () => {
    const back = await signInWithGitHub();
    expect(back.status).toBe(302);
    expect(back.headers.get("location")).not.toContain("error");
    expect(
      await db.user.findUniqueOrThrow({ where: { email: EMAIL } }),
    ).toMatchObject({ githubId: "1001", login: "alice", emailVerified: true });
  });

  it("restores them at the next sign-in if they are missing", async () => {
    await db.user.update({
      where: { email: EMAIL },
      data: { githubId: null, login: null },
    });
    const back = await signInWithGitHub();
    expect(back.headers.get("location")).not.toContain("error");
    expect(
      await db.user.findUniqueOrThrow({ where: { email: EMAIL } }),
    ).toMatchObject({ githubId: "1001", login: "alice" });
  });

  it("sets them when a Google-only person links GitHub, and keeps their name", async () => {
    const carol = await db.user.create({
      data: {
        id: "oauth-carol",
        name: "Carol from Google",
        email: GOOGLE_EMAIL,
        emailVerified: true,
        accounts: {
          create: {
            id: "oauth-carol-g",
            accountId: "g-9",
            providerId: "google",
          },
        },
      },
    });
    // Alice's GitHub account moves to Carol, as an explicit link would do.
    await db.user.deleteMany({ where: { email: EMAIL } });
    const { syncGitHubIdentity } = await import("@/lib/github-identity");
    await syncGitHubIdentity(
      db,
      { userId: carol.id, providerId: "github", accountId: "1001" },
      async () => "alice",
    );
    expect(
      await db.user.findUniqueOrThrow({ where: { id: carol.id } }),
    ).toMatchObject({
      name: "Carol from Google",
      githubId: "1001",
      login: "alice",
    });
  });

  it("ignores other providers and keeps the old login when GitHub is down", async () => {
    const { syncGitHubIdentity } = await import("@/lib/github-identity");
    await syncGitHubIdentity(
      db,
      { userId: "oauth-carol", providerId: "google", accountId: "g-9" },
      async () => "nobody",
    );
    await syncGitHubIdentity(
      db,
      { userId: "oauth-carol", providerId: "github", accountId: "1001" },
      async () => {
        throw new Error("GitHub is down");
      },
    );
    expect(
      await db.user.findUniqueOrThrow({ where: { id: "oauth-carol" } }),
    ).toMatchObject({ githubId: "1001", login: "alice" });
  });
});
