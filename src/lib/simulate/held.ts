// Robots that load in MuJoCo only with adjusted physics, held back after a
// check by eye (the owner, 2026-11-04: each such robot is looked at before
// its "Try it in the browser" shows). Matched by repository, never by slug.
// The worker's check stores the reason as the robot's simulation error.

export const HELD_SIMULATIONS: Readonly<Record<string, string>> = {
  "https://github.com/open-thought/cambot":
    "It loads in MuJoCo with adjusted physics, but its parts come apart there (checked by eye, 2026-11-04).",
  "https://github.com/kapalikkhanal/K2":
    "It loads in MuJoCo with adjusted physics, but its legs come apart from its body there (checked by eye, 2026-11-04).",
};

/** Why a robot's simulation is held back, or null. */
export function heldSimulation(sourceRepo: string): string | null {
  return HELD_SIMULATIONS[sourceRepo.replace(/\/+$/, "")] ?? null;
}
