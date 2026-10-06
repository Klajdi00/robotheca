// The project files browser (Phase 7): a robot's repository at the pinned
// commit, browsed on Robotheca. The file list comes from Robot.repoTree; the
// files themselves are read from GitHub in the visitor's browser, never
// stored by Robotheca, never executed.

export type TreeEntry = [path: string, size: number];

export interface FolderItem {
  name: string;
  path: string;
  /** Files inside, at any depth. */
  files: number;
}

export interface FileItem {
  name: string;
  path: string;
  size: number;
}

export interface FolderListing {
  folders: FolderItem[];
  files: FileItem[];
}

const clean = (path: string) => path.replace(/^\/+|\/+$/g, "");

/** The project files browser at a path ("stl/", "./docs" or a file). */
export function filesHref(slug: string, path = ""): string {
  const p = clean(path.replace(/^\.\//, ""));
  const encoded = p ? `/${p.split("/").map(encodeURIComponent).join("/")}` : "";
  return `/robots/${slug}/files${encoded}`;
}

/** What is directly inside `folder` ("" for the root). */
export function listFolder(tree: TreeEntry[], folder: string): FolderListing {
  const prefix = clean(folder) ? `${clean(folder)}/` : "";
  const folders = new Map<string, FolderItem>();
  const files: FileItem[] = [];
  for (const [path, size] of tree) {
    if (!path.startsWith(prefix)) continue;
    const rest = path.slice(prefix.length);
    const slash = rest.indexOf("/");
    if (slash === -1) {
      files.push({ name: rest, path, size });
    } else {
      const name = rest.slice(0, slash);
      const item = folders.get(name) ?? {
        name,
        path: `${prefix}${name}`,
        files: 0,
      };
      item.files++;
      folders.set(name, item);
    }
  }
  const byName = (a: { name: string }, b: { name: string }) =>
    a.name.localeCompare(b.name, "en", { sensitivity: "base" });
  return {
    folders: [...folders.values()].sort(byName),
    files: files.sort(byName),
  };
}

export function isFile(tree: TreeEntry[], path: string): boolean {
  const p = clean(path);
  return tree.some(([entry]) => entry === p);
}

export function isFolder(tree: TreeEntry[], path: string): boolean {
  const p = clean(path);
  return p === "" || tree.some(([entry]) => entry.startsWith(`${p}/`));
}

export function fileSize(tree: TreeEntry[], path: string): number | null {
  const p = clean(path);
  return tree.find(([entry]) => entry === p)?.[1] ?? null;
}

/** The README shown under a folder listing, as on GitHub. */
export function folderReadme(listing: FolderListing): FileItem | undefined {
  return listing.files.find((f) => /^readme(\.(md|markdown))?$/i.test(f.name));
}

export type FileKind =
  "markdown" | "code" | "image" | "pdf" | "mesh" | "step" | "kicad" | "other";

const CODE =
  /\.(c|cc|cpp|cxx|h|hh|hpp|hxx|ino|py|pyi|js|mjs|cjs|ts|tsx|jsx|java|kt|rs|go|rb|php|cs|swift|m|mm|lua|sh|bash|zsh|ps1|bat|cmd|cmake|txt|json|jsonc|yaml|yml|toml|ini|cfg|conf|xml|urdf|xacro|sdf|launch|srdf|html|htm|css|scss|svg|csv|tsv|log|s|asm|ld|mk|make|gradle|proto|msg|srv|action|v|sv|vhd|vhdl|tex|rst|gitignore|gitmodules|editorconfig|dockerfile|env|properties|kicad_pro|kicad_sym|kicad_mod|lib|net|g|gcode|nc|ngc|ld|uvprojx|uvoptx|ioc)$/i;
const CODE_NAMES =
  /(^|\/)(makefile|dockerfile|cmakelists\.txt|kconfig|license|licence|copying|readme|changelog|authors|notice|package\.xml|platformio\.ini|requirements\.txt)$/i;

/**
 * How a file is shown. HTML and SVG are shown as text, never displayed as
 * pages or pictures (docs/SECURITY.md §1.4).
 */
export function fileKind(path: string): FileKind {
  const p = path.toLowerCase();
  if (/\.(md|markdown)$/.test(p)) return "markdown";
  if (/\.(png|jpe?g|gif|webp|bmp)$/.test(p)) return "image";
  if (/\.pdf$/.test(p)) return "pdf";
  if (/\.(stl|obj)$/.test(p)) return "mesh";
  if (/\.(step|stp)$/.test(p)) return "step";
  if (/\.(kicad_sch|kicad_pcb)$/.test(p)) return "kicad";
  if (CODE.test(p) || CODE_NAMES.test(p)) return "code";
  return "other";
}

/** Text files larger than this are offered as downloads only. */
export const MAX_TEXT_BYTES = 1024 * 1024;
/** Images larger than this are offered as downloads only. */
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
/** Meshes larger than this are offered as downloads only. */
export const MAX_MESH_BYTES = 80 * 1024 * 1024;

/** Highlight.js language for a file, when the extension says it clearly. */
export function codeLanguage(path: string): string | undefined {
  const ext = path.toLowerCase().split(".").pop() ?? "";
  const map: Record<string, string> = {
    c: "c",
    h: "c",
    cc: "cpp",
    cpp: "cpp",
    cxx: "cpp",
    hh: "cpp",
    hpp: "cpp",
    hxx: "cpp",
    ino: "cpp",
    py: "python",
    pyi: "python",
    js: "javascript",
    mjs: "javascript",
    cjs: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    java: "java",
    kt: "kotlin",
    rs: "rust",
    go: "go",
    rb: "ruby",
    php: "php",
    cs: "csharp",
    swift: "swift",
    lua: "lua",
    sh: "bash",
    bash: "bash",
    zsh: "bash",
    ps1: "powershell",
    cmake: "cmake",
    json: "json",
    jsonc: "json",
    yaml: "yaml",
    yml: "yaml",
    toml: "ini",
    ini: "ini",
    cfg: "ini",
    xml: "xml",
    urdf: "xml",
    xacro: "xml",
    sdf: "xml",
    launch: "xml",
    html: "xml",
    htm: "xml",
    svg: "xml",
    css: "css",
    scss: "scss",
    makefile: "makefile",
    mk: "makefile",
  };
  if (/(^|\/)(makefile)$/i.test(path)) return "makefile";
  if (/(^|\/)cmakelists\.txt$/i.test(path)) return "cmake";
  return map[ext];
}

/** "docs/../img/a.png" from "docs/guide.md": a path inside the repository, or null. */
export function resolveRepoPath(from: string, target: string): string | null {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("//")) {
    return null;
  }
  const [pathPart] = target.split(/[?#]/);
  if (!pathPart) return null;
  const base = pathPart.startsWith("/") ? [] : from.split("/").slice(0, -1);
  const out = [...base];
  for (const part of pathPart.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (out.length === 0) return null;
      out.pop();
    } else {
      try {
        out.push(decodeURIComponent(part));
      } catch {
        out.push(part);
      }
    }
  }
  return out.join("/");
}
