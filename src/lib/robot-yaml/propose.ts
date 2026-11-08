import { Document, isMap, isScalar, type Pair, type Scalar } from "yaml";
import type { Analysis } from "@/lib/import/analyse";
import { filesDraft } from "@/lib/import/draft";
import { generateRobotYaml } from "./generate";
import { CATEGORIES, DIFFICULTIES, type RobotYaml } from "./types";
import { robotSchema1 } from "./validate";

// The generator (track A, item 3; docs/ROBOTHECA_YAML_PLAN.md part d): a
// robotheca.yaml proposed from the import's analysis of a repository (its
// files and licence files, read as data; nothing from it is ever run).
// Robotheca never guesses: what the repository does not say (the type, the
// level, the summary when GitHub has none, a licence without a licence
// file) is left empty with a comment saying what to write, so the checker
// points at it. No AI is used.

export interface Proposal {
  /** The file to copy, as text. */
  text: string;
  /** "creator": the repository already has a valid robotheca.yaml. */
  from: "creator" | "files";
  /** Required fields left for the creator to fill in, in file order. */
  toFill: string[];
}

const SUMMARY_MAX = robotSchema1.properties.summary.maxLength;
const NAME_MAX = robotSchema1.properties.name.maxLength;

/** "my_robot-arm" → "My robot arm": a start, the creator checks it. */
export function nameFromRepo(repo: string): string {
  const words = repo.replace(/[-_.]+/g, " ").trim();
  const name = words.charAt(0).toUpperCase() + words.slice(1);
  return [...name].slice(0, NAME_MAX).join("");
}

/** GitHub's description as a summary, when it fits; never invented. */
function summaryFrom(description: string | null): string | null {
  const text = description?.replace(/\s+/g, " ").trim();
  if (!text || [...text].length > SUMMARY_MAX) return null;
  return text;
}

const HEADER = [
  " Proposed by Robotheca from the repository's files and licence files.",
  " Check every line before you add it to your repository, then check it",
  " again at https://robotheca.org/robotheca-yaml/check.",
].join("\n");

/** A key whose value is left for the creator, with what to write there. */
function leaveEmpty(doc: Document, path: string[], comment: string) {
  // A node (not a bare null), so it can carry its comment.
  const node = doc.createNode(null) as Scalar;
  node.comment = ` ${comment}`;
  doc.setIn(path, node);
}

/** A pair's key as text: setIn adds bare keys, the constructor nodes. */
const keyOf = (pair: Pair) =>
  isScalar(pair.key) ? String(pair.key.value) : String(pair.key);

/** Put `key` right after `after` in the top mapping (schema order). */
function moveAfter(doc: Document, key: string, after: string) {
  const map = doc.contents;
  if (!isMap(map)) return;
  const items = map.items as Pair[];
  const at = items.findIndex((p) => keyOf(p) === key);
  if (at < 0) return;
  const [pair] = items.splice(at, 1);
  const prev = items.findIndex((p) => keyOf(p) === after);
  items.splice(prev + 1, 0, pair);
}

/**
 * The robotheca.yaml Robotheca proposes for an analysed repository.
 * `repositoryUrl` is the repository's home (no commit: adding the file
 * makes a new one).
 */
export function proposeRobothecaYaml(
  analysis: Analysis,
  repositoryUrl: string,
): Proposal {
  // The creator's own valid file comes first, as the import does.
  if (analysis.robotYaml?.ok) {
    return {
      text: generateRobotYaml(analysis.robotYaml.robot),
      from: "creator",
      toFill: [],
    };
  }

  const files = filesDraft(analysis);
  const summary = summaryFrom(analysis.repo.description);
  const hardware = files.license?.hardware || null;
  const software = files.license?.software || null;

  // Everything known, in the schema's order; the unknowns are added empty.
  const known: Partial<RobotYaml> = {
    format_version: "1.0",
    name: nameFromRepo(analysis.repo.name),
    ...(summary && { summary }),
    source: { repository: repositoryUrl },
    ...(files.files &&
      Object.keys(files.files).length > 0 && { files: files.files }),
  };
  const doc = new Document(known, { version: "1.2" });
  doc.commentBefore = HEADER;
  const toFill: string[] = [];

  if (!summary) {
    leaveEmpty(
      doc,
      ["summary"],
      `one or two sentences, at most ${SUMMARY_MAX} characters`,
    );
    moveAfter(doc, "summary", "name");
    toFill.push("summary");
  }
  leaveEmpty(doc, ["category"], `choose one: ${CATEGORIES.join(", ")}`);
  moveAfter(doc, "category", "summary");
  toFill.push("category");
  leaveEmpty(doc, ["difficulty"], `choose one: ${DIFFICULTIES.join(", ")}`);
  moveAfter(doc, "difficulty", "category");
  toFill.push("difficulty");

  // Licences: from the licence files only, never from GitHub's label.
  doc.setIn(["license", "hardware"], hardware);
  doc.setIn(["license", "software"], software);
  moveAfter(doc, "license", "difficulty");
  for (const [role, value] of [
    ["hardware", hardware],
    ["software", software],
  ] as const) {
    if (!value) {
      leaveEmpty(
        doc,
        ["license", role],
        `no ${role} licence file found: an SPDX identifier such as ${role === "hardware" ? "CERN-OHL-S-2.0" : "MIT"}`,
      );
      toFill.push(`license.${role}`);
    }
  }

  // An empty value (`category:`), not the word "null".
  const text = doc.toString({ lineWidth: 0, nullStr: "" });
  return { text, from: "files", toFill };
}
