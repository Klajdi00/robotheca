// Robots that walk on legs, and so need their creators' own controllers to
// walk and balance (Try it's note, BUILD_PLAN 4: not said of wheeled robots,
// arms or drones).

const LEGGED = new Set(["humanoid", "quadruped", "hexapod"]);

/** True for humanoids, quadrupeds and hexapods. */
export function walksOnLegs(category: string | null | undefined): boolean {
  return category ? LEGGED.has(category) : false;
}
