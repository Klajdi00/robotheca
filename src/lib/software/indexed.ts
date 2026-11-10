// Which software and AI model pages search engines index (the owner's OK
// of 2026-11-09, the Search Console review a2): those a listed robot on
// Robotheca links to (uses it or can run it). The others stay on the site
// with noindex, out of the sitemap (getSoftwareSlugs), and come back by
// themselves once a robot links to them. Pure: tested.

/** Whether a software page is indexed, from the robots linked to it. */
export function softwareIndexed(robotsLinked: number): boolean {
  return robotsLinked > 0;
}
