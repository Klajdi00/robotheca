import {
  type CostLine,
  type DisplayedCost,
  displayedCost,
  lotsCount,
  type Money,
  type StatedCost,
} from "./cost";
import { listKey } from "./folder";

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
  /**
   * Why the parts list adds up to another figure, checked by hand in the
   * creator's files: added to "The parts list adds up to …" (2026-11-04).
   */
  gap?: string;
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
    label: "As the creator states it in README.md.",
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
  // Batch 11 (the owner's yes, 2026-10-30: "entered by hand with their
  // source and in their own wording"); every sentence read again that day.
  {
    repo: "https://github.com/dfki-ric-underactuated-lab/acromonk",
    readme: null,
    stated: {
      min: 950,
      max: 1000,
      currency: "EUR",
      path: "hardware/bills-of-materials.md",
    },
    leavesOut: "without shipping and 3D printing",
    why: "“|Total estimated cost|950-1000|” under the header “Price in Germany (Euro)”, and “The shipping and 3D printing expenses are excluded from the total cost.” (hardware/bills-of-materials.md lines 22 and 27 at ea0b53d)",
  },
  {
    repo: "https://github.com/track-tech/Venus-1__Four-link-wheel-legged-robot",
    readme: { amount: 2877, currency: "CNY" },
    stated: null,
    label:
      "The total in the creator's README table: ¥2,877, or ¥2,576 without the remote control.",
    why: "“合计 | 2877（除去遥控为2576）” (README.md line 132 at d64bdc0)",
  },
  {
    repo: "https://github.com/norma-core/norma-core",
    readme: { amount: 220, currency: "USD" },
    stated: null,
    label:
      "About $220 per arm, as the creator writes in hardware/elrobot/README.md.",
    why: "“| **Estimated cost** | ~$220 per arm |” (hardware/elrobot/README.md line 40 at 0d17bb3)",
  },
  {
    repo: "https://github.com/pol-valero/openrover-robotic-platform",
    readme: { amount: 900, currency: "EUR" },
    stated: null,
    label:
      "Around 900€ for the rover, as the creator estimates in hardware_components/README.md.",
    leavesOut: "without the remote control",
    why: "“For the rover, around 900€” and “For the first remote control option (custom RC PCB), around 120€” (hardware_components/README.md lines 86-90 at d06a0a3)",
  },
  {
    repo: "https://github.com/GuybrushTreep/PlayBot",
    readme: null,
    stated: { min: 100, max: 120, currency: "USD", path: "hardware/README.md" },
    label:
      "Around $100–120 per bot, without shipping, as the creator writes in hardware/README.md.",
    why: "“**Price range**: Around 100/120 $ (without shipping) **per bot**.” (hardware/README.md line 65 at 376147d)",
  },
  {
    repo: "https://github.com/hijimasa/reasonable-outdoor-mobile-robot",
    readme: { amount: 200000, currency: "JPY" },
    stated: null,
    label: "About ¥200,000 in materials, as the creator writes in README.md.",
    why: "“材料費は20万円程度となってしまった” (README.md line 8 at c09d5a7); its parts sheet BoM.ods totals ¥207,130",
  },
  {
    repo: "https://github.com/hshi74/toddlerbot",
    readme: null,
    stated: { min: 0, max: 6000, currency: "USD", path: "", under: true },
    label: "As stated by its creators, for the whole robot:",
    sourceLink: {
      text: "their paper",
      url: "https://arxiv.org/abs/2502.00893",
    },
    why: "“keeping the total cost under 6,000 USD” (the creators' paper, arXiv 2502.00893, abstract)",
  },
  // Batch 11's dry run: parts tables read for the first time that leave out
  // a main part (the owner's rule of 2026-10-30: a clear note, never "From …").
  {
    repo: "https://github.com/A-N-M-Noor/LazyGo_WRO2025",
    leavesOut: "without the 3S LiPo battery and the custom circuit board",
    why: "The README's parts table prices 12 parts but gives the “Custom Secondary PCB” as “N/A” (README.md lines 235-236 at 643f82a) and lists no battery, which “1. Power Source: 3-Cell Lithium Polymer Battery” describes (line 363)",
  },
  {
    repo: "https://github.com/timqian/bambot",
    label: "As the creator states it in README.md, under its first picture.",
    leavesOut:
      "without the power bank, and the computer and camera it runs with",
    why: "“Other tools needed: 20000mAH Power bank … (MacBook + iPhone) or (PC + camera module)” (hardware/README.md lines 47-50 at eba23eb); the parts table prices the rest",
  },
  // Batch 10's cards (the owner's yes, 2026-10-30).
  {
    repo: "https://github.com/Versatilerobot/CALOU_self_balancing_robot",
    readme: { amount: 98.54, currency: "EUR" },
    stated: null,
    label:
      "The total of the creator's parts list (BOM CALOU-GYROSKATE.pdf), battery included.",
    leavesOut: "+ your smartphone (not included)",
    why: "“Total 98,54” (BOM CALOU-GYROSKATE.pdf, page 1, with the 500 mAh LiPo); it is driven from a phone over Bluetooth",
  },
  {
    repo: "https://github.com/WilliTourt/ArmSync",
    readme: { amount: 1500, currency: "CNY" },
    stated: null,
    label:
      "About this, as the creator estimates in Hardware/Parts BOM.md (the table's 1,240.5 RMB leaves out screws, extrusion, printing, PCBs and shipping).",
    why: "“The actual estimated cost is RMB 1,500.” (Hardware/Parts BOM.md line 179)",
  },
  {
    repo: "https://github.com/golaced/OmniBotSeries-Tinker",
    readme: null,
    stated: {
      min: 0,
      max: 15000,
      currency: "CNY",
      path: "README.md",
      under: true,
    },
    label:
      "As the creator writes in README.md; the repository with its parts list and guide says “under 20,000 RMB”:",
    sourceLink: {
      text: "Yuexuan9/Tinker",
      url: "https://github.com/Yuexuan9/Tinker",
    },
    why: "“The cost of the whole machine is less than 15,000 RMB!” (README.md line 12) and “The total BOM cost is under 20,000 RMB” (Yuexuan9/Tinker README.md line 20); the owner: show both",
  },
  {
    repo: "https://github.com/esa-prl/ExoMy",
    readme: null,
    stated: { min: 250, max: 500, currency: "EUR", path: "" },
    label: "As stated on its creators' website:",
    sourceLink: {
      text: "ExoMy's website",
      url: "https://esa-prl.github.io/ExoMy/",
    },
    why: "“Price 250-500€” under Specifications on ESA's ExoMy website (index.html line 157 on the gh-pages branch)",
  },
  {
    repo: "https://github.com/uastw-embsys/comet",
    readme: null,
    stated: {
      min: 0,
      max: 600,
      currency: "USD",
      path: "README.md",
      under: true,
    },
    why: "“Build it for less than $600 in total” (README.md line 18)",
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
  // The creator's own total first (the owner, 2026-11-04): where each
  // figure the parts list differs from is written, read at the pinned
  // commit.
  {
    repo: "https://github.com/SIGRobotics-UIUC/LeKiwi",
    label: "As the creator totals it in BOM.md, for the 12V version.",
    gap: "in BOM.md, the 12V base electronics' lines add up to €112.09 against its subtotal of €118.80, and the subtotals add up to €544.36",
    why: "BOM.md line 7 at efa608d: “**12V** | **$482** | **€545.8**”; the 12V electronics table's lines (45.79 + 7.18 + 8.99 + 9.99 + 3 × 13.38) make €112.09, its Total row says €118.8; the five subtotals (97, 91, 38, 118.8, 199.56) make €544.36",
  },
  {
    repo: "https://github.com/LuckyYoon/autonomous-self-balancing-vehicle",
    gap: "the file's Total line says $862.47 for the same 18 lines",
    why: "docs/bill_of_materials_base.md at 341ddfd: the 18 Total Cost cells add up to $872.47; “**Total:** $862.47”",
  },
  {
    repo: "https://github.com/nasa-jpl/open-source-rover",
    label: "About this, as the creator states it in README.md.",
    why: "“total cost | [~$1600](parts_list/README.md)” (README.md line 33 at 0bea824)",
  },
  {
    repo: "https://github.com/nomorewzx/PingTi-Arm",
    label:
      "About this, as the creator states it in README.md, for a single arm.",
    why: "“A single PingTi arm costs ~ USD 261” (README.md line 17 at 9108729); the parts list prices it in euros",
  },
  {
    // robot.yaml kept only the range's high end; the parts list's $567.35
    // falls within the creator's range, so it is the cost shown.
    repo: "https://github.com/Rhoban/microban",
    readme: null,
    stated: { min: 550, max: 600, currency: "USD", path: "README.md" },
    why: "“the total cost of the robot is kept relatively low ($550-$600)” (README.md line 15 at d0a128d)",
  },
  {
    // The owner's request of 2026-11-04 (OWNER_QUEUE 22.27): the creator's
    // own total first. The README states none; the creator's BOM does.
    repo: "https://github.com/robotmabel/open_mabel",
    readme: { amount: 8056.03, currency: "USD" },
    stated: null,
    label:
      "The Essential build, as the creator totals it in hardware/bom/generated/bom_summary.json (prices of 31 July 2026); the Recommended build is $9,283.03, the Maximum $14,721.06.",
    leavesOut:
      "without what the creator lists as not costed yet: the hands' frames and tendons, two Teensy 4.1 boards, the custom PCBs",
    gap: "The parts list (hardware/bom/data/core.csv) is the fixed core every build shares; the computer, cameras and LiDAR come on top, by build",
    why: "bom_summary.json at 448a2af: builds[0] “Essential” total 8056.03 (core_usd 7650.05 + choices_usd 405.98), price_date “31 July 2026”; hardware/bom/README.md: “read data/open_items.csv before quoting a total”, which lists the ORCA hand structural kit, two Teensy 4.1 and the custom distribution PCBs as gaps",
  },
  {
    // The owner, 2026-11-11: the creator priced every part after
    // Robotheca's issue #21; the re-read at 8ad9c03 goes through. The
    // prices are written as estimates ("~891.22"), which the parts-list
    // reader does not read, so the creator's own total is entered here.
    repo: "https://github.com/SasaKuruppuarachchi/agipix",
    readme: null,
    stated: { min: 4430, max: 4430, currency: "EUR", path: "bom/BOM.md" },
    label:
      "About this, as the creator totals it in bom/BOM.md, battery included (prices checked on 7 November 2026).",
    leavesOut:
      "without the carbon-fibre cutting service, tools, chargers, spares and shipping",
    why: "bom/BOM.md line 3 at 8ad9c03: “Estimated parts cost: ~€4,430 (prices checked 2026-11-07), including the battery […] These totals leave out the carbon-fibre cutting service, tools, chargers, spares and shipping”",
  },
];

