// A creator's own terms beside the licenses, said in plain words on the
// robot page and linked to the creator's file at the pinned commit (the
// owner, 2026-11-05: Aero Hand Open's "Commercial Integration Permission"
// for hands bought from the company, which its licenses alone do not
// show). The licenses themselves stay as the files state them. Matched by
// repository, never by slug (lessons.md).

export interface LicenceNote {
  /** The robot, as Robot.sourceRepo writes it. */
  repo: string;
  /** The note, in the owner's words. */
  text: string;
  /** The creator's file that says it, at the robot's pinned commit. */
  path: string;
  /** The link's words. */
  label: string;
}

export const LICENCE_NOTES: LicenceNote[] = [
  {
    repo: "https://github.com/Chestnut-Robotics/aero-hand-open",
    text: "Selling products that use Aero Hand units bought from Chestnut Robotics is allowed. Making or selling hands or parts from the design files is not.",
    path: "LICENSE.md",
    label: "Chestnut Robotics' licensing guide",
  },
];

const key = (repo: string) => repo.trim().replace(/\/+$/, "").toLowerCase();

/** The note for a robot's repository, if it has one. */
export function licenceNote(sourceRepo: string): LicenceNote | null {
  return LICENCE_NOTES.find((n) => key(n.repo) === key(sourceRepo)) ?? null;
}
