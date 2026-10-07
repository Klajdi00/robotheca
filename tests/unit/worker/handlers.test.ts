import { describe, expect, it, vi } from "vitest";
import type { GitHubReader } from "@/lib/github";
import { repoTree } from "@/lib/robots/executables";
import { MAX_CHILD_DOWNLOAD, readerHandler } from "@/worker/handlers";

// What a child may ask the parent: GitHub reads only, with checked arguments
// and the parent's size cap (the child handles untrusted files).

function fakeReader() {
  return {
    repo: vi.fn(),
    commit: vi.fn(),
    tree: vi.fn(async () =>
      repoTree([
        { path: "run.sh", size: 10, mode: "100755" },
        { path: "README.md", size: 20, mode: "100644" },
      ]),
    ),
    file: vi.fn(async () => new Uint8Array([1])),
    lfsPointer: vi.fn(async () => null),
    isPublicMember: vi.fn(),
    loginOf: vi.fn(),
  } satisfies GitHubReader;
}

describe("readerHandler", () => {
  it("caps every download at the parent's limit", async () => {
    const reader = fakeReader();
    const handle = readerHandler(reader);
    await handle("reader.file", ["o", "r", "sha", "big.stl", 10 ** 12]);
    expect(reader.file).toHaveBeenCalledWith(
      "o",
      "r",
      "sha",
      "big.stl",
      MAX_CHILD_DOWNLOAD,
    );
    const repo = { owner: "o", repo: "r", url: "https://github.com/o/r" };
    await handle("source.file", [repo, "sha", "bom.csv"]);
    expect(reader.file).toHaveBeenLastCalledWith(
      "o",
      "r",
      "sha",
      "bom.csv",
      2 * 1024 * 1024,
    );
  });

  it("sends the tree with executable modes", async () => {
    const handle = readerHandler(fakeReader());
    expect(await handle("reader.tree", ["o", "r", "sha"])).toEqual({
      entries: [
        { path: "run.sh", size: 10, mode: "100755" },
        { path: "README.md", size: 20, mode: "100644" },
      ],
    });
  });

  it("refuses bad arguments and unknown requests", async () => {
    const reader = fakeReader();
    const handle = readerHandler(reader);
    await expect(handle("reader.file", ["o", "r", 42, "x"])).rejects.toThrow(
      "Bad commit",
    );
    await expect(handle("reader.repo", ["", "r"])).rejects.toThrow("Bad owner");
    await expect(
      handle("reader.file", ["o", "r", "sha", "x", -1]),
    ).rejects.toThrow("Bad size limit");
    await expect(
      handle("reader.isPublicMember", ["org", "me"]),
    ).rejects.toThrow("Unknown request");
    await expect(handle("db.query", ["DROP TABLE"])).rejects.toThrow(
      "Unknown request",
    );
    expect(reader.file).not.toHaveBeenCalled();
    expect(reader.isPublicMember).not.toHaveBeenCalled();
  });

  it("answers the preview policy from the parent's callback", async () => {
    const handle = readerHandler(fakeReader(), async (slug) => ({
      commercialUseOverride: slug === "so-101" ? "NO" : null,
      previewOptOut: true,
    }));
    expect(await handle("policy", ["so-101"])).toEqual({
      commercialUseOverride: "NO",
      previewOptOut: true,
    });
  });
});
