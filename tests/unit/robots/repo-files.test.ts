import { describe, expect, it } from "vitest";
import { capTree, MAX_TREE_FILES } from "@/lib/ingest/check";
import {
  codeLanguage,
  fileKind,
  folderReadme,
  isFile,
  isFolder,
  listFolder,
  resolveRepoPath,
  type TreeEntry,
} from "@/lib/robots/repo-files";

const tree: TreeEntry[] = [
  ["README.md", 100],
  ["firmware/main.cpp", 2000],
  ["firmware/lib/servo.h", 300],
  ["docs/assembly.md", 500],
  ["docs/img/step1.jpg", 90000],
  ["stl/base.stl", 1_000_000],
  ["Makefile", 50],
];

describe("listing folders", () => {
  it("lists folders first, then files, at one level", () => {
    expect(listFolder(tree, "")).toEqual({
      folders: [
        { name: "docs", path: "docs", files: 2 },
        { name: "firmware", path: "firmware", files: 2 },
        { name: "stl", path: "stl", files: 1 },
      ],
      files: [
        { name: "Makefile", path: "Makefile", size: 50 },
        { name: "README.md", path: "README.md", size: 100 },
      ],
    });
    expect(listFolder(tree, "firmware/")).toEqual({
      folders: [{ name: "lib", path: "firmware/lib", files: 1 }],
      files: [{ name: "main.cpp", path: "firmware/main.cpp", size: 2000 }],
    });
  });

  it("tells files from folders and finds a folder's README", () => {
    expect(isFile(tree, "docs/assembly.md")).toBe(true);
    expect(isFolder(tree, "docs")).toBe(true);
    expect(isFolder(tree, "doc")).toBe(false);
    expect(isFolder(tree, "")).toBe(true);
    expect(folderReadme(listFolder(tree, ""))?.path).toBe("README.md");
  });
});

describe("file kinds", () => {
  it.each([
    ["README.md", "markdown"],
    ["a/photo.JPG", "image"],
    ["guide.pdf", "pdf"],
    ["stl/base.stl", "mesh"],
    ["cad/arm.STEP", "step"],
    ["pcb/main.kicad_sch", "kicad"],
    ["firmware/main.cpp", "code"],
    ["urdf/arm.urdf", "code"],
    ["Makefile", "code"],
    // Shown as text, never as a page or a picture.
    ["docs/index.html", "code"],
    ["logo.svg", "code"],
    ["tools/flash.exe", "other"],
    ["cad/arm.sldprt", "other"],
  ])("%s is %s", (path, kind) => {
    expect(fileKind(path)).toBe(kind);
  });

  it("names the language of code it recognises", () => {
    expect(codeLanguage("firmware/main.ino")).toBe("cpp");
    expect(codeLanguage("scripts/run.py")).toBe("python");
    expect(codeLanguage("CMakeLists.txt")).toBe("cmake");
    expect(codeLanguage("notes.txt")).toBeUndefined();
  });
});

describe("links inside Markdown", () => {
  it("resolves relative paths inside the repository only", () => {
    expect(resolveRepoPath("docs/guide.md", "img/a.png")).toBe(
      "docs/img/a.png",
    );
    expect(resolveRepoPath("docs/guide.md", "../stl/base.stl")).toBe(
      "stl/base.stl",
    );
    expect(resolveRepoPath("docs/guide.md", "/README.md#top")).toBe(
      "README.md",
    );
    expect(resolveRepoPath("docs/guide.md", "./my%20file.md")).toBe(
      "docs/my file.md",
    );
    expect(resolveRepoPath("guide.md", "../../etc/passwd")).toBeNull();
    expect(resolveRepoPath("guide.md", "https://example.com/a.png")).toBeNull();
    expect(resolveRepoPath("guide.md", "javascript:alert(1)")).toBeNull();
    expect(resolveRepoPath("guide.md", "#section")).toBeNull();
  });
});

describe("links into the browser", () => {
  it("builds clean, encoded paths", async () => {
    const { filesHref } = await import("@/lib/robots/repo-files");
    expect(filesHref("so-101")).toBe("/robots/so-101/files");
    expect(filesHref("so-101", "./STL files/")).toBe(
      "/robots/so-101/files/STL%20files",
    );
    expect(filesHref("so-101", "docs/a b.md")).toBe(
      "/robots/so-101/files/docs/a%20b.md",
    );
  });
});

describe("the file list of a very large repository", () => {
  it("keeps the files nearest the root, sorted by path", () => {
    const deep = Array.from(
      { length: MAX_TREE_FILES },
      (_, i): [string, number] => [
        `A/parts/p${String(i).padStart(5, "0")}.stl`,
        1,
      ],
    );
    const kept = capTree([...deep, ["README.md", 10], ["docs/guide.md", 5]]);
    expect(kept).toHaveLength(MAX_TREE_FILES);
    expect(kept.map(([p]) => p)).toContain("README.md");
    expect(kept.map(([p]) => p)).toContain("docs/guide.md");
    const paths = kept.map(([p]) => p);
    expect(paths).toEqual([...paths].sort((a, b) => a.localeCompare(b)));
  });
});
