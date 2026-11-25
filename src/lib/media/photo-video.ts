import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { PrismaClient } from "@/generated/prisma/client";
import { BOT_USER_AGENT } from "@/lib/bot";
import { withFolders } from "@/lib/robots/folder-store";
import { MAX_GIF_PHOTO_BYTES, photoOf } from "@/lib/robots/photos";
import { rawUrl } from "@/lib/robots/links";
import { publicRobots } from "@/lib/robots/visibility";
import { gifInfo } from "./gif";

// Animated GIF photos as looping, muted videos (the owner's capacity fix 4,
// 2026-10-28: "keep ALL animated GIFs and photos… make them lighter without
// changing what visitors see"). The worker's "photo.video" job reads one
// photo, turns it into an H.264 MP4 and a first-frame poster with ffmpeg,
// and stores them (PhotoVideo); pages then show the video, with the GIF as
// its fallback. A GIF stays as it is when a video would not show the same
// thing (one frame, transparency) or would not be lighter.
//
// The GIF is untrusted: ffmpeg reads it with the GIF reader only (-f gif),
// from a file, with no network or other protocols, two threads and a time
// limit (docs/SECURITY.md §1.4).

export const PHOTO_VIDEO = {
  /** GIFs larger than this are kept as they are (none: photos.ts). */
  maxGifBytes: MAX_GIF_PHOTO_BYTES,
  /** Videos are at most this wide: the robot page's photo is 800 px. */
  maxWidth: 800,
  /** A video must be at most this share of the GIF's weight. */
  maxShare: 0.7,
  timeoutMs: 120_000,
  /** Jobs queued each hour by the worker. */
  perHour: 20,
};

/** Photo addresses whose GIF may be fetched (next.config.ts's images). */
const ALLOWED = [
  "https://raw.githubusercontent.com/",
  "https://media.githubusercontent.com/media/",
];

export function isGifPhoto(src: string): boolean {
  return (
    ALLOWED.some((prefix) => src.startsWith(prefix)) &&
    /\.gif$/i.test(new URL(src).pathname)
  );
}

export type VideoOutcome =
  | {
      outcome: "VIDEO";
      mp4: Buffer;
      poster: Buffer;
      width: number;
      height: number;
      loop: boolean;
    }
  | { outcome: "KEPT"; reason: string };

/** Runs ffmpeg; stdout is passed to onData (the transparency check). */
export type Ffmpeg = (
  args: string[],
  onData?: (chunk: Buffer, stop: () => void) => void,
) => Promise<void>;

export const runFfmpeg: Ffmpeg = (args, onData) =>
  new Promise((resolve, reject) => {
    const child = spawn("ffmpeg", ["-nostdin", "-hide_banner", ...args], {
      stdio: ["ignore", onData ? "pipe" : "ignore", "pipe"],
    });
    let stderr = "";
    let stopped = false;
    const stop = () => {
      stopped = true;
      child.kill("SIGKILL");
    };
    const timer = setTimeout(() => {
      stderr += "timed out";
      child.kill("SIGKILL");
    }, PHOTO_VIDEO.timeoutMs);
    child.stdout?.on("data", (chunk: Buffer) => {
      if (!stopped) onData?.(chunk, stop);
    });
    child.stderr?.on("data", (chunk: Buffer) => {
      stderr = (stderr + chunk.toString()).slice(-2000);
    });
    child.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0 || stopped) resolve();
      else reject(new Error(`ffmpeg failed (${code}): ${stderr.trim()}`));
    });
  });

/** Reading the input: the GIF reader only, local files only. */
const input = (path: string) => [
  "-v",
  "error",
  "-threads",
  "2",
  "-protocol_whitelist",
  "file",
  "-f",
  "gif",
  "-i",
  path,
];

/** At most maxWidth wide, even sides (H.264 needs them). */
const scale = `scale='trunc(min(iw,${PHOTO_VIDEO.maxWidth})/2)*2':-2:flags=lanczos`;

/** The ffmpeg commands, kept apart so a test can read them. */
export const ffmpegArgs = {
  /** Every frame's alpha as grey bytes: any value below 255 is see-through. */
  alpha: (gif: string) => [
    ...input(gif),
    "-vf",
    "format=rgba,alphaextract",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "gray",
    "pipe:1",
  ],
  mp4: (gif: string, out: string) => [
    ...input(gif),
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "23",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-vf",
    scale,
    "-y",
    out,
  ],
  poster: (gif: string, out: string) => [
    ...input(gif),
    "-frames:v",
    "1",
    "-vf",
    scale,
    "-q:v",
    "4",
    "-y",
    out,
  ],
};

