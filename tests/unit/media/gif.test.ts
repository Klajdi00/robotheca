import { describe, expect, it } from "vitest";
import { gifInfo } from "@/lib/media/gif";

// GIFs built byte by byte: the reader walks blocks, it never decodes.

const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));

function gif({
  version = "GIF89a",
  width = 2,
  height = 1,
  frames = 2,
  netscape = true,
  localTable = false,
}: {
  version?: string;
  width?: number;
  height?: number;
  frames?: number;
  netscape?: boolean;
  localTable?: boolean;
} = {}): Uint8Array {
  const bytes = [
    ...ascii(version),
    width & 0xff,
    width >> 8,
    height & 0xff,
    height >> 8,
    0x80, // A global colour table of 2 colours (6 bytes).
    0,
    0,
    ...[0, 0, 0, 255, 255, 255],
  ];
  if (netscape) {
    bytes.push(0x21, 0xff, 11, ...ascii("NETSCAPE2.0"), 3, 1, 0, 0, 0);
  }
  for (let i = 0; i < frames; i++) {
    // A graphic control extension (delay), then the image.
    bytes.push(0x21, 0xf9, 4, 0, 10, 0, 0, 0);
    bytes.push(0x2c, 0, 0, 0, 0, width, 0, height, 0, localTable ? 0x80 : 0);
    if (localTable) bytes.push(0, 0, 0, 255, 255, 255);
    bytes.push(2, 2, 0x4c, 0x01, 0);
  }
  bytes.push(0x3b);
  return new Uint8Array(bytes);
}

describe("gifInfo", () => {
  it("counts frames and reads the size", () => {
    expect(gifInfo(gif({ width: 300, height: 2 }))).toEqual({
      width: 300,
      height: 2,
      frames: 2,
      loop: true,
    });
    expect(gifInfo(gif({ frames: 5, localTable: true }))?.frames).toBe(5);
    expect(gifInfo(gif({ version: "GIF87a", netscape: false }))).toEqual({
      width: 2,
      height: 1,
      frames: 2,
      loop: false,
    });
  });

  it("says a GIF without the NETSCAPE block plays once", () => {
    expect(gifInfo(gif({ netscape: false }))?.loop).toBe(false);
  });

  it("gives one frame for a still GIF", () => {
    expect(gifInfo(gif({ frames: 1 }))?.frames).toBe(1);
  });

  it("refuses what is not a GIF, or is cut short", () => {
    expect(gifInfo(new Uint8Array(ascii("\x89PNG\r\n\x1a\n0000000")))).toBe(
      null,
    );
    expect(gifInfo(gif({ width: 0 }))).toBe(null);
    expect(gifInfo(gif({ frames: 0 }))).toBe(null);
    const whole = gif();
    // Cut inside the last image's data: its sub-blocks run past the end.
    expect(gifInfo(whole.subarray(0, whole.length - 4))).toBe(null);
    expect(gifInfo(new Uint8Array(0))).toBe(null);
  });

  it("refuses an unknown block", () => {
    const bytes = gif();
    const broken = new Uint8Array([...bytes.subarray(0, 19), 0x99, 0x3b]);
    expect(gifInfo(broken)).toBe(null);
  });
});
