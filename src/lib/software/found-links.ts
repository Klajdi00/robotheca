// The software a robot uses, found by Robotheca in its dependency files
// (docs/SOFTWARE_PLAN.md, "Software and robots"; the owner, 2026-10-16:
// "Software that runs on this robot"). Each file is read as text at the
// robot's pinned commit, never run; the names it declares are matched
// exactly against the catalogue's aliases (pip names, ROS packages,
// library names). Each link keeps the file and line it was found at.

export interface DeclaredName {
  name: string;
  /** 1-based line in the file. */
  line: number;
}

/**
 * The dependency files Robotheca reads, by name: ROS package manifests,
 * Python requirements and project files, PlatformIO and Arduino library
 * manifests, CMake projects and conda environments.
 */
export function isDependencyFile(path: string): boolean {
  // Never other projects' files: installed packages, build outputs (a ROS
  // workspace's install/ once linked UNI-WR2 to Cartographer's own
  // dependencies) and vendored code.
  if (
    /(^|\/)(node_modules|\.git|build|install|install_isolated|devel|devel_isolated|log|third_party|thirdparty|3rdparty|vendor)\//i.test(
      path,
    )
  ) {
    return false;
  }
  const base = path.slice(path.lastIndexOf("/") + 1).toLowerCase();
  return (
    base === "package.xml" ||
    /^requirements.*\.txt$/.test(base) ||
    base === "pyproject.toml" ||
    base === "setup.py" ||
    base === "platformio.ini" ||
    base === "library.properties" ||
    base === "cmakelists.txt" ||
    base === "environment.yml" ||
    base === "environment.yaml"
  );
}

/**
 * A name as pip, ROS and libraries compare them: case, and runs of - _ . and
 * spaces (Arduino library names), ignored.
 */
export function normalizeName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[-_.\s]+/g, "-");
}

const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*/;
const ROS_TAG =
  /<(depend|build_depend|exec_depend|run_depend|build_export_depend)>\s*([A-Za-z0-9_-]+)\s*<\//g;
