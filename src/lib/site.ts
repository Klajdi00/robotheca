export const siteName = "Robotheca";

/** The contact point for users and authorities (DSA Art. 11 and 12). */
export const contactEmail = "contact@robotheca.org";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100";

// Menu decision (2026-10-04): only link to pages that exist, never to the 404.
// Set `live: true` in the same change that builds the page.
const navItems = [
  { href: "/explore", label: "Explore", live: true },
  // The software catalogue and its "AI models" tab (Phase 10, 2026-10-16).
  { href: "/software", label: "Software", live: true },
  { href: "/parts", label: "What can I build?", live: true },
  { href: "/import", label: "Import from GitHub", live: true },
  { href: "/docs", label: "Docs", live: false },
];

export const mainNav = navItems.filter((item) => item.live);

export function isLive(href: string) {
  return mainNav.some((item) => item.href === href);
}

// GitHub login (Better Auth, Phase 5).
export const authLive = true;
