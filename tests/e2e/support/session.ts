import "dotenv/config";
import type { BrowserContext } from "@playwright/test";
import { betterAuth } from "better-auth";
import { testUtils } from "better-auth/plugins";
import { Pool } from "pg";
import { E2E_BASE_URL, E2E_DATABASE_URL } from "./test-env";

// Signed-in browser tests without GitHub: a test-only Better Auth instance
// (same database and secret as the app) creates the session, and its cookie
// goes into the browser. The app itself never loads the test helpers.
// Plain `pg` here: Playwright compiles tests to CommonJS, which cannot load
// the generated Prisma client (an ES module).

export const pool = new Pool({ connectionString: E2E_DATABASE_URL });

const testAuth = betterAuth({
  baseURL: E2E_BASE_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: pool,
  user: {
    additionalFields: {
      githubId: { type: "string", required: false, input: false },
      login: { type: "string", required: false, input: false },
    },
  },
  plugins: [testUtils()],
});

/** Someone who signs in, with GitHub (a login and ID) or Google only. */
export interface Person {
  id: string;
  name: string;
  email?: string;
  login?: string;
  githubId?: string;
  /** Google only: the Google account ID. */
  googleId?: string;
}

/** People in the GitHub fixtures (tests/fixtures/github/_users.json). */
export const PEOPLE = {
  alice: { id: "e2e-alice", name: "alice", login: "alice", githubId: "1001" },
  bob: { id: "e2e-bob", name: "bob", login: "bob", githubId: "1002" },
  admin: { id: "e2e-admin", name: "admin", login: "admin", githubId: "9999" },
} as const satisfies Record<string, Person>;

/** A user, their sign-in account and a session cookie in the browser. */
export async function signInAs(
  context: BrowserContext,
  who: keyof typeof PEOPLE | Person,
) {
  const p: Person = typeof who === "string" ? PEOPLE[who] : who;
  const email = p.email ?? `${p.login ?? p.id}@example.com`;
  // Like a real GitHub sign-in, a GitHub user has a GitHub profile picture.
  const image = p.githubId
    ? `https://avatars.githubusercontent.com/u/${p.githubId}?v=4`
    : null;
  await pool.query(
    `INSERT INTO "user" (id, name, email, "emailVerified", "githubId", login, image, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, true, $4, $5, $6, now(), now())
     ON CONFLICT (id) DO UPDATE SET image = EXCLUDED.image`,
    [p.id, p.name, email, p.githubId ?? null, p.login ?? null, image],
  );
  const provider = p.githubId ? "github" : "google";
  await pool.query(
    `INSERT INTO "account" (id, "accountId", "providerId", "userId", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, now(), now()) ON CONFLICT (id) DO NOTHING`,
    [`${p.id}-${provider}`, p.githubId ?? p.googleId ?? p.id, provider, p.id],
  );
  const ctx = await testAuth.$context;
  const cookies = await ctx.test.getCookies({
    userId: p.id,
    domain: "localhost",
  });
  await context.addCookies(cookies);
}
