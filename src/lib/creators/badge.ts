import { siteUrl } from "@/lib/site";

// The "Listed on Robotheca" badge (/robots/<slug>/badge.svg: text only, no
// logo) as Markdown for a creator's README, linking to the robot's page.
// The robot page offers it with the score badge (readme-badges.tsx); the
// manage page and the generator offer this one.

export function listedBadgeMarkdown(slug: string): string {
  const page = `${siteUrl}/robots/${slug}`;
  return `[![Listed on Robotheca](${page}/badge.svg)](${page})`;
}
