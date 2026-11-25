import { describe, expect, it } from "vitest";
import { commercialUseWords } from "@/components/robots/license-notes";
import { BOM_FILES, bomFileFor, notBomFilesFor } from "@/lib/import/bom-files";
import { folderRefused } from "@/lib/import/publish";
import { basedOnFor } from "@/lib/robots/based-on";
import { bomSource } from "@/lib/robots/bom-sources";
import { costSetByHand, robotCost } from "@/lib/robots/cost-corrections";
import { listKey } from "@/lib/robots/folder";
import { licenceNote } from "@/lib/robots/licence-notes";
import { makerKit } from "@/lib/robots/maker-kits";
import {
  PARTS_ON_REQUEST,
  partsOnRequest,
} from "@/lib/robots/parts-on-request";
import { checkedBuildPhoto, isRender } from "@/lib/robots/photos";
import { robothecaRender } from "@/lib/robots/robotheca-renders";
import { movedSlug, SLUG_MOVES } from "@/lib/robots/slug-moves";
import { softwareElsewhere } from "@/lib/robots/software-elsewhere";
import { THINGIVERSE_DESIGNS } from "@/lib/robots/thingiverse";
import { correctedTreeFacts } from "@/lib/score/tree-corrections";

// Several robots in one repository (track A, 1.1, step 3): the lists kept
// by hand name robots by repository. A robot in a folder is matched with
// its repository and its folder (listKey), so it never takes an entry
// written for the repository, or for a neighbour. Each list is tried with
// one of its real entries.

const FOLDER = "hardware/arm_b/";
/** The robot that is the whole repository, and one in a folder of it. */
const both = (sourceRepo: string) => ({
  whole: listKey({ sourceRepo }),
  inFolder: listKey({ sourceRepo, folder: FOLDER }),
});

describe("the key a hand-kept list is matched with", () => {
  it("is the repository for a robot that is the whole repository", () => {
    expect(listKey({ sourceRepo: "https://github.com/a/b" })).toBe(
      "https://github.com/a/b",
    );
    expect(
      listKey({ sourceRepo: "https://github.com/a/b", folder: null }),
    ).toBe("https://github.com/a/b");
  });

  it("is the repository, # and the folder with no end slash for a robot in a folder", () => {
    expect(
      listKey({ sourceRepo: "https://github.com/a/b", folder: FOLDER }),
    ).toBe("https://github.com/a/b#hardware/arm_b");
    expect(
      listKey({ sourceRepo: "https://github.com/a/b/", folder: "arm_b/" }),
    ).toBe("https://github.com/a/b#arm_b");
  });
});

describe("a robot in a folder never takes its repository's entry", () => {
  it("parts on request, the parts list's source and the maker's kit (Asimov 1)", () => {
    const { whole, inFolder } = both(
      "https://github.com/menloresearch/asimov-1",
    );
    expect(partsOnRequest(whole)).not.toBeNull();
    expect(partsOnRequest(inFolder)).toBeNull();
    expect(bomSource(whole)).not.toBeNull();
    expect(bomSource(inFolder)).toBeNull();
    expect(makerKit(whole, "YES")).not.toBeNull();
    expect(makerKit(inFolder, "YES")).toBeNull();
  });

  it("Robotheca's render and the software kept elsewhere (YUBI)", () => {
    const { whole, inFolder } = both("https://github.com/Toyota/yubi-hw");
    expect(robothecaRender(whole)).not.toBeNull();
    expect(robothecaRender(inFolder)).toBeNull();
    expect(softwareElsewhere(whole)).not.toBeNull();
    expect(softwareElsewhere(inFolder)).toBeNull();
  });

  it("based on, the corrected file counts and the moved address (MABEL)", () => {
    const { whole, inFolder } = both(
      "https://github.com/robotmabel/open_mabel",
    );
    expect(basedOnFor(whole)).toBeDefined();
    expect(basedOnFor(inFolder)).toBeUndefined();
    const counted = { printableParts: 312, cadFiles: 5 };
    expect(correctedTreeFacts(whole, counted).printableParts).toBe(0);
    expect(correctedTreeFacts(inFolder, counted)).toEqual(counted);
    // The moved address stays MABEL's: a folder's robot gets another.
    expect(movedSlug("mabel-2", whole)).toBe("open-mabel");
    expect(movedSlug("mabel-2", inFolder)).toBe("taken");
  });

  it("the licence note (Aero Hand) and a creator's own words (Otto)", () => {
    const aero = both("https://github.com/Chestnut-Robotics/aero-hand-open");
    expect(licenceNote(aero.whole)).not.toBeNull();
    expect(licenceNote(aero.inFolder)).toBeNull();
    const otto = {
      sourceRepo: "https://github.com/txp666/ottodiy-docs",
      commercialUse: "NO" as const,
    };
    expect(commercialUseWords(otto)).toBe(
      "Requires separate permission from the author",
    );
    expect(commercialUseWords({ ...otto, folder: FOLDER })).toBe("Not allowed");
  });

  it("the cost set by hand (HACK-FLY-32)", () => {
    const sourceRepo = "https://github.com/minhazislamnafi/HACK-FLY-32";
    const { whole, inFolder } = both(sourceRepo);
    expect(costSetByHand(whole)).toBe(true);
    expect(costSetByHand(inFolder)).toBe(false);
    const robot = {
      sourceRepo,
      estimatedCost: null,
      estimatedCostCurrency: null,
      statedCost: null,
    };
    expect(robotCost(robot, [])?.amount).toBe(105);
    expect(robotCost({ ...robot, folder: FOLDER }, [])).toBeNull();
  });

  it("the photos checked by eye and the pictures known as renders", () => {
    const arduino = {
      sourceRepo: "https://github.com/AntoBrandi/Arduino-Bot",
      sourceRef: "0".repeat(40),
    };
    expect(checkedBuildPhoto(arduino)).not.toBeNull();
    expect(checkedBuildPhoto({ ...arduino, folder: FOLDER })).toBeNull();
    const k2 = both("https://github.com/kapalikkhanal/K2");
    expect(isRender(k2.whole, "images/k2_robot.png")).toBe(true);
    expect(isRender(k2.inFolder, "images/k2_robot.png")).toBe(false);
  });

  it("the parts list named by hand, and the files that are never one", () => {
    expect(bomFileFor("robotmabel", "open_mabel")).toBeDefined();
    expect(bomFileFor("robotmabel", "open_mabel", FOLDER)).toBeUndefined();
    expect(notBomFilesFor("menloresearch", "asimov-1").size).toBe(1);
    expect(notBomFilesFor("menloresearch", "asimov-1", FOLDER).size).toBe(0);
  });
});

