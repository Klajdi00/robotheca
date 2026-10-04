import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "./prisma-client";

// GitHub login (Better Auth + Prisma), routes under /api/auth. After changing
// this file, regenerate the tables with `npm run auth:schema`.
// Server code only: no "server-only" import because the Better Auth CLI
// loads this file outside Next.js.
// The secret comes from BETTER_AUTH_SECRET and the base URL from
// BETTER_AUTH_URL (Better Auth reads both from the environment).

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
      // Default scopes only (read:user, user:email): no repository access.
      // Keep name, avatar and login in step with GitHub at each sign-in.
      overrideUserInfoOnSignIn: true,
      mapProfileToUser: (profile) => ({
        githubId: String(profile.id),
        login: profile.login,
      }),
    },
  },
  account: {
    // GitHub tokens are stored encrypted (they are not used by Robotheca:
    // public data is read with the server token).
    encryptOAuthTokens: true,
  },
  session: {
    // A signed cookie spares a database query on every page view.
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  user: {
    additionalFields: {
      // Filled from the GitHub profile, never from user input.
      githubId: { type: "string", required: false, input: false },
      login: { type: "string", required: false, input: false },
    },
  },
  // Lets Server Actions set and clear the session cookies.
  plugins: [nextCookies()],
});
