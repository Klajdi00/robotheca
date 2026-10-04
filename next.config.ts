import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The floating dev badge covers page content in phone-sized tests.
  devIndicators: false,
  // Send metadata (title, description) in the <head> for every client, not
  // streamed later: robot pages are small and SEO tools must always see it.
  htmlLimitedBots: /.*/,
  images: {
    // Robot photos come from their repositories, at a pinned commit, and are
    // resized here (originals can be several MB).
    remotePatterns: [
      new URL("https://raw.githubusercontent.com/**"),
      // GitHub profile pictures of signed-in users.
      new URL("https://avatars.githubusercontent.com/**"),
    ],
    formats: ["image/avif", "image/webp"],
    // A pinned commit never changes: cache optimized images for 30 days.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};

export default nextConfig;
