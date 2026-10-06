import type { TreeEntry } from "./repo-files";

// The robot page's "Software" and "Wiring and electronics" sections
// (Phase 7), read from the repository's file list: no file is opened.

const LANGUAGES: Array<[RegExp, string]> = [
  [/\.(c|h)$/i, "C"],
  [/\.(cc|cpp|cxx|hh|hpp|hxx)$/i, "C++"],
  [/\.ino$/i, "Arduino"],
  [/\.pyi?$/i, "Python"],
  [/\.(js|mjs|cjs|jsx)$/i, "JavaScript"],
  [/\.(ts|tsx)$/i, "TypeScript"],
  [/\.rs$/i, "Rust"],
  [/\.go$/i, "Go"],
  [/\.java$/i, "Java"],
  [/\.kt$/i, "Kotlin"],
  [/\.cs$/i, "C#"],
  [/\.swift$/i, "Swift"],
  [/\.lua$/i, "Lua"],
  [/\.m$/i, "MATLAB / Objective-C"],
  [/\.(sh|bash)$/i, "Shell"],
  [/\.(s|asm)$/i, "Assembly"],
  [/\.(v|sv)$/i, "Verilog"],
  [/\.(vhd|vhdl)$/i, "VHDL"],
];

/** Folders whose code is not the robot's own. */
const THIRD_PARTY =
  /(^|\/)(node_modules|vendor|third[-_]?party|3rdparty|external|deps|\.pio|build|dist|Drivers|Middlewares|CMSIS)(\/|$)/i;

export interface LanguageCount {
  language: string;
  files: number;
}

const languageOf = (path: string) =>
  LANGUAGES.find(([re]) => re.test(path))?.[1] ?? null;

/** The programming languages of the robot's code, most files first. */
export function codeLanguages(tree: TreeEntry[], max = 6): LanguageCount[] {
  const counts = new Map<string, number>();
  for (const [path] of tree) {
    if (THIRD_PARTY.test(path)) continue;
    const language = languageOf(path);
    if (language) counts.set(language, (counts.get(language) ?? 0) + 1);
  }
  return [...counts]
    .map(([language, files]) => ({ language, files }))
    .sort((a, b) => b.files - a.files || a.language.localeCompare(b.language))
    .slice(0, max);
}

export interface CodeFolder {
  path: string;
  files: number;
  languages: string[];
}

/**
 * The folders that hold the code: the top-level folders with code files, or
 * one level deeper when everything sits in one folder ("software/").
 */
export function codeFolders(tree: TreeEntry[], max = 8): CodeFolder[] {
  const code = tree
    .map(([path]) => path)
    .filter((path) => !THIRD_PARTY.test(path) && languageOf(path));
  const group = (depth: number) => {
    const folders = new Map<
      string,
      { files: number; languages: Set<string> }
    >();
    for (const path of code) {
      const parts = path.split("/");
      if (parts.length <= depth) continue;
      const folder = parts.slice(0, depth).join("/");
      const f = folders.get(folder) ?? { files: 0, languages: new Set() };
      f.files++;
      f.languages.add(languageOf(path)!);
      folders.set(folder, f);
    }
    return [...folders].map(([path, f]) => ({
      path,
      files: f.files,
      languages: [...f.languages].sort(),
    }));
  };
  let folders = group(1);
  if (folders.length === 1) {
    const deeper = group(2);
    if (deeper.length > 1) folders = deeper;
  }
  return folders
    .sort((a, b) => b.files - a.files || a.path.localeCompare(b.path))
    .slice(0, max);
}

export type ElectronicsKind =
  "kicad" | "eagle" | "altium" | "easyeda" | "gerber" | "fritzing" | "diagram";

export const ELECTRONICS_KIND_NAMES: Record<ElectronicsKind, string> = {
  kicad: "KiCad",
  eagle: "Eagle",
  altium: "Altium",
  easyeda: "EasyEDA",
  gerber: "Gerber (PCB manufacturing)",
  fritzing: "Fritzing",
  diagram: "Diagram",
};

const DIAGRAM_NAME =
  /schematic|wiring|circuit|pinout|connection|原理图|电路图|接线|连线|引脚|回路図|配線/i;

/** Schematics, circuit boards and wiring diagrams in the repository. */
export function electronicsFiles(
  tree: TreeEntry[],
  max = 40,
): Array<{ path: string; kind: ElectronicsKind }> {
  const found: Array<{ path: string; kind: ElectronicsKind }> = [];
  for (const [path] of tree) {
    if (THIRD_PARTY.test(path)) continue;
    const p = path.toLowerCase();
    const name = p.split("/").pop() ?? p;
    let kind: ElectronicsKind | null = null;
    if (/\.(kicad_sch|kicad_pcb)$/.test(p)) kind = "kicad";
    else if (/\.(sch|brd)$/.test(p)) kind = "eagle";
    else if (/\.(schdoc|pcbdoc)$/.test(p)) kind = "altium";
    else if (/\.(eprj|epro)$/.test(p) || /easyeda/.test(p)) kind = "easyeda";
    else if (
      /\.(gbr|gtl|gbl|gts|gbs|gto|gbo|gko|gm1)$/.test(p) ||
      (/\.zip$/.test(p) && /gerber/.test(name))
    )
      kind = "gerber";
    else if (/\.fzz$/.test(p)) kind = "fritzing";
    else if (/\.(pdf|png|jpe?g|svg)$/.test(p) && DIAGRAM_NAME.test(name))
      kind = "diagram";
    if (kind) found.push({ path, kind });
  }
  // A Gerber set is many files: keep one line per folder.
  const seen = new Set<string>();
  return found
    .filter(({ path, kind }) => {
      if (kind !== "gerber" || /\.zip$/i.test(path)) return true;
      const folder = path.split("/").slice(0, -1).join("/");
      if (seen.has(folder)) return false;
      seen.add(folder);
      return true;
    })
    .map(({ path, kind }) =>
      kind === "gerber" && !/\.zip$/i.test(path)
        ? { path: path.split("/").slice(0, -1).join("/") || path, kind }
        : { path, kind },
    )
    .slice(0, max);
}

const CABLE =
  /cable|\bwires?\b|wiring|harness|connector|jumper|dupont|\bjst\b|\bxt[36]0\b|\bxh\s?2\.54\b|\bgh\s?1\.25\b|\bph\s?2\.0\b|ribbon|\bffc\b|\bfpc\b|terminal|crimp|排线|导线|电线|线缆|线材|数据线|连接线|杜邦|端子|连接器|插头|插座|ケーブル|コネクタ|케이블|커넥터/i;

/** Parts list lines that are cables and connectors. */
export function isCablePart(name: string): boolean {
  return CABLE.test(name);
}
