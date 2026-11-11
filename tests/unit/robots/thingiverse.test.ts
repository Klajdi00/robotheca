import { afterEach, describe, expect, it, vi } from "vitest";
import { basedOnFor } from "@/lib/robots/based-on";
import {
  archiveUrl,
  fileUrl,
  forkUrl,
  rawUrl,
  treeUrl,
} from "@/lib/robots/links";
import { photoLicense } from "@/lib/robots/photo-licenses";
import {
  THINGIVERSE_LIVE,
  thingiverseDesign,
  unlistedRepos,
} from "@/lib/robots/thingiverse";
import { listedRobots, publicRobots } from "@/lib/robots/visibility";

// The Thingiverse pilot (the owner, 2026-11-05; live, unlisted): the page keeps
// the build information, every file link and download goes to the design's
// Thingiverse page, images still load from GitHub, the original's authors
// are credited.

const REPO =
  "https://github.com/ToolKnox/hawkridge-odri-solo8-open-quadruped-robot";
const robot = { sourceRepo: REPO, sourceRef: "e".repeat(40) };
const THING = "https://www.thingiverse.com/thing:7424257";

afterEach(() => vi.unstubAllEnvs());

describe("a Thingiverse design", () => {
  it("is live since the owner's go, and listed nowhere", () => {
    expect(THINGIVERSE_LIVE).toBe(true);
    expect(thingiverseDesign(REPO)?.thing).toBe(7424257);
    expect(unlistedRepos()).toEqual([REPO]);
    // Explore, search and the sitemap leave it out; its page still answers.
    expect(listedRobots()).toMatchObject({
      status: "PUBLISHED",
      NOT: { sourceRepo: { in: [REPO] } },
    });
    expect(publicRobots({ slug: "x" })).not.toHaveProperty("NOT");
  });

  it("sends every file link and download to its Thingiverse page", () => {
    vi.stubEnv("THINGIVERSE_PILOT", "1");
    expect(thingiverseDesign(REPO)?.creator).toBe("TomKnox");
    for (const url of [
      archiveUrl(robot),
      forkUrl(robot),
      treeUrl(robot),
      fileUrl(robot, "source/upstream/lower_leg_v3.STL"),
      fileUrl(robot, "docs/"),
    ]) {
      expect(url).toBe(THING);
    }
    // Images still load from the creator's GitHub repository.
    expect(rawUrl(robot, "images/cover.jpg")).toMatch(
      /^https:\/\/raw\.githubusercontent\.com\/ToolKnox\//,
    );
    // Other robots are as they were.
    expect(
      archiveUrl({ sourceRepo: "https://github.com/a/b", sourceRef: "1" }),
    ).toBe("https://github.com/a/b/archive/1.zip");
  });

  it("keeps the browser's links on Thingiverse too (filesOn, set on the server)", () => {
    vi.stubEnv("THINGIVERSE_PILOT", "");
    expect(fileUrl({ ...robot, filesOn: THING }, "a.STL")).toBe(THING);
  });

  it("credits the original Solo-8 photo and notice to their authors", () => {
    expect(
      photoLicense(
        { sourceRepo: REPO, hardwareLicense: "BSD-3-Clause" },
        "images/cover.jpg",
      ).author?.name,
    ).toBe("Felix Grimminger and the Open Dynamic Robot Initiative");
    const remix = basedOnFor(REPO);
    expect(remix?.relation).toBe("remix");
    expect(remix?.parts[0].licenses[0]).toMatchObject({
      license: "BSD-3-Clause",
      notice: expect.stringContaining("New York University and Max Planck"),
    });
  });

  // The owner, 2026-11-11: ODRI's original credited first, linked to its
  // own folder at a pinned commit; the copy's links stay on Thingiverse.
  it("credits ODRI's original first, linked to its folder", () => {
    const original = thingiverseDesign(REPO)?.original;
    expect(original).toMatchObject({
      by: "Felix Grimminger and the Open Dynamic Robot Initiative",
      license: "BSD-3-Clause",
    });
    expect(original?.url).toMatch(
      /^https:\/\/github\.com\/open-dynamic-robot-initiative\/open_robot_actuator_hardware\/tree\/[0-9a-f]{40}\/mechanics\/quadruped_robot_8dof_v2$/,
    );
  });
});