function correctionOf(repo: string | null | undefined) {
  if (!repo) return undefined;
  const key = repo.toLowerCase();
  return COST_CORRECTIONS.find((c) => c.repo.toLowerCase() === key);
}

/**
 * Whether a hand correction above sets the robot's figure: an accepted
 * "Suggest a correction" (track A, B12) then cannot change it in one click.
 */
export function costSetByHand(repo: string | null | undefined): boolean {
  const fix = correctionOf(repo);
  return !!fix && (fix.readme !== undefined || fix.stated !== undefined);
}

/** The cost a robot's pages show, with the corrections above. */
type CostRobot = {
  sourceRepo?: string | null;
  /** Its folder, when its repository holds several robots (listKey). */
  folder?: string | null;
  estimatedCost: number | null;
  estimatedCostCurrency: string | null;
  statedCost: unknown;
};

/** The creator's figures, with the corrections above. */
function creatorInputs(robot: CostRobot) {
  const fix = correctionOf(
    robot.sourceRepo
      ? listKey({ sourceRepo: robot.sourceRepo, folder: robot.folder })
      : null,
  );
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
        ...(fix.gap &&
          cost.note?.startsWith("The parts list adds up to") && {
            note: `${cost.note}: ${fix.gap}`,
          }),
      }
    : cost;
}
