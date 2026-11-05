import type { FoundLicenses, LicenseFinding } from "./licenses";

// Licenses kept as they are until the owner decides (the owner, 2026-11-04):
// the rule of fc1e2a6 (a software license only from its own folder) would
// give these six robots the root's software license on their next read.
// Every read (an import, an edit, a guide) keeps the reading below, the one
// their pages show; the files are still read and listed as found. Matched
// by repository, never by slug (lessons.md). Under the rule, each one's
// license files at the commit its page is pinned to: docs/LICENSE_FREEZE.md.

interface FrozenLicenses {
  repo: string;
  hardware: LicenseFinding;
  software: LicenseFinding;
}

export const FROZEN_LICENSES: FrozenLicenses[] = [
  {
    repo: "https://github.com/ElectronicCats/Escornabot-Makech",
    hardware: { expression: "CERN-OHL-1.2", files: ["LICENSE_HARDWARE"] },
    software: {
      expression: "GPL-2.0-only",
      files: [
        "Makech/firmware/Escornabot/LICENSE.txt",
        "Ogaki/software/Ogaki_ArduinoMicro/LICENSE.txt",
        "Ogaki/software/Ogaki_ArduinoNano/LICENSE.txt",
      ],
    },
  },
  {
    repo: "https://github.com/norma-core/norma-core",
    hardware: {
      expression: "Apache-2.0",
      files: [
        "hardware/elrobot/LICENSE",
        "hardware/lamp/LICENSE",
        "hardware/pgripper/LICENSE",
      ],
    },
    software: {
      expression: "Apache-2.0",
      files: ["software/ai/smolvla_py/LICENSE.md"],
    },
  },
  {
    repo: "https://github.com/fedecomi04/opensource-spinal-quadruped",
    hardware: {
      expression: "Apache-2.0",
      files: ["ros2_ws/src/hardware_check/LICENSE"],
    },
    software: {
      expression: "Apache-2.0",
      files: [
        "ros2_ws/src/leg_command/LICENSE",
        "ros2_ws/src/mujoco_interface/LICENSE",
        "ros2_ws/src/spine_roll_inclined_plane/LICENSE",
        "ros2_ws/src/trot/LICENSE",
      ],
    },
  },
  {
    repo: "https://github.com/robot-learning-co/trlc-dk1",
    hardware: { expression: "Apache-2.0", files: ["LICENSE"] },
    software: {
      expression: "MIT",
      files: ["lerobot_robot_trlc_dk1/motors/DM_Control_Python/LICENSE"],
    },
  },
  {
    repo: "https://github.com/reubenstr/zuko",
    hardware: { expression: "MIT", files: ["LICENSE"] },
    software: {
      expression: "BSD-3-Clause",
      files: ["quad_ws/src/quad_udrf/LICENSE"],
    },
  },
  {
    repo: "https://github.com/IWIN-FINS/FinsROV-An-Underwater-Camera-Based-Multi-Robot-Platform",
    hardware: { expression: "MIT", files: ["LICENSE"] },
    software: {
      expression: "GPL-3.0-only",
      files: ["Code/Lower_Level_Controller/LICENSE"],
    },
  },
];

/** The reading, or the frozen one when this repository's is frozen. */
export function withFrozenLicenses(
  owner: string,
  name: string,
  found: FoundLicenses,
): FoundLicenses {
  const url = `https://github.com/${owner}/${name}`.toLowerCase();
  const frozen = FROZEN_LICENSES.find((f) => f.repo.toLowerCase() === url);
  if (!frozen) return found;
  // The frozen files are not folder notes.
  const used = new Set([...frozen.hardware.files, ...frozen.software.files]);
  const folders = (found.folders ?? []).filter((f) => !used.has(f.path));
  return {
    ...found,
    hardware: frozen.hardware,
    software: frozen.software,
    problems: [],
    ...(found.folders && { folders }),
  };
}
