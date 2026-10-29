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
// The redesign's menu (docs/REDESIGN_PLAN.md, 2026-10-28): the three
// catalogues by name, collections and "What can I build?"; "Import from
// GitHub" sits at the right of the header.
const navItems: Array<{
  href: string;
  label: string;
  live: boolean;
  /** Other addresses where this item is the current one. */
  also?: string[];
}> = [
  {
    href: "/explore",
    label: "Robots",
    live: true,
    also: ["/robots", "/search"],
  },
  { href: "/software", label: "Software", live: true },
  { href: "/ai-models", label: "AI models", live: true },
  { href: "/collections", label: "Collections", live: true },
  { href: "/parts", label: "What can I build?", live: true },
  { href: "/docs", label: "Docs", live: false },
];

export const mainNav = navItems.filter((item) => item.live);

/** Pages linked outside the menu (the header's right side). */
const otherLivePages = ["/import"];

export function isLive(href: string) {
  return (
    mainNav.some((item) => item.href === href) || otherLivePages.includes(href)
  );
}

// GitHub login (Better Auth, Phase 5).
export const authLive = true;

/**
 * Where the home page's ready copy lives (the redesign's step 3): "/" is
 * rewritten here (next.config.ts), so the page is made on its first visit
 * and kept 5 minutes, never at build time (the build has no database).
 * Visitors only ever see "/"; useSitePath() maps it back for components.
 */
export const HOME_COPY_PATH = "/home/latest";
