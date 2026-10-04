import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma-client";

// GitHub login (Better Auth + Prisma). The route handler and login pages come
// in Phase 5; this config already defines the user, session and account
// tables. After changing it, regenerate them with `npm run auth:schema`.
// Server code only: no "server-only" import because the Better Auth CLI
// loads this file outside Next.js.

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
      mapProfileToUser: (profile) => ({
        githubId: String(profile.id),
        login: profile.login,
      }),
    },
  },
  user: {
    additionalFields: {
      // Filled from the GitHub profile, never from user input.
      githubId: { type: "string", required: false, input: false },
      login: { type: "string", required: false, input: false },
    },
  },
});
