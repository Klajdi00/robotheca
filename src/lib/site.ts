export const siteName = "Robotheca";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100";

// Only pages that are part of the MVP (docs/PLAN.md). Components, AI models and
// Community from the home mockup are not built yet, see docs/OPEN_QUESTIONS.md.
export const mainNav = [
  { href: "/explore", label: "Explore" },
  { href: "/import", label: "Import from GitHub" },
  { href: "/docs", label: "Docs" },
] as const;
