import type { RobotYaml } from "./types";

// Labels a robot page takes from the creator's own file (robotheca.yaml
// 1.0). `status: end_of_life` gives the "End of life" label Robotheca
// already shows for archived repositories (src/lib/import/batch.ts).

export const END_OF_LIFE_LABEL = "end_of_life";

/**
 * The robot's labels after publishing this file: the current ones, plus
 * "end_of_life" when the file says so. Null when nothing changes (the
 * stored labels are kept as they are). A label is never removed here: an
 * archived repository's label stays even if the file says otherwise.
 */
export function labelsFromFile(
  robot: Pick<RobotYaml, "status">,
  current: readonly string[],
): string[] | null {
  if (robot.status !== "end_of_life" || current.includes(END_OF_LIFE_LABEL)) {
    return null;
  }
  return [...current, END_OF_LIFE_LABEL];
}
