import type { SimulationFile } from "./plan";

// The files a MuJoCo model (MJCF) names: its includes, then the meshes,
// textures and height fields of every included file. Read from the XML
// text (attributes of a few elements), so it runs the same in the browser
// and in tests. Paths are relative to the main file's folder, as MuJoCo
// reads them; "../" is allowed, absolute paths are not (they name files on
// the creator's computer).

export interface MjcfRefs {
  includes: string[];
  meshes: string[];
  textures: string[];
  /** Height fields, skins and attached models: read like meshes' folder-less files. */
  others: string[];
  meshdir?: string;
  texturedir?: string;
  assetdir?: string;
}

const TAG = /<(include|mesh|texture|hfield|skin|model|compiler)\b([^>]*)>/g;
const ATTR = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const TEXTURE_FILES = [
  "file",
  "fileright",
  "fileleft",
  "fileup",
  "filedown",
  "filefront",
  "fileback",
];

function attributes(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of text.matchAll(ATTR)) out[m[1]] = m[2] ?? m[3] ?? "";
  return out;
}

export function scanMjcf(xml: string): MjcfRefs {
  const refs: MjcfRefs = { includes: [], meshes: [], textures: [], others: [] };
  const text = xml.replace(/<!--[\s\S]*?-->/g, "");
  for (const [, tag, attrText] of text.matchAll(TAG)) {
    const a = attributes(attrText);
    if (tag === "compiler") {
      if (a.meshdir !== undefined) refs.meshdir = a.meshdir;
      if (a.texturedir !== undefined) refs.texturedir = a.texturedir;
      if (a.assetdir !== undefined) refs.assetdir = a.assetdir;
    } else if (tag === "include") {
      if (a.file) refs.includes.push(a.file);
    } else if (tag === "mesh") {
      if (a.file) refs.meshes.push(a.file);
    } else if (tag === "texture") {
      for (const name of TEXTURE_FILES)
        if (a[name]) refs.textures.push(a[name]);
    } else if (a.file) {
      refs.others.push(a.file);
    }
  }
  return refs;
}

/** "a/b/../c" → "a/c"; null when it leaves the repository or is absolute. */
export function normalise(path: string): string | null {
  if (/^([a-z]:)?[\\/]/i.test(path) || /^[a-z]+:\/\//i.test(path)) return null;
  const out: string[] = [];
  for (const part of path.replace(/\\/g, "/").split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (out.length === 0) return null;
      out.pop();
    } else out.push(part);
  }
  return out.join("/");
}

const dirname = (path: string) => path.split("/").slice(0, -1).join("/");
const join = (...parts: Array<string | undefined>) =>
  parts.filter(Boolean).join("/");

export interface MjcfFile {
  /** Where MuJoCo looks for it (the model's own spelling). */
  name: string;
  /** The repository file (its case may differ). */
  path: string;
  size: number;
}

export type MjcfResult =
  | { ok: true; xml: MjcfFile[]; assets: MjcfFile[] }
  | { ok: false; missing: string };

/**
 * Every file of the model at `main`, checked against the repository's
 * files. `read` returns an XML file's text (downloaded by the caller).
 * Missing or absolute paths stop the load: MuJoCo would refuse the model.
 */
export async function mjcfFiles(
  main: string,
  files: SimulationFile[],
  read: (file: MjcfFile) => Promise<string>,
): Promise<MjcfResult> {
  const exact = new Map(files.map((f) => [f.path, f]));
  const folded = new Map(files.map((f) => [f.path.toLowerCase(), f]));
  // Repositories made on Windows often differ in case ("base.STL").
  const find = (name: string): MjcfFile | null => {
    const file = exact.get(name) ?? folded.get(name.toLowerCase());
    return file ? { name, path: file.path, size: file.size } : null;
  };

  const mainDir = dirname(main);
  const xml: MjcfFile[] = [];
  const all: MjcfRefs = { includes: [], meshes: [], textures: [], others: [] };
  const queue: Array<{ ref: string; from: string }> = [{ ref: main, from: "" }];
  const seen = new Set<string>();
  while (queue.length > 0) {
    const { ref, from } = queue.shift()!;
    // Includes are read from the main file's folder; some models write them
    // from the including file's folder instead.
    const tries =
      ref === main ? [main] : [join(mainDir, ref), join(dirname(from), ref)];
    let file: MjcfFile | null = null;
    for (const t of tries) {
      const name = normalise(t);
      if (name !== null) file = find(name);
      if (file) break;
    }
    if (!file) return { ok: false, missing: ref };
    if (seen.has(file.name)) continue;
    seen.add(file.name);
    if (xml.length >= 50)
      return { ok: false, missing: "too many included files" };
    xml.push(file);
    const refs = scanMjcf(await read(file));
    for (const include of refs.includes)
      queue.push({ ref: include, from: file.name });
    all.meshes.push(...refs.meshes);
    all.textures.push(...refs.textures);
    all.others.push(...refs.others);
    // The compiler's folders apply to the whole model; the last one counts.
    if (refs.meshdir !== undefined) all.meshdir = refs.meshdir;
    if (refs.texturedir !== undefined) all.texturedir = refs.texturedir;
    if (refs.assetdir !== undefined) all.assetdir = refs.assetdir;
  }

  const assets = new Map<string, MjcfFile>();
  const absolute = (path: string) => /^([a-z]:)?[\\/]/i.test(path);
  const add = (folder: string | undefined, ref: string): string | null => {
    // A folder on the creator's computer ("/home/…/meshes").
    if (absolute(ref)) return ref;
    if (folder && absolute(folder)) return join(folder.replace(/\/$/, ""), ref);
    const name = normalise(join(mainDir, folder, ref));
    const file = name === null ? null : find(name);
    if (!file) return ref;
    assets.set(file.name, file);
    return null;
  };
  const meshdir = all.meshdir ?? all.assetdir;
  const texturedir = all.texturedir ?? all.assetdir;
  for (const ref of all.meshes) {
    const missing = add(meshdir, ref);
    if (missing) return { ok: false, missing };
  }
  for (const ref of all.textures) {
    const missing = add(texturedir, ref);
    if (missing) return { ok: false, missing };
  }
  for (const ref of all.others) {
    const missing = add(all.assetdir, ref);
    if (missing) return { ok: false, missing };
  }
  return { ok: true, xml, assets: [...assets.values()] };
}
