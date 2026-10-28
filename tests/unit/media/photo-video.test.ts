import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  type Ffmpeg,
  ffmpegArgs,
  gifToVideo,
  isGifPhoto,
} from "@/lib/media/photo-video";

const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));

/** A GIF of `frames` frames, `size` bytes long (padding in a comment). */
function gif(frames: number, size = 1000): Buffer {
  const bytes = [
    ...ascii("GIF89a"),
    ...[2, 0, 1, 0, 0x80, 0, 0, 0, 0, 0, 255, 255, 255],
    ...[0x21, 0xff, 11, ...ascii("NETSCAPE2.0"), 3, 1, 0, 0, 0],
  ];
  for (let i = 0; i < frames; i++) {
    bytes.push(0x2c, 0, 0, 0, 0, 2, 0, 1, 0, 0, 2, 2, 0x4c, 0x01, 0);
  }
  // A comment extension filling up to `size`, in sub-blocks of 255.
  let pad = size - bytes.length - 4;
  bytes.push(0x21, 0xfe);
  while (pad > 0) {
    const n = Math.min(255, pad);
    bytes.push(n, ...new Array<number>(n).fill(65));
    pad -= n + 1;
  }
  bytes.push(0, 0x3b);
  return Buffer.from(bytes);
}

/** ffmpeg stand-in: writes outputs of the given sizes, alpha as given. */
function fakeFfmpeg({
  alpha = 255,
  mp4 = 100,
}: { alpha?: number; mp4?: number } = {}): Ffmpeg & { calls: string[][] } {
  const calls: string[][] = [];
  const run: Ffmpeg = async (args, onData) => {
    calls.push(args);
    if (args.includes("format=rgba,alphaextract")) {
      onData?.(Buffer.from([255, 255, alpha, 255]), () => {});
      return;
    }
    const out = args[args.length - 1];
    writeFileSync(out, Buffer.alloc(args.includes("libx264") ? mp4 : 20));
  };
  return Object.assign(run, { calls });
}

describe("isGifPhoto", () => {
  it("takes GIFs from GitHub's raw and LFS addresses only", () => {
    expect(
      isGifPhoto("https://raw.githubusercontent.com/o/r/abc/media/walk.GIF"),
    ).toBe(true);
    expect(
      isGifPhoto("https://media.githubusercontent.com/media/o/r/abc/a.gif"),
    ).toBe(true);
    expect(
      isGifPhoto("https://raw.githubusercontent.com/o/r/abc/photo.jpg"),
    ).toBe(false);
    expect(isGifPhoto("https://example.com/walk.gif")).toBe(false);
  });
});

describe("gifToVideo", () => {
  it("makes a video and a poster from an animated GIF", async () => {
    const ffmpeg = fakeFfmpeg();
    const result = await gifToVideo(gif(3), ffmpeg);
    expect(result).toMatchObject({
      outcome: "VIDEO",
      width: 2,
      height: 1,
      loop: true,
    });
    expect(result.outcome === "VIDEO" && result.mp4.length).toBe(100);
    // Transparency first, then the video, then the poster.
    expect(ffmpeg.calls).toHaveLength(3);
  });

  it("keeps a GIF of one frame, a transparent one, or one the video does not lighten", async () => {
    expect(await gifToVideo(gif(1), fakeFfmpeg())).toEqual({
      outcome: "KEPT",
      reason: "one frame",
    });
    expect(await gifToVideo(gif(3), fakeFfmpeg({ alpha: 0 }))).toEqual({
      outcome: "KEPT",
      reason: "transparent",
    });
    expect(await gifToVideo(gif(3, 1000), fakeFfmpeg({ mp4: 800 }))).toEqual({
      outcome: "KEPT",
      reason: "the video is not lighter",
    });
    expect(
      await gifToVideo(Buffer.from(ascii("not a gif at all")), fakeFfmpeg()),
    ).toEqual({ outcome: "KEPT", reason: "not a GIF Robotheca can read" });
  });

  it("reads the GIF with ffmpeg's GIF reader only, from a local file", () => {
    for (const args of [
      ffmpegArgs.alpha("in.gif"),
      ffmpegArgs.mp4("in.gif", "out.mp4"),
      ffmpegArgs.poster("in.gif", "out.jpg"),
    ]) {
      const input = args.indexOf("-i");
      expect(args.slice(input - 2, input + 2)).toEqual([
        "-f",
        "gif",
        "-i",
        "in.gif",
      ]);
      expect(args[args.indexOf("-protocol_whitelist") + 1]).toBe("file");
    }
    // No sound, even sides, at most 800 px wide.
    expect(ffmpegArgs.mp4("in.gif", "out.mp4")).toContain("-an");
    expect(ffmpegArgs.mp4("in.gif", "out.mp4").join(" ")).toContain(
      "min(iw,800)",
    );
  });
});

// The real ffmpeg, when this computer has it (the server's image does).
let ffmpegHere = true;
try {
  execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
} catch {
  ffmpegHere = false;
}

describe.skipIf(!ffmpegHere)("gifToVideo with ffmpeg", () => {
  it("turns an animated GIF into an MP4 and a JPEG", async () => {
    const dir = mkdtempSync(join(tmpdir(), "robotheca-gif-test-"));
    const path = join(dir, "test.gif");
    execFileSync("ffmpeg", [
      "-v",
      "error",
      "-f",
      "lavfi",
      "-i",
      "testsrc=size=160x120:rate=10:duration=2",
      "-y",
      path,
    ]);
    const result = await gifToVideo(readFileSync(path));
    expect(result.outcome).toBe("VIDEO");
    if (result.outcome !== "VIDEO") return;
    // An MP4 starts with its "ftyp" box; a JPEG with FF D8.
    expect(result.mp4.subarray(4, 8).toString()).toBe("ftyp");
    expect([...result.poster.subarray(0, 2)]).toEqual([0xff, 0xd8]);
    expect(result.width).toBe(160);
  }, 60_000);
});
