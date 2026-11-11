import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  hardwareIn,
  keptToRead,
  licenceOf,
  notABuild,
} from "@/lib/scout/hardware";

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
  description: string | null;
  /** GitHub's spdx_id, "NOASSERTION" included; null: no licence file. */
  license: string | null;
  licenseFile: string | null;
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

/** As the GitHub reader gives it: NOASSERTION is no reading. */
const spdx = (r: TrialRepo) =>
  r.license && r.license !== "NOASSERTION" ? r.license : null;

function verdict(r: TrialRepo): Verdict {
  const hardware = hardwareIn(r.paths);
  const name = r.repo.split("/")[1];
  const notBuild = notABuild({ name, description: r.description, hardware });
  if (notBuild && !keptToRead(notBuild, hardware.kinds)) return "dropped";
  if (hardware.kinds.length === 0) return "dropped";
  return licenceOf(spdx(r), hardware.licenceFiles).group;
}

const verdicts = new Map(trial.repos.map((r) => [r.repo, verdict(r)]));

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

  it("drops the 17 that are not builds: simulators, models, collections, code", () => {
    const others = trial.repos.slice(3);
    expect(others).toHaveLength(17);
    for (const r of others)
      expect([r.repo, verdicts.get(r.repo)]).toEqual([r.repo, "dropped"]);
  });

  it("drops aviz by its description: a visualisation library, not a robot", () => {
    const aviz = trial.repos.find((r) => r.repo === "MirkoFerrati/aviz")!;
    expect(aviz.description).toBe(
      "Agnostic visualization library based on Rviz",
    );
    expect(
      notABuild({
        name: "aviz",
        description: aviz.description,
        hardware: hardwareIn(aviz.paths),
      }),
    ).toBe("software");
  });

  it("gives the owner's count: 17 dropped, 1 possibly buildable, 2 to ask the creator", () => {
    const count = (v: Verdict) =>
      [...verdicts.values()].filter((x) => x === v).length;
    expect([
      count("dropped"),
      count("buildable"),
      count("ask_creator"),
    ]).toEqual([17, 1, 2]);
  });

  it("shows GitHub's licence reading beside Marcos, and none for the two to ask", () => {
    const of = (repo: string) => {
      const r = trial.repos.find((x) => x.repo === repo)!;
      return licenceOf(spdx(r), hardwareIn(r.paths).licenceFiles);
    };
    expect(of("OperationSmallKat/Marcos")).toEqual({
      group: "buildable",
      licence: "GPL-3.0",
    });
    for (const repo of ["wzli/SlabRobot", "kevinmcaleer/modulino_smars"])
      expect(of(repo).group).toBe("ask_creator");
    // The file's licenseFile agrees with the paths, for all 20.
    for (const r of trial.repos)
      expect([r.repo, hardwareIn(r.paths).licenceFiles[0] ?? null]).toEqual([
        r.repo,
        r.licenseFile,
      ]);
  });
});
