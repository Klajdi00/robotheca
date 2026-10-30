import throwaway from "./throwaway-domains.json";

// No sign-in links to known throwaway email domains (docs/SIGNUP_SPAM.md,
// the owner's yes of 2026-10-30): the open list kept in
// throwaway-domains.json (CC0 1.0), refreshed by hand with
// `npm run mail:throwaway`. The page says so plainly.

const THROWAWAY = new Set(throwaway.domains);

/** Where the list comes from, and how long it is. */
export const THROWAWAY_SOURCE = {
  source: throwaway.source,
  read: throwaway.read,
  count: THROWAWAY.size,
};

/**
 * Whether the address is at a known throwaway domain, or under one
 * (x.mailinator.com is mailinator.com).
 */
export function isThrowaway(email: string): boolean {
  const host = email
    .slice(email.lastIndexOf("@") + 1)
    .trim()
    .toLowerCase()
    .replace(/\.$/, "");
  const labels = host.split(".");
  for (let i = 0; i < labels.length - 1; i++) {
    if (THROWAWAY.has(labels.slice(i).join("."))) return true;
  }
  return false;
}
