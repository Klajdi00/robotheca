// GitHub's own pages, whose links look like "owner/name" but are no
// repository (github.com/topics/robot, github.com/orgs/x). Pure.
export const GITHUB_PAGES: ReadonlySet<string> = new Set([
  "orgs",
  "topics",
  "features",
  "sponsors",
  "marketplace",
  "about",
  "settings",
  "login",
  "search",
  "collections",
  "explore",
  "trending",
]);