const QUOTED_REQUIREMENT =
  /["']([A-Za-z0-9][A-Za-z0-9._-]*)\s*(?:\[[^\]]*\])?\s*(?:[<>=!~;@ ]|["'])/g;

function each(
  text: string,
  visit: (line: string, n: number, out: DeclaredName[]) => void,
): DeclaredName[] {
  const out: DeclaredName[] = [];
  text.split(/\r?\n/).forEach((line, i) => visit(line, i + 1, out));
  return out;
}

function packageXml(text: string): DeclaredName[] {
  return each(text, (line, n, out) => {
    for (const m of line.matchAll(ROS_TAG)) out.push({ name: m[2], line: n });
  });
}

function requirementsTxt(text: string): DeclaredName[] {
  return each(text, (raw, n, out) => {
    const line = raw.replace(/#.*/, "").trim();
    if (!line || line.startsWith("-")) return;
    const m = NAME.exec(line);
    if (m) out.push({ name: m[0], line: n });
  });
}

/** Quoted requirements inside a list that opens with `opener`. */
function quotedList(text: string, opener: RegExp): DeclaredName[] {
  let inside = false;
  let depth = 0;
  return each(text, (line, n, out) => {
    let rest = line;
    if (!inside) {
      const at = rest.search(opener);
      if (at < 0) return;
      inside = true;
      depth = 0;
      rest = rest.slice(at);
    }
    for (const m of rest.matchAll(QUOTED_REQUIREMENT)) {
      out.push({ name: m[1], line: n });
    }
    for (const c of rest) {
      if (c === "[") depth++;
      if (c === "]") depth--;
    }
    if (depth <= 0) inside = false;
  });
}

function pyprojectToml(text: string): DeclaredName[] {
  // PEP 621 lists, then Poetry's table of names.
  const listed = quotedList(text, /\b(dependencies|requires)\s*=\s*\[/);
  let poetry = false;
  const tabled = each(text, (raw, n, out) => {
    const line = raw.trim();
    if (line.startsWith("[")) {
      poetry = /^\[tool\.poetry\.(group\.[^.]+\.)?dependencies\]$/.test(line);
      return;
    }
    if (!poetry) return;
    const m = /^([A-Za-z0-9][A-Za-z0-9._-]*)\s*=/.exec(line);
    if (m && m[1].toLowerCase() !== "python") out.push({ name: m[1], line: n });
  });
  return [...listed, ...tabled];
}

function setupPy(text: string): DeclaredName[] {
  return quotedList(text, /\binstall_requires\s*=\s*\[/);
}

function platformioIni(text: string): DeclaredName[] {
  let inside = false;
  return each(text, (raw, n, out) => {
    const line = raw.replace(/;.*/, "");
    const start = /^\s*lib_deps\s*=\s*(.*)$/.exec(line);
    let value: string | null = null;
    if (start) {
      inside = true;
      value = start[1];
    } else if (inside && /^\s+\S/.test(line)) {
      value = line;
    } else if (inside) {
      inside = false;
    }
    if (!value) return;
    for (const item of value.split(",")) {
      // owner/name@version, name@version, or a URL (left out).
      const spec = item.trim();
      if (!spec || spec.includes("://")) continue;
      // Library names may hold spaces ("Adafruit PWM Servo Driver Library").
      const name = spec.split("@")[0].split("/").pop()!.trim();
      if (NAME.test(name)) out.push({ name, line: n });
    }
  });
}

function libraryProperties(text: string): DeclaredName[] {
  return each(text, (line, n, out) => {
    const m = /^\s*depends\s*=\s*(.*)$/.exec(line);
    if (!m) return;
    for (const item of m[1].split(",")) {
      const name = item.replace(/\(.*\)/, "").trim();
      if (name) out.push({ name, line: n });
    }
  });
}

function cmakeLists(text: string): DeclaredName[] {
  return each(text, (line, n, out) => {
    for (const m of line.matchAll(/find_package\s*\(\s*([A-Za-z0-9_]+)/gi)) {
      out.push({ name: m[1], line: n });
    }
  });
}

function environmentYml(text: string): DeclaredName[] {
  let inside = false;
  return each(text, (raw, n, out) => {
    if (/^dependencies\s*:/.test(raw)) {
      inside = true;
      return;
    }
    if (inside && /^\S/.test(raw)) inside = false;
    if (!inside) return;
    const m = /^\s*-\s*([A-Za-z0-9][A-Za-z0-9._-]*)/.exec(raw);
    if (m && m[1] !== "pip") out.push({ name: m[1], line: n });
  });
}

/** The names a dependency file declares, with their lines. */
export function declaredNames(path: string, text: string): DeclaredName[] {
  const base = path.slice(path.lastIndexOf("/") + 1).toLowerCase();
  if (base === "package.xml") return packageXml(text);
  if (/^requirements.*\.txt$/.test(base)) return requirementsTxt(text);
  if (base === "pyproject.toml") return pyprojectToml(text);
  if (base === "setup.py") return setupPy(text);
  if (base === "platformio.ini") return platformioIni(text);
  if (base === "library.properties") return libraryProperties(text);
  if (base === "cmakelists.txt") return cmakeLists(text);
  if (base === "environment.yml" || base === "environment.yaml") {
    return environmentYml(text);
  }
  return [];
}

export interface FoundLink {
  softwareId: string;
  path: string;
  line: number;
}

/**
 * The catalogue entries a robot's files name, the first place each is
 * named. `aliases` maps a normalized alias to the entries that carry it.
 */
export function matchLinks(
  files: Array<{ path: string; text: string }>,
  aliases: Map<string, string[]>,
): FoundLink[] {
  const found = new Map<string, FoundLink>();
  for (const file of files) {
    for (const { name, line } of declaredNames(file.path, file.text)) {
      for (const softwareId of aliases.get(normalizeName(name)) ?? []) {
        if (!found.has(softwareId)) {
          found.set(softwareId, { softwareId, path: file.path, line });
        }
      }
    }
  }
  return [...found.values()];
}

/** The alias index of the catalogue's entries. */
export function aliasIndex(
  entries: Array<{ id: string; aliases: string[] }>,
): Map<string, string[]> {
  const index = new Map<string, string[]>();
  for (const entry of entries) {
    for (const alias of entry.aliases) {
      const key = normalizeName(alias);
      if (!key) continue;
      const ids = index.get(key) ?? [];
      if (!ids.includes(entry.id)) ids.push(entry.id);
      index.set(key, ids);
    }
  }
  return index;
}

/**
 * Frameworks robot.yaml can name (`software.framework`) that are one
 * catalogue entry, found by its repository. A robot whose robot.yaml names
 * one and whose README names it too is linked to it: SO-101 said "Framework
 * LeRobot" but linked no software (the missions, 2026-10-21). "arduino"
 * (the IDE, the CLI or PlatformIO?) and "ros"/"ros2" (many packages) are not
 * one entry, so they are left out.
 */
export const FRAMEWORK_ENTRIES: Record<
  string,
  { repo: string; named: RegExp }
> = {
  lerobot: {
    repo: "https://github.com/huggingface/lerobot",
    named: /\blerobot\b/i,
  },
  micropython: {
    repo: "https://github.com/micropython/micropython",
    named: /\bmicro ?python\b/i,
  },
};

/** The first README line (1-based) that names the framework, or null. */
export function frameworkLine(
  framework: string,
  readme: string,
): number | null {
  const entry = FRAMEWORK_ENTRIES[framework];
  if (!entry) return null;
  const index = readme.split(/\r?\n/).findIndex((l) => entry.named.test(l));
  return index < 0 ? null : index + 1;
}
