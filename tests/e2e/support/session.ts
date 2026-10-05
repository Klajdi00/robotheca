import "dotenv/config";
import type { BrowserContext } from "@playwright/test";
import { betterAuth } from "better-auth";
import { testUtils } from "better-auth/plugins";
import { Pool } from "pg";

// Signed-in browser tests without GitHub: a test-only Better Auth instance
// (same database and secret as the app) creates the session, and its cookie
// goes into the browser. The app itself never loads the test helpers.
// Plain `pg` here: Playwright compiles tests to CommonJS, which cannot load
// the generated Prisma client (an ES module).

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const testAuth = betterAuth({
  baseURL: "http://localhost:3100",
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

/** People in the GitHub fixtures (tests/fixtures/github/_users.json). */
export const PEOPLE = {
  alice: { id: "e2e-alice", login: "alice", githubId: "1001" },
  bob: { id: "e2e-bob", login: "bob", githubId: "1002" },
  admin: { id: "e2e-admin", login: "admin", githubId: "9999" },
} as const;

export async function signInAs(
  context: BrowserContext,
  who: keyof typeof PEOPLE,
) {
  const p = PEOPLE[who];
  // Like a real GitHub sign-in, the user has a GitHub profile picture.
  await pool.query(
    `INSERT INTO "user" (id, name, email, "emailVerified", "githubId", login, image, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, true, $4, $2, $5, now(), now())
     ON CONFLICT (id) DO UPDATE SET image = EXCLUDED.image`,
    [
      p.id,
      p.login,
      `${p.login}@example.com`,
      p.githubId,
      `https://avatars.githubusercontent.com/u/${p.githubId}?v=4`,
    ],
  );
  const ctx = await testAuth.$context;
  const cookies = await ctx.test.getCookies({
    userId: p.id,
    domain: "localhost",
  });
  await context.addCookies(cookies);
}
