import type { PrismaClient } from "@/generated/prisma/client";
import type { Email } from "./index";

// The sign-in link email (Better Auth magic links, docs/SECURITY.md §2):
// valid 10 minutes, single use, at most a few per address at a time.

export const LINK_MINUTES = 10;
/** Unexpired links one address can have; more are silently not sent. */
export const MAX_LINKS_PER_ADDRESS = 3;

/**
 * Unexpired sign-in links for this address. Better Auth keeps each one in
 * the Verification table, its value a JSON record with the address.
 */
export async function pendingLinks(
  db: PrismaClient,
  email: string,
): Promise<number> {
  return db.verification.count({
    where: {
      expiresAt: { gt: new Date() },
      value: { contains: `"email":${JSON.stringify(email)}` },
    },
  });
}

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export function signInEmail(to: string, url: string): Email {
  const subject = "Your Robotheca sign-in link";
  const text = [
    "Use this link to sign in to Robotheca. It works once, within the next",
    `${LINK_MINUTES} minutes:`,
    "",
    url,
    "",
    "If you did not ask for it, ignore this email: nobody can sign in",
    "without the link.",
  ].join("\n");
  const html = `<!doctype html><html lang="en"><body style="font-family:system-ui,sans-serif;line-height:1.5;color:#111">
<p>Use this link to sign in to Robotheca. It works once, within the next ${LINK_MINUTES} minutes:</p>
<p><a href="${escape(url)}" style="font-weight:bold">Sign in to Robotheca</a></p>
<p style="color:#555;font-size:14px">If the button does not work, copy this address into your browser:<br>${escape(url)}</p>
<p style="color:#555;font-size:14px">If you did not ask for it, ignore this email: nobody can sign in without the link.</p>
</body></html>`;
  return { to, subject, text, html };
}
