import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { lfsMediaUrl, parseLfsPointer } from "@/lib/github/lfs";
import { octokitReader } from "@/lib/github/octokit";

// Files kept in Git LFS (Phase 7: EDULITE A3's meshes): the raw address
// answers a pointer, the file is on media.githubusercontent.com.

const FILE = new TextEncoder().encode("solid mesh\nendsolid mesh\n");
const sha256 = (bytes: Uint8Array) =>
  createHash("sha256").update(bytes).digest("hex");
const pointer = (oid: string, size: number) =>
  `version https://git-lfs.github.com/spec/v1\noid sha256:${oid}\nsize ${size}\n`;

const RAW =
  "https://raw.githubusercontent.com/o/r/0123456789abcdef0123456789abcdef01234567/meshes/l1.stl";
const MEDIA =
  "https://media.githubusercontent.com/media/o/r/0123456789abcdef0123456789abcdef01234567/meshes/l1.stl";

describe("LFS pointers", () => {
  it("reads a pointer and nothing else", () => {
    const oid = sha256(FILE);
    expect(parseLfsPointer(new TextEncoder().encode(pointer(oid, 26)))).toEqual(
      { oid, size: 26 },
    );
    expect(parseLfsPointer(FILE)).toBeNull();
    expect(
      parseLfsPointer(new TextEncoder().encode(pointer("xyz", 26))),
    ).toBeNull();
  });

  it("knows the LFS address of a raw address", () => {
    expect(lfsMediaUrl(RAW)).toBe(MEDIA);
    expect(lfsMediaUrl("https://example.com/a/b/c/d")).toBeNull();
  });
});

describe("the server reader and LFS", () => {
  afterEach(() => vi.unstubAllGlobals());

  const serve = (answers: Record<string, string | Uint8Array>) => {
    const asked: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      asked.push(url);
      const body = answers[url];
      return body === undefined
        ? new Response("", { status: 404 })
        : new Response(body as BodyInit);
    });
    return asked;
  };
  const read = (maxBytes = 1_000_000) =>
    octokitReader("").file(
      "o",
      "r",
      "0123456789abcdef0123456789abcdef01234567",
      "meshes/l1.stl",
      maxBytes,
    );

  it("follows the pointer and checks the file against it", async () => {
    const asked = serve({
      [RAW]: pointer(sha256(FILE), FILE.byteLength),
      [MEDIA]: FILE,
    });
    expect(new TextDecoder().decode(await read())).toBe(
      "solid mesh\nendsolid mesh\n",
    );
    expect(asked).toEqual([RAW, MEDIA]);
  });

  it("refuses a file that does not match its pointer", async () => {
    serve({
      [RAW]: pointer("0".repeat(64), FILE.byteLength),
      [MEDIA]: FILE,
    });
    await expect(read()).rejects.toMatchObject({ code: "unavailable" });
  });

  it("refuses a file larger than allowed before downloading it", async () => {
    const asked = serve({ [RAW]: pointer(sha256(FILE), 5_000_000) });
    await expect(read(1_000)).rejects.toMatchObject({ code: "too_large" });
    expect(asked).toEqual([RAW]);
  });

  it("returns ordinary files as they are", async () => {
    const asked = serve({ [RAW]: FILE });
    expect(await read()).toEqual(FILE);
    expect(asked).toEqual([RAW]);
  });
});
