import { cellText } from "@/lib/bom/cells";
import { stepTitle } from "./step-title";

// Build steps read from a guide file when the README lists none (item 17,
// decision 6, the owner, 2026-10-30): the guide's own "Step N" headings
// (DigiArm's assembly manual, JetBot's hardware setup), or the list of
// assembly guides an index gives in order (Sawppy's docs/README.md). Only
// what the creator wrote, in their order; nothing is guessed.

export interface GuideStep {
  title: string;
  /** The guide file, from the repository's root. */
  doc: string;
}

/**
 * "## Step 2: Thumb Module", "### Step 3 - Solder motor driver", and
 * "## Part1: Legs" (Yertle's design/README.md, 2026-10-30).
 */
const STEP_HEADING =
  /^#{1,6}\s*(?:step|part)\s*(\d+)\s*[:.)\-–—]\s*(.+?)\s*#*\s*$/i;

/** The guide's "Step N" headings, when they run 1, 2, 3… (three at least). */
export function stepHeadings(markdown: string, path: string): GuideStep[] {
  const steps: GuideStep[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    const m = line.match(STEP_HEADING);
    if (!m) continue;
    if (Number(m[1]) !== steps.length + 1) return [];
    const title = stepTitle(cellText(m[2]));
    if (!title) return [];
    steps.push({ title, doc: path });
  }
  // Three at least: two steps are one part of a build (Project Quiver's
  // structure sub-guide, the dry run of 2026-10-30).
  return steps.length >= 3 ? steps : [];
}

/** A Markdown link target, relative to the index's folder, as a tree path. */
function resolve(indexPath: string, target: string): string | null {
  if (/^[a-z]+:|^#|^\//i.test(target)) return null;
  const parts = indexPath.split("/").slice(0, -1);
  let raw: string;
  try {
    raw = decodeURIComponent(target.split("#")[0]);
  } catch {
    return null;
  }
  for (const piece of raw.split("/")) {
    if (piece === "" || piece === ".") continue;
    if (piece === "..") {
      if (!parts.length) return null;
      parts.pop();
    } else parts.push(piece);
  }
  return parts.join("/");
}

/**
 * Under an index's assembly heading ("## Mechanical Assembly"), its list of
 * links to guide files in the repository, in order (three at least).
 */
export function indexSteps(
  markdown: string,
  indexPath: string,
  files: ReadonlySet<string>,
): GuideStep[] {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((l) => /^#{1,6}\s.*assembl/i.test(l));
  if (start < 0) return [];
  const steps: GuideStep[] = [];
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,6}\s/.test(line)) break;
    const m = line.match(/^\s*(?:[*-]|\d+[.)])\s+\[([^\]]+)\]\(([^)\s]+)\)/);
    if (!m) {
      if (steps.length && line.trim() && !/^\s*(?:[*-]|\d+[.)])\s/.test(line))
        break;
      continue;
    }
    const doc = resolve(indexPath, m[2]);
    if (!doc || !/\.md$/i.test(doc) || !files.has(doc)) continue;
    steps.push({ title: stepTitle(cellText(m[1])), doc });
  }
  return steps.length >= 3 ? steps : [];
}

/** Guide files worth reading for steps, by name: assembly, build, setup. */
export const GUIDE_NAME =
  /(^|\/)[^/]*(assembl|hardware[_ -]?setup|build[_ -]?(guide|instructions?)|instructions?)[^/]*\.md$|(^|\/)(hardware|design)\/README\.md$/i;
/** Indexes of a docs folder. */
export const GUIDE_INDEX =
  /(^|\/)(docs?|documentation|instructions)\/(readme|index)\.md$/i;
