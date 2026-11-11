// Robots whose software is in another repository, under that repository's
// own licence file (the owner, 2026-11-08: YUBI's software is
// airoa-org/yubi-sw, Apache-2.0, not the CERN-OHL-W of its hardware
// repository). The software licence itself is set with robots:card-fix
// (docs/cards/); a robot page names the repository beside it, linked to the
// licence file at a pinned commit. Matched by repository, never by slug
// (lessons.md).

export interface SoftwareElsewhere {
  repo: string;
  /** The software's repository. */
  softwareRepo: string;
  /** Its licence file, read at this commit. */
  commit: string;
  path: string;
}

export const SOFTWARE_ELSEWHERE: SoftwareElsewhere[] = [
  {
    repo: "https://github.com/Toyota/yubi-hw",
    softwareRepo: "https://github.com/airoa-org/yubi-sw",
    commit: "1eccb041efc4d8966b03e4ccf4b402aa79d78be4",
    path: "LICENSE",
  },
  // The owner, 2026-11-11 (the Awesome Open Source Robots list's software
  // column): Thor's firmware is its creator's own fork of Grbl, whose
  // COPYING says "either version 3 of the License, or (at your option) any
  // later version"; AngelLM/Thor holds no code.
  {
    repo: "https://github.com/AngelLM/Thor",
    softwareRepo: "https://github.com/AngelLM/grbl",
    commit: "1f6437a77e3abcb652d3f8ce718faf7e041ae6ff",
    path: "COPYING",
  },
  // ROSMO's firmware is in the same organisation, under Apache-2.0;
  // rosmo-robot/Rosmo_3D holds no code.
  // OpenArm (the owner, 2026-11-11): enactic/openarm_hardware holds the
  // CAD (CERN-OHL-S-2.0); its code repositories (openarm_can, _ros2,
  // _description, _mujoco, _isaac_lab, _dataset, _teleop) are all
  // Apache-2.0, listed in the main repository, enactic/openarm, named here
  // as MABEL's "based on" names it for OpenArm's software.
  {
    repo: "https://github.com/enactic/openarm_hardware",
    softwareRepo: "https://github.com/enactic/openarm",
    commit: "e15e09e056098348d6f437389bbf48179caa82b6",
    path: "LICENSE",
  },
  {
    repo: "https://github.com/rosmo-robot/Rosmo_3D",
    softwareRepo: "https://github.com/rosmo-robot/rosmo-firmware",
    commit: "c460b0a013ec389b9da98feffd75d22b357534a7",
    path: "LICENSE",
  },
];

export function softwareElsewhere(
  sourceRepo: string,
): SoftwareElsewhere | null {
  const repo = sourceRepo.replace(/\/+$/, "").toLowerCase();
  return SOFTWARE_ELSEWHERE.find((s) => s.repo.toLowerCase() === repo) ?? null;
}

/** "airoa-org/yubi-sw": the repository's name, as the page shows it. */
export const repoName = (s: SoftwareElsewhere) =>
  s.softwareRepo.replace(/^https:\/\/github\.com\//, "");

/** The licence file at its pinned commit. */
export const licenseFileUrl = (s: SoftwareElsewhere) =>
  `${s.softwareRepo}/blob/${s.commit}/${s.path}`;
