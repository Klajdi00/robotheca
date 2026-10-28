import "server-only";
import { db } from "@/lib/db";
import { freshCache } from "@/lib/data/fresh-cache";
import { type VideoRef, videoRef } from "@/lib/media/video-ref";
import { testMode } from "@/lib/test-mode";

// Which photos have a looping video (capacity fix 4): photo address →
// video. A few rows, kept between requests and read again when one is
// added, and at least every minute; not in test mode (browser tests add
// rows with SQL).

async function load(): Promise<Map<string, VideoRef>> {
  const rows = await db.photoVideo.findMany({
    where: { outcome: "VIDEO", hash: { not: null } },
    select: { src: true, hash: true, loop: true },
  });
  return new Map(rows.map((r) => [r.src, videoRef(r.hash!, r.loop)]));
}

const kept = freshCache({
  version: async () => {
    const r = await db.photoVideo.aggregate({
      _count: { _all: true },
      _max: { createdAt: true },
    });
    return `${r._count._all}|${r._max.createdAt?.toISOString() ?? ""}`;
  },
  load,
  maxAgeMs: 60_000,
});

export function getPhotoVideos(): Promise<Map<string, VideoRef>> {
  return testMode() ? load() : kept.get();
}

/** The photo with its video, when it has one. */
export function withVideo<T extends { src: string }>(
  photo: T | null,
  videos: Map<string, VideoRef>,
): (T & { video?: VideoRef }) | null {
  const video = photo && videos.get(photo.src);
  return photo && (video ? { ...photo, video } : photo);
}
