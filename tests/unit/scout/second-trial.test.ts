import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { hardwareIn, licenceOf, notABuild } from "@/lib/scout/hardware";

// The tighter rule on the second trial's 20 real finds (the owner's brief
// of 2026-11-10, step 4): the file lists the lead read through GitHub's
// API on 2026-11-11 (tests/fixtures/scout/second-trial-2026-11-09.json:
// paths only; no description and no licence reading in it, so the rule
// runs here on names and files alone, and the licence group comes from
// whether a licence file is there). The owner's expectation of 2026-11-11:
// 17 dropped, 1 possibly buildable (Marcos), 2 in "ask the creator"
// (SlabRobot, modulino_smars).

interface TrialRepo {
  repo: string;
  paths: string[];
}
const trial = JSON.parse(
  readFileSync(
    path.join(
      process.cwd(),
      "tests/fixtures/scout/second-trial-2026-11-09.json",
    ),
    "utf8",
  ),
) as { repos: TrialRepo[] };

type Verdict = "buildable" | "ask_creator" | "dropped";

function verdict(r: TrialRepo): Verdict {
  const hardware = hardwareIn(r.paths);
  const name = r.repo.split("/")[1];
  if (notABuild({ name, description: null, hardware })) return "dropped";
  if (hardware.kinds.length === 0) return "dropped";
  // GitHub's reading is not in the file: a licence file there or not.
  return licenceOf(null, hardware.licenceFiles).group;
}

const verdicts = new Map(trial.repos.map((r) => [r.repo, verdict(r)]));

/** The find the rule does not yet judge as the owner expects. */
const OPEN = ["MirkoFerrati/aviz"];

describe("the second trial's 20 finds", () => {
  it("holds all 20 file lists", () => {
    expect(trial.repos).toHaveLength(20);
    for (const r of trial.repos) expect(r.paths.length).toBeGreaterThan(0);
  });

  it("keeps Marcos as possibly buildable: a parts list and print files, a licence file", () => {
    expect(verdicts.get("OperationSmallKat/Marcos")).toBe("buildable");
    const marcos = hardwareIn(
      trial.repos.find((r) => r.repo === "OperationSmallKat/Marcos")!.paths,
    );
    expect(marcos.kinds).toEqual(["parts", "print"]);
    expect(marcos.licenceFiles).toEqual(["LICENSE"]);
  });

  it("puts SlabRobot under 'ask the creator': a parts list, no licence file", () => {
    expect(verdicts.get("wzli/SlabRobot")).toBe("ask_creator");
  });

  it("drops the 16 simulators, models, collections and code it can tell from names and files", () => {
    const dropped = trial.repos
      .slice(3)
      .map((r) => r.repo)
      .filter((repo) => !OPEN.includes(repo));
    expect(dropped).toHaveLength(16);
    for (const repo of dropped)
      expect([repo, verdicts.get(repo)]).toEqual([repo, "dropped"]);
  });

  // Open, for the owner and the lead (docs/tracks/b-sim-scout.md,
  // 2026-11-11). Each `fails` turns red the day the rule judges it as
  // expected, so it cannot be forgotten.
  it("puts modulino_smars under 'ask the creator': its print files are in meshes/ and it has no separate model folder (the owner, 2026-11-11)", () => {
    expect(verdicts.get("kevinmcaleer/modulino_smars")).toBe("ask_creator");
    const smars = hardwareIn(
      trial.repos.find((r) => r.repo === "kevinmcaleer/modulino_smars")!.paths,
    );
    expect(smars.kinds).toEqual(["print"]);
    expect(smars.licenceFiles).toEqual([]);
  });

  it.fails(
    "aviz drops (a visualisation program: nothing in its name or files says so; its description may)",
    () => {
      expect(verdicts.get("MirkoFerrati/aviz")).toBe("dropped");
    },
  );
});
