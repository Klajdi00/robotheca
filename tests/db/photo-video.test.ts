import { writeFileSync } from "node:fs";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  type Ffmpeg,
  photoVideoCandidates,
  runPhotoVideoJob,
} from "@/lib/media/photo-video";
import { enqueue } from "@/lib/jobs/queue";
import { createPrismaClient } from "@/lib/prisma-client";
import { TEST_DATABASE_URL } from "./setup";

// Animated GIF photos as looping videos on the database (capacity fix 4,
// 2026-10-28): which photos get one, and what the job writes down.

const db = createPrismaClient(TEST_DATABASE_URL);
const PREFIX = "photo-video-test-";
const SHA = "c".repeat(40);
const raw = (name: string, path: string) =>
  `https://raw.githubusercontent.com/photo-video-test/${name}/${SHA}/${path}`;

const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));
const animated = Buffer.from([
  ...ascii("GIF89a"),
  ...[2, 0, 1, 0, 0x80, 0, 0, 0, 0, 0, 255, 255, 255],
  ...[0x21, 0xff, 11, ...ascii("NETSCAPE2.0"), 3, 1, 0, 0, 0],
  ...[0x2c, 0, 0, 0, 0, 2, 0, 1, 0, 0, 2, 2, 0x4c, 0x01, 0],
  ...[0x2c, 0, 0, 0, 0, 2, 0, 1, 0, 0, 2, 2, 0x4c, 0x01, 0],
  // A comment, so the GIF weighs more than the stand-in video.
  ...[0x21, 0xfe, 200, ...new Array<number>(200).fill(65), 0],
  0x3b,
]);

const ffmpeg: Ffmpeg = async (args, onData) => {
  if (args.includes("format=rgba,alphaextract")) {
    onData?.(Buffer.from([255, 255]), () => {});
    return;
  }
  writeFileSync(args[args.length - 1], Buffer.from("....ftypisom"));
};
const answering = (status: number) => ({
  ffmpeg,
  fetchGif: async () => ({ status, bytes: status === 200 ? animated : null }),
});

async function robot(name: string, path: string, over: object = {}) {
  return db.robot.create({
    data: {
      slug: `${PREFIX}${name}`,
      robotYaml: "test",
      name: `Robot ${name}`,
      summary: "A small walking robot.",
      category: "humanoid",
      difficulty: "advanced",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: `https://github.com/photo-video-test/${name}`,
      sourceRef: SHA,
      sourceOwner: "photo-video-test",
      files: { images: [path] },
      status: "PUBLISHED",
      ...over,
    },
  });
}

const clean = async () => {
  await db.photoVideo.deleteMany({
    where: { src: { contains: "/photo-video-test/" } },
  });
  await db.processingJob.deleteMany({
    where: {
      kind: "photo.video",
      input: { path: ["src"], string_contains: "/photo-video-test/" },
    },
  });
  await db.robot.deleteMany({ where: { slug: { startsWith: PREFIX } } });
};
beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

const ours = (srcs: string[]) =>
  srcs.filter((s) => s.includes("/photo-video-test/")).sort();

describe("photoVideoCandidates", () => {
  it("lists the GIF photos pages show, once, without a video yet", async () => {
    await robot("walker", "media/walk.gif");
    await robot("still", "media/photo.jpg");
    // Its license keeps the photo on GitHub: no video either.
    await robot("closed", "media/walk.gif", { commercialUse: "NO" });
    await robot("draft", "media/walk.gif", { status: "DRAFT" });
    expect(ours(await photoVideoCandidates(db, 1000))).toEqual([
      raw("walker", "media/walk.gif"),
    ]);
  });

  it("leaves out a photo already done or already queued", async () => {
    await robot("done", "a.gif");
    await robot("queued", "b.gif");
    await robot("waiting", "c.gif");
    await db.photoVideo.create({
      data: {
        src: raw("done", "a.gif"),
        outcome: "KEPT",
        reason: "transparent",
        gifBytes: 10,
      },
    });
    await enqueue(db, "photo.video", { src: raw("queued", "b.gif") });
    expect(ours(await photoVideoCandidates(db, 1000))).toEqual([
      raw("waiting", "c.gif"),
    ]);
  });
});

describe("runPhotoVideoJob", () => {
  it("stores the video once, under its content hash", async () => {
    const src = raw("walker", "walk.gif");
    expect(await runPhotoVideoJob(db, { src }, answering(200))).toMatch(
      /^video:/,
    );
    const row = await db.photoVideo.findUniqueOrThrow({ where: { src } });
    expect(row).toMatchObject({
      outcome: "VIDEO",
      width: 2,
      height: 1,
      loop: true,
      gifBytes: animated.length,
      mp4Bytes: 12,
    });
    expect(row.hash).toMatch(/^[0-9a-f]{16}$/);
    expect(Buffer.from(row.mp4!).toString()).toBe("....ftypisom");
    expect(await runPhotoVideoJob(db, { src }, answering(200))).toBe(
      "already video",
    );
  });

  it("writes down a photo GitHub no longer has, and tries again after a hiccup", async () => {
    const gone = raw("gone", "walk.gif");
    expect(await runPhotoVideoJob(db, { src: gone }, answering(404))).toBe(
      "kept: not read (404)",
    );
    expect(
      await db.photoVideo.findUnique({ where: { src: gone } }),
    ).toMatchObject({ outcome: "KEPT", reason: "not read (404)" });

    const busy = raw("busy", "walk.gif");
    await expect(
      runPhotoVideoJob(db, { src: busy }, answering(503)),
    ).rejects.toThrow("503");
    expect(await db.photoVideo.findUnique({ where: { src: busy } })).toBe(null);
  });

  it("never fetches what is not a GIF photo on GitHub", async () => {
    const fetchGif = async () => {
      throw new Error("fetched");
    };
    expect(
      await runPhotoVideoJob(
        db,
        { src: "https://example.com/photo-video-test/walk.gif" },
        { ffmpeg, fetchGif },
      ),
    ).toBe("not a GIF photo");
  });
});
