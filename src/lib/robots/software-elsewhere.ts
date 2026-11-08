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
