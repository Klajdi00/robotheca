// The open designs a robot is built from (the owner, 2026-11-05: "Includes"
// on its page, each with its own license read from its own repository, and
// "Based on" links to their Robotheca pages). Read by hand from the
// creator's notices; each license file read by identifyLicenseText at the
// commit given. Matched by repository, never by slug (lessons.md).

export interface ComponentLicense {
  /** What it covers, in the component's own words. */
  covers: "hardware" | "software" | "hardware and software";
  /** SPDX expression. */
  license: string;
  /** The repository the license file is in. */
  repo: string;
  path: string;
  commit: string;
  /** The copyright notice the license asks to keep, word for word. */
  notice?: string;
}

export interface BasedOnPart {
  name: string;
  /** What the robot uses it for. */
  usedFor: string;
  /** Its Robotheca page, if it has one: the robot whose sourceRepo this is. */
  robotRepo: string;
  licenses: ComponentLicense[];
}

export interface BasedOn {
  /** The robot, as Robot.sourceRepo writes it. */
  repo: string;
  /** "remix": the whole design is a remix of its one part (default "includes"). */
  relation?: "includes" | "remix";
  parts: BasedOnPart[];
  /** Where the creator says so. */
  source: string;
  /** The creator confirmed it in their own words, outside the repository. */
  confirmed?: string;
  /** What the page says of that confirmation, word for word (the owner). */
  confirmedLine?: string;
}

export const BASED_ON: BasedOn[] = [
  {
    repo: "https://github.com/robotmabel/open_mabel",
    parts: [
      {
        name: "OpenArm",
        usedFor: "the two arms",
        robotRepo: "https://github.com/enactic/openarm_hardware",
        licenses: [
          {
            covers: "hardware",
            license: "CERN-OHL-S-2.0",
            repo: "https://github.com/enactic/openarm_hardware",
            path: "LICENSE.txt",
            commit: "eefc9fa5509562e5e4d630db9a52027afdbc6af1",
          },
          {
            covers: "software",
            license: "Apache-2.0",
            repo: "https://github.com/enactic/openarm",
            path: "LICENSE",
            commit: "c3fd885244961ded234a4e53ea1200f7efa30aa7",
          },
        ],
      },
      {
        name: "ORCA Hand",
        usedFor: "the two hands",
        robotRepo: "https://github.com/orcahand/orcahand_hardware",
        licenses: [
          {
            covers: "hardware and software",
            license: "CC-BY-4.0",
            repo: "https://github.com/orcahand/orcahand_hardware",
            path: "LICENSE",
            commit: "0ce26465a4f67c8ab3391cf157853ac24b1fb9c1",
          },
        ],
      },
    ],
    source:
      "NOTICE and THIRD_PARTY_NOTICES.md at 2f9229f: “MABEL's arms are derived from OpenArm (Enactic, Inc.) — hardware CERN-OHL-S-2.0, software Apache-2.0. MABEL's hands are derived from the ORCA Hand (ORCA Dexterity, Inc. / ETH Zurich Soft Robotics Lab) — CC BY 4.0.” (read 2026-11-05)",
    confirmed:
      "its creator, on X, in reply to Robotheca's post: hardware CERN-OHL-S-2.0, software Apache-2.0, separate licenses because MABEL uses the OpenArm design and the ORCA hands (the owner, 2026-11-05)",
    // The owner, 2026-11-05, midday: these words, without the link for now.
    confirmedLine: "Confirmed by the creator on X, 5 November 2026",
  },
  {
    // The Thingiverse pilot (local only, 2026-11-05).
    repo: "https://github.com/ToolKnox/hawkridge-odri-solo8-open-quadruped-robot",
    relation: "remix",
    parts: [
      {
        name: "Solo-8 (Quadruped Robot 8dof v2)",
        usedFor: "by Felix Grimminger and the Open Dynamic Robot Initiative",
        robotRepo:
          "https://github.com/open-dynamic-robot-initiative/open_robot_actuator_hardware",
        licenses: [
          {
            covers: "hardware and software",
            license: "BSD-3-Clause",
            repo: "https://github.com/open-dynamic-robot-initiative/open_robot_actuator_hardware",
            path: "LICENSE",
            commit: "66af1522b4fba0ec4a1d7790e66f5e4652208d30",
            notice:
              "Copyright (c) 2019, New York University and Max Planck Gesellschaft. All rights reserved.",
          },
        ],
      },
    ],
    source:
      "README.md at e039d92, “Credits and license”: “Remix of Solo-8 (Quadruped Robot 8dof v2) by Felix Grimminger and the Open Dynamic Robot Initiative, BSD 3-Clause License. … The upstream license is kept at LICENSE and source/upstream/LICENSE.” (read 2026-11-05)",
  },
  {
    // The owner, 2026-11-11: "Link low_cost_robot to Koch v1.1 as the
    // design it's based on" (the Awesome Open Source Robots list).
    repo: "https://github.com/jess-moss/koch-v1-1",
    relation: "remix",
    parts: [
      {
        name: "Low-Cost Robot Arm (low_cost_robot)",
        usedFor: "by Alexander Koch",
        robotRepo: "https://github.com/AlexanderKoch-Koch/low_cost_robot",
        licenses: [
          {
            covers: "hardware and software",
            license: "MIT",
            repo: "https://github.com/AlexanderKoch-Koch/low_cost_robot",
            path: "LICENSE",
            commit: "0602b0c1e6a67d8f6ab96f81d1378639018d98af",
            notice: "Copyright (c) 2024 Alexander Koch",
          },
        ],
      },
    ],
    source:
      "README.md at 1a553e1: “This page contains the instructions to build a low-cost robot arm. It's an improved version of the original Alexander Koch's robot to ease assembly. Thus, we call it Koch v1.1” (read 2026-11-11)",
  },
];

/** The designs this robot is built from, if listed. */
export function basedOnFor(repo: string): BasedOn | undefined {
  const url = repo.toLowerCase();
  return BASED_ON.find((b) => b.repo.toLowerCase() === url);
}
