import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The browser tests run their own dev server beside `npm run dev`, and two
  // dev servers cannot share a build folder (playwright.config.ts).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The floating dev badge covers page content in phone-sized tests.
  devIndicators: false,
  // Send metadata (title, description) in the <head> for every client, not
  // streamed later: robot pages are small and SEO tools must always see it.
  htmlLimitedBots: /.*/,
  turbopack: {
    resolveAlias: {
      // MuJoCo's loader imports Node's "module" only when it runs in Node
      // ("Try it in the browser", src/components/simulate).
      module: { browser: "./src/lib/simulate/no-node-module.ts" },
    },
  },
  images: {
    // Robot photos come from their repositories, at a pinned commit, and are
    // resized here (originals can be several MB).
    remotePatterns: [
      new URL("https://raw.githubusercontent.com/**"),
      // Pictures kept in Git LFS (guides, project files).
      new URL("https://media.githubusercontent.com/media/**"),
      // GitHub profile pictures of signed-in users, exactly as
      // src/lib/avatar.ts builds them (/u/<id>?v=4). A URL pattern
      // (new URL) would refuse the query string and crash the header.
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        pathname: "/u/*",
        search: "?v=4",
      },
    ],
    formats: ["image/avif", "image/webp"],
    // A pinned commit never changes: cache optimized images for 30 days.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Never serve SVG from a repository (docs/SECURITY.md §1.4): the
    // optimizer checks the real type, so a renamed SVG is refused too.
    // Opened directly, an optimized image downloads and runs nothing.
    dangerouslyAllowSVG: false,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
