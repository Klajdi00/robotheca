export const siteName = "Robotheca";

/** The contact point for users and authorities (DSA Art. 11 and 12). */
export const contactEmail = "contact@robotheca.org";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100";

/**
 * Robotheca's own accounts (the owner, 2026-10-24): links in the footer and
 * "sameAs" in the home page's Organization data. Links only: no feeds,
 * widgets or scripts from these platforms (no cookies, as /privacy says).
 */
export const socialLinks = [
  { name: "X", href: "https://x.com/Robotheca" },
  { name: "Instagram", href: "https://www.instagram.com/robotheca_org/" },
  { name: "TikTok", href: "https://www.tiktok.com/@robotheca" },
  { name: "GitHub", href: "https://github.com/robotheca" },
] as const;

// Menu decision (2026-10-04): only link to pages that exist, never to the 404.
// Set `live: true` in the same change that builds the page.
// Explore holds three tabs, Robots, Software and AI models, like Hugging
// Face (the owner, 2026-10-16): it is the current item on all of them and
// on search results.
const navItems: Array<{
  href: string;
  label: string;
  live: boolean;
  /** Other addresses where this item is the current one. */
  also?: string[];
}> = [
  {
    href: "/explore",
    label: "Explore",
    live: true,
    also: ["/software", "/ai-models", "/search"],
  },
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
