import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins";
import {
  countSignIn,
  countSignInLink,
  type SignInLinkOutcome,
} from "./admin/stats";
import { githubReader } from "./github";
import { syncGitHubIdentity } from "./github-identity";
import { mailer } from "./mail";
import {
  LINK_MINUTES,
  MAX_LINKS_PER_ADDRESS,
  pendingLinks,
  signInEmail,
} from "./mail/sign-in-link";
import { prisma } from "./prisma-client";
import { forgetInterestsOf } from "./build-interest/store";
import { forgetSuggestionsOf } from "./suggestions/store";
import { testMode } from "./test-mode";
import { clientIp, signInLimits } from "./mail/sign-in-limits";

/** Browser tests send many links from one connection: far higher limits. */
const linkLimits = signInLimits(testMode() ? 100 : 1);

/**
 * Counts what happened to a sign-in link request (admin stats, the owner,
 * 2026-10-30): a number only. A failure never stops anyone signing in.
 */
export async function countLinkRequest(
  outcome: SignInLinkOutcome,
): Promise<void> {
  try {
    await countSignInLink(prisma, outcome);
  } catch (e) {
    console.error("sign-in link count failed", e);
  }
}

// Sign-in with GitHub, Google or an email link (Better Auth + Prisma),
// routes under /api/auth, no passwords. After changing this file, regenerate the tables
// with `npm run auth:schema`.
// Server code only: no "server-only" import because the Better Auth CLI
// loads this file outside Next.js.
// The secret comes from BETTER_AUTH_SECRET and the base URL from
// BETTER_AUTH_URL (Better Auth reads both from the environment).

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  // Sign-in links are asked for through the sign-in form only
  // (src/app/login/actions.ts), which checks for bots first
  // (sign-in-form.ts, throwaway.ts): the plugin's own web address answers
  // 404, so no request can skip those checks. The link in the email
  // (/magic-link/verify) still works.
  disabledPaths: ["/sign-in/magic-link"],
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
      // Default scopes only (read:user, user:email): no repository access.
      // Keep name and avatar in step with GitHub at each sign-in. The GitHub
      // ID and login are set by the account hooks below, not from the
      // profile (src/lib/github-identity.ts says why).
      overrideUserInfoOnSignIn: true,
      // GitHub's account picker every time ("Forces the account picker to
      // appear if set to select_account", GitHub's OAuth docs, 2026-10-23):
      // otherwise GitHub signs in silently with the account open on
      // github.com, and a person with two accounts cannot choose.
      prompt: "select_account",
    },
    google: {
      // Only when configured (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET).
      enabled: !!process.env.GOOGLE_CLIENT_ID,
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      // Default scopes only (openid, email, profile). The Google photo is
      // not stored: pictures come from GitHub only (next.config.ts).
      mapProfileToUser: () => ({ image: undefined }),
    },
  },
  account: {
    // OAuth tokens are stored encrypted (Robotheca does not use them: public
    // data is read with the server token).
    encryptOAuthTokens: true,
    accountLinking: {
      // Signing in with the other provider links the accounts only when
      // both say the email address is verified (docs/SECURITY.md §2): no
      // trusted providers, and requireLocalEmailVerified stays on.
      enabled: true,
      // A signed-in person linking a second account (/account) proves they
      // control both, so the two addresses may differ.
      allowDifferentEmails: true,
      // Linking does not rename anyone: the name stays as it was. (Linking
      // GitHub sets githubId and login through the account hooks.)
      updateUserInfoOnLink: false,
    },
  },
  session: {
    // A signed cookie spares a database query on every page view.
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  // The GitHub ID and login, from the GitHub sign-in itself: at sign-up, at
  // linking, and at every GitHub sign-in (which updates the account).
  databaseHooks: {
    // Sign-ins per day for the admins' stats (2026-10-21): a number only.
    // A failure never stops anyone signing in.
    session: {
      create: {
        after: async () => {
          try {
            await countSignIn(prisma);
          } catch (e) {
            console.error("sign-in count failed", e);
          }
        },
      },
    },
    account: {
      create: {
        after: (account) =>
          syncGitHubIdentity(prisma, account, (id) =>
            githubReader().loginOf(id),
          ),
      },
      update: {
        after: (account) =>
          syncGitHubIdentity(prisma, account, (id) =>
            githubReader().loginOf(id),
          ),
      },
    },
  },
  user: {
    // "Delete my account" (/account): sessions, linked accounts and the
    // user's imports go; published robots stay, under their source creator
    // (Robot.ownerId and suggestedById are set to null by the database).
    // Without a password, Better Auth asks for a fresh session (signed in
    // within the last day).
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        // robotheca.yaml generator requests name who asked (track A).
        await prisma.robothecaYamlProposal.deleteMany({
          where: { userId: user.id },
        });
        // Suggested corrections (track A, B12): the accepted ones stay on
        // their page, credited to "a Robotheca member".
        await forgetSuggestionsOf(prisma, user.id);
        // "I'd build this" marks (track A, B13) go with the account.
        await forgetInterestsOf(prisma, user.id);
        await prisma.importJob.updateMany({
          where: { reviewedById: user.id },
          data: { reviewedById: null },
        });
      },
    },
    additionalFields: {
      // Filled from the GitHub profile, never from user input.
      githubId: { type: "string", required: false, input: false },
      login: { type: "string", required: false, input: false },
    },
  },
  plugins: [
    // Email sign-in links (docs/SECURITY.md §2): single use (the plugin
    // consumes a token on first use), valid 10 minutes, stored hashed,
    // rate-limited per IP by Better Auth (in production) and per address
    // here. The answer is the same whatever the address.
    magicLink({
      expiresIn: LINK_MINUTES * 60,
      storeToken: "hashed",
      // Browser tests send several links from one address in a minute.
      rateLimit: { window: 60, max: testMode() ? 100 : 5 },
      sendMagicLink: async ({ email, url }, ctx) => {
        const mail = mailer();
        if (!mail) throw new Error("Email sign-in is not configured");
        // Per connection, per inbox and in all (sign-in-limits.ts, the
        // owner, 2026-10-28): too many from one connection, or for the
        // whole site, says so; an inbox that had enough gets nothing, and
        // the page says the same.
        const ip = clientIp(ctx?.headers ?? ctx?.request?.headers);
        let verdict: "send" | "skip";
        try {
          verdict = linkLimits.check(ip, email);
        } catch (e) {
          await countLinkRequest("linksRefused");
          throw e;
        }
        // Over the limit: nothing is sent, and the page says the same.
        if (
          verdict === "skip" ||
          (await pendingLinks(prisma, email)) > MAX_LINKS_PER_ADDRESS
        ) {
          await countLinkRequest("linksHeld");
          return;
        }
        await mail.send(signInEmail(email, url));
        await countLinkRequest("linksSent");
      },
    }),
    // Lets Server Actions set and clear the session cookies (keep last).
    nextCookies(),
  ],
});
