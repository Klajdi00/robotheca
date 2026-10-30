import {
  type CostLine,
  type DisplayedCost,
  displayedCost,
  lotsCount,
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
  /**
   * What the figure leaves out, shown right after it (DisplayedCost
   * leavesOut): never the home page's "From …" (the owner, 2026-10-30).
   */
  leavesOut?: string;
  /** Where a figure from outside the repository was read, linked after the label. */
  sourceLink?: { text: string; url: string };
  why: string;
}

export const COST_CORRECTIONS: CostCorrection[] = [
  {
    // Item 17, decision 4 (the owner's yes, 2026-10-30): the creator's own
    // total, with what it leaves out; until then no cost (2026-10-25).
    repo: "https://github.com/minhazislamnafi/HACK-FLY-32",
    readme: { amount: 105, currency: "USD" },
    stated: null,
    label:
      "About this, as the creator totals the parts list in docs/Bill of material/BOM.md.",
    leavesOut:
      "without the battery, the FPV camera and the radio you fly it with",
    why: "“less than 1$” is the cost of reprinting the frame (README line 62), not of the drone; the parts list ends “Esteemed Cost Around(~105$)” (BOM.md line 49 at 3923878) but prices no battery (the README suggests a 3S LiPo), no FPV camera (the frame has a camera mount) and no radio",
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
  // The next ten cheapest robots, checked the same day: the creator's
  // figure leaves out a main part and gives no price for it. The owner:
  // keep the figure with a clear note, never for "From …".
  {
    repo: "https://github.com/covao/TatamiRacer",
    leavesOut: "without the Raspberry Pi and micro SD card",
    why: "“Approximate cost (without Raspberry Pi and micro SD card) | 6,000 yen” (README.md line 48 at 9aa07f5): the Raspberry Pi is its computer",
  },
  {
    repo: "https://github.com/ob-f/OpenBot",
    leavesOut: "+ your smartphone (not included)",
    why: "“OpenBot leverages smartphones as brains … a small electric vehicle that costs about $50 and serves as a robot body” (README.md line 27 at 216ecb0): the phone is not priced",
  },
  {
    repo: "https://github.com/paulemccabe1/DirtCheapRobot",
    leavesOut: "without the gamepad you drive it with",
    why: "README.md line 13 lists a “WIreless Game Controller that supports Bluetooth”; the parts list (DirtCheapRobot_BOM.csv at 4c59dcb) prices everything else",
  },
  {
    // Decision 6's dry run (2026-10-30): the creator's own total, written in
    // the parts table's last row, which the reader does not take; the lines
    // add up to $177.
    repo: "https://github.com/nikivanov/watney",
    readme: { amount: 170, currency: "USD" },
    stated: null,
    label: "About this, as the creator totals the parts list in BOM.md.",
    why: "“**Total**: ~$170” (BOM.md line 28 at 95ab8e0)",
  },
  // Costs the creators state outside the repository (item 17, decision 3:
  // the owner's yes, 2026-10-30, "with a link to the blog post and the
  // paper as the source"). Both sentences read again that day.
  {
    repo: "https://github.com/pollen-robotics/AmazingHand",
    readme: null,
    stated: { min: 0, max: 200, currency: "EUR", path: "", under: true },
    label:
      "As stated by Pollen Robotics, its creator, for one hand in off-the-shelf parts:",
    sourceLink: {
      text: "their blog post",
      url: "https://huggingface.co/blog/pollen-robotics/amazing-hand",
    },
    why: "“costs less than €200 in off-the-shelf parts” (Pollen Robotics' blog on Hugging Face); the repository states no cost",
  },
  {
    repo: "https://github.com/SYSU-RoboticsLab/RAPID-Hand",
    readme: { amount: 3500, currency: "USD" },
    stated: null,
    label:
      "As stated by its creators: the hand's motors, sensors, printed parts and electronics, approximately:",
    sourceLink: {
      text: "their paper",
      url: "https://arxiv.org/abs/2506.07490",
    },
    why: "“total approximately $3,500” for the primary components, and Table 2's “Cost (USD) 3,500” (the creators' paper, appendix A.1.2); the repository states no cost",
  },
];

function correctionOf(repo: string | null | undefined) {
  if (!repo) return undefined;
  const key = repo.toLowerCase();
  return COST_CORRECTIONS.find((c) => c.repo.toLowerCase() === key);
}

/** The cost a robot's pages show, with the corrections above. */
type CostRobot = {
  sourceRepo?: string | null;
  estimatedCost: number | null;
  estimatedCostCurrency: string | null;
  statedCost: unknown;
};

/** The creator's figures, with the corrections above. */
function creatorInputs(robot: CostRobot) {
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
  return { fix, readme, stated };
}

/** Whether the score counts prices without a count as lots (cost.ts lotsCount). */
export function robotLotsCount(robot: CostRobot, lines: CostLine[]): boolean {
  const { readme, stated } = creatorInputs(robot);
  return lotsCount(readme, lines, stated);
}

export function robotCost(
  robot: CostRobot,
  lines: CostLine[],
): DisplayedCost | null {
  const { fix, readme, stated } = creatorInputs(robot);
  const cost = displayedCost(readme, lines, stated);
  return cost && fix
    ? {
        ...cost,
        ...(fix.label && { label: fix.label }),
        ...(fix.leavesOut && { leavesOut: fix.leavesOut }),
        ...(fix.sourceLink && { sourceLink: fix.sourceLink }),
      }
    : cost;
}
