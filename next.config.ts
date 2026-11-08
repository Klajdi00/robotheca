import type { NextConfig } from "next";
import { readyCopyRewrites } from "./src/lib/ready-copies";
import { robothecaYamlRedirects } from "./src/lib/robot-yaml/moves";
import { slugRedirects } from "./src/lib/robots/slug-moves";

const nextConfig: NextConfig = {
  // The browser tests run their own dev server beside `npm run dev`, and two
  // dev servers cannot share a build folder (playwright.config.ts).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The floating dev badge covers page content in phone-sized tests.
  devIndicators: false,
  // The home page is a ready copy (the redesign's step 3): "/" is served
  // from an address with a part that changes, so the copy is made on its
  // first visit and kept 5 minutes, never at build time (no database
  // there). The destination is HOME_COPY_PATH in src/lib/site.ts (a test
  // checks they match).
  async rewrites() {
    // The catalogue pages' plain addresses are ready copies too, for a
    // traffic spike (track C item 3, src/lib/ready-copies.ts).
    return {
      beforeFiles: [
        { source: "/", destination: "/home/latest" },
        ...readyCopyRewrites(),
      ],
    };
  },
  // Crawlers ask for /favicon.ico (Googlebot twice a day, 404 until
  // 2026-10-30): the site's icon is src/app/icon.svg.
  // A robot whose address the owner moved keeps its old one as a redirect
  // (src/lib/robots/slug-moves.ts).
  async redirects() {
    return [
      { source: "/favicon.ico", destination: "/icon.svg", permanent: true },
      // Robot pages live under /robots/<slug> and the list at /explore: the
      // parent address leads to the list (a 404 until 2026-11-08).
      { source: "/robots", destination: "/explore", permanent: true },
      ...slugRedirects(),
      // robot.yaml became robotheca.yaml (src/lib/robot-yaml/moves.ts).
      ...robothecaYamlRedirects(),
    ];
  },
  // Send metadata (title, description) in the <head> for every client, not
  // streamed later: robot pages are small and SEO tools must always see it.
  htmlLimitedBots: /.*/,
  // The full check's build when this computer has little free memory (the
  // owner, 2026-11-04: so Chrome can stay open): one build worker, fewer
  // pages at a time. Slower, never used on the server
  // (scripts/e2e-prod.ts sets it).
  ...(process.env.ROBOTHECA_LOW_MEMORY_BUILD === "1" && {
    experimental: { cpus: 1, staticGenerationMaxConcurrency: 2 },
  }),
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
    // Fewer widths than Next's defaults (2026-10-11): every card listed 9
    // sizes of its photo, 141 KB of the home page's HTML. These cover the
    // site's images: cards (240px, half a phone screen), the robot photo
    // (800px, a full phone or tablet screen), list items, parts, avatars.
    deviceSizes: [640, 960, 1600],
    imageSizes: [32, 64, 96, 160, 256, 384],
    // A pinned commit never changes: cache optimized images for 30 days.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Never serve SVG from a repository (docs/SECURITY.md §1.4): the
    // optimizer checks the real type, so a renamed SVG is refused too.
    // Opened directly, an optimized image downloads and runs nothing.
    dangerouslyAllowSVG: false,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  // Files in public/ and the site's icon (track C item 3, a traffic
  // spike): browsers keep them a day, then may use them a week more while
  // they check for a new one. Their names never change when they do, so
  // never "immutable" (Next's own /_next/static files already are).
  async headers() {
    const day = "public, max-age=86400, stale-while-revalidate=604800";
    return [
      "/icon.svg",
      "/press/:file+",
      "/vendor/:path+",
      "/licenses/:path+",
    ].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: day }],
    }));
  },
};

export default nextConfig;