describe("an entry written for a robot in a folder", () => {
  const repo = "https://github.com/folder-org/two-arms";

  it("is taken by that robot only (a list that compares as written)", () => {
    BOM_FILES.push({
      repo: `${repo}#hardware/arm_b`,
      path: "hardware/arm_b/parts.csv",
      why: "a test entry",
    });
    try {
      expect(bomFileFor("folder-org", "two-arms", FOLDER)).toBe(
        "hardware/arm_b/parts.csv",
      );
      expect(bomFileFor("Folder-Org", "Two-Arms", "hardware/arm_b/")).toBe(
        "hardware/arm_b/parts.csv",
      );
      expect(bomFileFor("folder-org", "two-arms")).toBeUndefined();
      expect(
        bomFileFor("folder-org", "two-arms", "hardware/arm_a/"),
      ).toBeUndefined();
    } finally {
      BOM_FILES.pop();
    }
  });

  it("is taken by that robot only (a list that drops an end slash)", () => {
    PARTS_ON_REQUEST.push({
      repo: `${repo}#hardware/arm_b`,
      text: "a test entry",
      url: "https://example.test/parts",
    });
    try {
      const key = (folder: string | null) =>
        listKey({ sourceRepo: repo, folder });
      expect(partsOnRequest(key(FOLDER))?.text).toBe("a test entry");
      expect(partsOnRequest(key(null))).toBeNull();
      expect(partsOnRequest(key("hardware/arm_a/"))).toBeNull();
    } finally {
      PARTS_ON_REQUEST.pop();
    }
  });

  it("keeps a moved address for that robot", () => {
    const moves = [
      {
        from: "two-arms",
        to: "folder-arm-b",
        repo: `${repo}#hardware/arm_b`,
        why: "a test entry",
      },
    ];
    const key = (folder: string | null) =>
      listKey({ sourceRepo: repo, folder });
    expect(movedSlug("two-arms", key(FOLDER), moves)).toBe("folder-arm-b");
    expect(movedSlug("two-arms", key(null), moves)).toBe("taken");
    expect(movedSlug("two-arms", key("hardware/arm_a/"), moves)).toBe("taken");
    // The real list is untouched by this test.
    expect(SLUG_MOVES.some((m) => m.from === "two-arms")).toBe(false);
  });
});

describe("a list still matched by the repository alone", () => {
  it("refuses a robot in a folder of a Thingiverse pilot's repository", () => {
    const pilot = THINGIVERSE_DESIGNS[0].repo;
    expect(folderRefused(pilot, FOLDER)).toMatch(/Thingiverse/);
    expect(folderRefused(pilot.toUpperCase(), FOLDER)).toMatch(/Thingiverse/);
    // The whole repository, and any other repository: as before.
    expect(folderRefused(pilot, null)).toBeNull();
    expect(folderRefused("https://github.com/a/b", FOLDER)).toBeNull();
  });
});
