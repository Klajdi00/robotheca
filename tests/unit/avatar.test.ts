import { matchRemotePattern } from "next/dist/shared/lib/match-remote-pattern";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { githubAvatarUrl, initialOf } from "@/lib/avatar";

// next/image throws on a picture whose address no remote pattern allows: the
// header crashed after GitHub sign-in (2026-10-05). Checked here against the
// real config, with Next's own matcher.

const patterns = nextConfig.images?.remotePatterns ?? [];
const allowed = (src: string) =>
  patterns.some((p) => matchRemotePattern(p, new URL(src)));

describe("GitHub avatars", () => {
  it("are built from the GitHub ID, and the image config allows them", () => {
    const src = githubAvatarUrl({ githubId: "111288974", image: null });
    expect(src).toBe("https://avatars.githubusercontent.com/u/111288974?v=4");
    expect(allowed(src!)).toBe(true);
  });

  it("use the stored picture only when it is a GitHub avatar address", () => {
    const github = "https://avatars.githubusercontent.com/u/42?v=4";
    expect(githubAvatarUrl({ image: github })).toBe(github);
    expect(allowed(github)).toBe(true);
    for (const image of [
      "https://evil.example/u/42?v=4",
      "https://avatars.githubusercontent.com/u/42?v=4&s=999",
      "http://avatars.githubusercontent.com/u/42?v=4",
      null,
    ]) {
      expect(githubAvatarUrl({ image })).toBeNull();
    }
  });

  it("the config allows only GitHub raw files (and LFS) and avatars", () => {
    const hosts = patterns.map((p) =>
      p instanceof URL ? p.hostname : p.hostname,
    );
    expect(hosts.sort()).toEqual([
      "avatars.githubusercontent.com",
      "media.githubusercontent.com",
      "raw.githubusercontent.com",
    ]);
    expect(allowed("https://avatars.githubusercontent.com/in/42?v=4")).toBe(
      false,
    );
    expect(allowed("https://example.com/u/42?v=4")).toBe(false);
  });

  it("the initial stands in for a missing picture", () => {
    expect(initialOf("alice")).toBe("A");
    expect(initialOf("  éva")).toBe("É");
    expect(initialOf("")).toBe("?");
  });
});
