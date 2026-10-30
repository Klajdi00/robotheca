import {
  type CostLine,
  type DisplayedCost,
  displayedCost,
  type Money,
  type StatedCost,
} from "./cost";

// Costs the readers got wrong, checked by hand in the creator's own words
// (the owner's go, 2026-10-25): the live data was fixed that day (backup
// pre-costfix-20261025-1834), and these keep a later re-read from bringing
// a wrong figure back. Matched by repository, never by slug (lessons.md).

interface CostCorrection {
  repo: string;
  /** Replaces the README's figure (null: none). */
  readme?: Money | null;
  /** Replaces the stated cost (null: none). */
  stated?: StatedCost | null;
  /** Shown under the cost instead of "As stated by the creator." */
  label?: string;
  why: string;
}

export const COST_CORRECTIONS: CostCorrection[] = [
  {
    repo: "https://github.com/minhazislamnafi/HACK-FLY-32",
    readme: null,
    stated: null,
    why: "“less than 1$” is the cost of reprinting the frame (README line 62), not of the drone",
  },
  {
    repo: "https://github.com/gigalgi/open-yta-hand",
    readme: null,
    stated: null,
    why: "“~$8 per finger” (README line 3): the creator gives no total",
  },
  {
    repo: "https://github.com/fanhao375/microduck-replica-cad",
    readme: null,
    stated: null,
    why: "828 yuan leaves out the 15 servos, the HAT board and the IMU board (README)",
  },
  {
    repo: "https://github.com/mangdangroboticsclub/QuadrupedRobot",
    readme: { amount: 800, currency: "USD" },
    stated: null,
    why: "“If you purchase the parts yourself one by one, it'll run you about $800” (README line 127 at db0de63); “less than $500USD” is the robot as a platform",
  },
  {
    repo: "https://github.com/jess-moss/koch-v1-1",
    label:
      "The leader arm (305€) and the follower arm (368€) added up, as the creator gives them in README.md.",
    why: "The creator states each arm's cost, not the pair's",
  },
  {
    // The owner's go, 2026-10-30.
    repo: "https://github.com/ToddZhouFeng/Woodpecker---writing-machine",
    readme: { amount: 95.8, currency: "CNY" },
    stated: null,
    label:
      "The parts (¥25.80) and the controller (about ¥70) added up, as the creator gives them in README.md.",
    why: "“总共：￥25.8” counts the parts without the controller, which “大概要花费 ￥70” (README lines 50 and 52 at 982346d)",
  },
];

function correctionOf(repo: string | null | undefined) {
  if (!repo) return undefined;
  const key = repo.toLowerCase();
  return COST_CORRECTIONS.find((c) => c.repo.toLowerCase() === key);
}

/** The cost a robot's pages show, with the corrections above. */
export function robotCost(
  robot: {
    sourceRepo?: string | null;
    estimatedCost: number | null;
    estimatedCostCurrency: string | null;
    statedCost: unknown;
  },
  lines: CostLine[],
): DisplayedCost | null {
  const fix = correctionOf(robot.sourceRepo);
  const readme =
    fix && fix.readme !== undefined
      ? fix.readme
      : robot.estimatedCost !== null && robot.estimatedCostCurrency
        ? { amount: robot.estimatedCost, currency: robot.estimatedCostCurrency }
        : null;
  const stated =
    fix && fix.stated !== undefined
      ? fix.stated
      : ((robot.statedCost as StatedCost | null) ?? null);
  const cost = displayedCost(readme, lines, stated);
  return cost && fix?.label ? { ...cost, label: fix.label } : cost;
}
