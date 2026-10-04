// part_links: a 3D link or mesh name → a line of the parts list (1-based).
// They come from the creator's robot.yaml, or from Robotheca (database only,
// with the evidence), only where the match is certain. The creator's win.

export interface RobothecaPartLinks {
  links: Record<string, number>;
  /** Why each match is certain (where the repository says so). */
  evidence: string;
}

export type PartLinkSource = "creator" | "robotheca";

/**
 * Problems with a set of part_links: lines that are not in the parts list and
 * names that are not a link or mesh of the 3D model.
 */
export function partLinkProblems(
  field: string,
  links: Record<string, number>,
  bomLines: number,
  modelNames: ReadonlySet<string>,
): string[] {
  const problems: string[] = [];
  for (const [name, line] of Object.entries(links)) {
    if (!Number.isInteger(line) || line < 1 || line > bomLines) {
      problems.push(
        `${field}: ${name} points to line ${line}, but the parts list has ${bomLines} lines`,
      );
    }
    if (!modelNames.has(name)) {
      problems.push(`${field}: ${name} is not a link or mesh of the 3D model`);
    }
  }
  return problems;
}

/** Both sets merged, each link tagged with who added it. */
export function mergePartLinks(
  creator: Record<string, number> | null | undefined,
  robotheca: RobothecaPartLinks | null | undefined,
): Record<string, { line: number; addedBy: PartLinkSource }> {
  const merged: Record<string, { line: number; addedBy: PartLinkSource }> = {};
  for (const [name, line] of Object.entries(robotheca?.links ?? {})) {
    merged[name] = { line, addedBy: "robotheca" };
  }
  for (const [name, line] of Object.entries(creator ?? {})) {
    merged[name] = { line, addedBy: "creator" };
  }
  return merged;
}