/** The GIF as a video, or why it stays a GIF. */
export async function gifToVideo(
  gif: Buffer,
  ffmpeg: Ffmpeg = runFfmpeg,
): Promise<VideoOutcome> {
  const info = gifInfo(gif);
  if (!info) return { outcome: "KEPT", reason: "not a GIF Robotheca can read" };
  if (info.frames < 2) {
    // One frame: the image optimizer already makes it a light still image.
    return { outcome: "KEPT", reason: "one frame" };
  }
  if (gif.length > PHOTO_VIDEO.maxGifBytes) {
    return { outcome: "KEPT", reason: "larger than 25 MB" };
  }
  const dir = await mkdtemp(join(tmpdir(), "robotheca-gif-"));
  try {
    const source = join(dir, "photo.gif");
    await writeFile(source, gif);
    // A video has no see-through pixels: a GIF that has some keeps them.
    let seeThrough = false;
    await ffmpeg(ffmpegArgs.alpha(source), (chunk, stop) => {
      if (chunk.some((alpha) => alpha < 255)) {
        seeThrough = true;
        stop();
      }
    });
    if (seeThrough) return { outcome: "KEPT", reason: "transparent" };
    const mp4Path = join(dir, "video.mp4");
    const posterPath = join(dir, "poster.jpg");
    await ffmpeg(ffmpegArgs.mp4(source, mp4Path));
    await ffmpeg(ffmpegArgs.poster(source, posterPath));
    const [mp4, poster] = await Promise.all([
      readFile(mp4Path),
      readFile(posterPath),
    ]);
    if (mp4.length > gif.length * PHOTO_VIDEO.maxShare) {
      return { outcome: "KEPT", reason: "the video is not lighter" };
    }
    return {
      outcome: "VIDEO",
      mp4,
      poster,
      width: info.width,
      height: info.height,
      loop: info.loop,
    };
  } finally {
    // This job's own temporary folder.
    await rm(dir, { recursive: true, force: true });
  }
}

export type GifFetch = (
  src: string,
) => Promise<{ status: number; bytes: Buffer | null }>;

/** The GIF from GitHub, refused past maxGifBytes without reading it all. */
export const fetchGif: GifFetch = async (src) => {
  const response = await fetch(src, {
    headers: { "User-Agent": BOT_USER_AGENT },
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok || !response.body) {
    return { status: response.status, bytes: null };
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > PHOTO_VIDEO.maxGifBytes) {
      await reader.cancel();
      return { status: 413, bytes: null };
    }
    chunks.push(value);
  }
  return { status: response.status, bytes: Buffer.concat(chunks) };
};

export interface PhotoVideoDeps {
  fetchGif: GifFetch;
  ffmpeg: Ffmpeg;
}

const defaultDeps: PhotoVideoDeps = { fetchGif, ffmpeg: runFfmpeg };

/**
 * The "photo.video" job: one photo, once. A GitHub hiccup (rate limit,
 * server error) throws, so no row is written and the next hour tries
 * again; anything else is written down, so it is never tried twice.
 */
export async function runPhotoVideoJob(
  db: PrismaClient,
  { src }: { src: string },
  deps: PhotoVideoDeps = defaultDeps,
): Promise<string> {
  if (!isGifPhoto(src)) return "not a GIF photo";
  const done = await db.photoVideo.findUnique({ where: { src } });
  if (done) return `already ${done.outcome.toLowerCase()}`;
  const { status, bytes } = await deps.fetchGif(src);
  if (status === 429 || status >= 500) {
    throw new Error(`GitHub answered ${status} for ${src}`);
  }
  if (!bytes) {
    await db.photoVideo.create({
      data: {
        src,
        outcome: "KEPT",
        reason: status === 413 ? "larger than 25 MB" : `not read (${status})`,
        gifBytes: 0,
      },
    });
    return `kept: not read (${status})`;
  }
  const result = await gifToVideo(bytes, deps.ffmpeg);
  if (result.outcome === "KEPT") {
    await db.photoVideo.create({
      data: {
        src,
        outcome: "KEPT",
        reason: result.reason,
        gifBytes: bytes.length,
      },
    });
    return `kept: ${result.reason}`;
  }
  const hash = createHash("sha256")
    .update(result.mp4)
    .digest("hex")
    .slice(0, 16);
  await db.photoVideo.create({
    data: {
      src,
      outcome: "VIDEO",
      hash,
      mp4: new Uint8Array(result.mp4),
      poster: new Uint8Array(result.poster),
      width: result.width,
      height: result.height,
      loop: result.loop,
      gifBytes: bytes.length,
      mp4Bytes: result.mp4.length,
    },
  });
  return `video: ${Math.round(bytes.length / 1024)} KB GIF, ${Math.round(result.mp4.length / 1024)} KB video`;
}

/**
 * The GIF photos pages show (published robots' photos and the featured
 * picks) that have no PhotoVideo row and no job queued yet.
 */
export async function photoVideoCandidates(
  db: PrismaClient,
  limit: number,
): Promise<string[]> {
  const [found, featured, done, queued] = await Promise.all([
    db.robot.findMany({
      where: publicRobots(),
      select: {
        id: true,
        name: true,
        files: true,
        addedVia: true,
        sourceRepo: true,
        sourceRef: true,
        sourceOwner: true,
        hardwareLicense: true,
        commercialUse: true,
        previewOptOut: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    db.featuredRobot.findMany({
      select: {
        photoPath: true,
        robot: {
          select: { sourceRepo: true, sourceRef: true, commercialUse: true },
        },
      },
    }),
    db.photoVideo.findMany({ select: { src: true } }),
    db.processingJob.findMany({
      where: { kind: "photo.video", status: { in: ["QUEUED", "RUNNING"] } },
      select: { input: true },
    }),
  ]);
  // A robot in a folder takes the photo choices written for it (listKey).
  const robots = await withFolders(db, found);
  const skip = new Set([
    ...done.map((d) => d.src),
    ...queued.map((j) => (j.input as { src?: string }).src),
  ]);
  const srcs = [
    ...robots.map((r) => photoOf(r)?.src),
    ...featured.map((f) =>
      f.robot.commercialUse === "YES" ? rawUrl(f.robot, f.photoPath) : null,
    ),
  ].filter(
    (src): src is string => Boolean(src) && isGifPhoto(src!) && !skip.has(src!),
  );
  return [...new Set(srcs)].slice(0, limit);
}
