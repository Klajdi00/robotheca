import { describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { analyseRepo } from "@/lib/import/analyse";
import { checkRobothecaYaml } from "@/lib/robot-yaml";
import { nameFromRepo, proposeRobothecaYaml } from "@/lib/robot-yaml/propose";

// The generator (track A, item 3): a robotheca.yaml proposed from the
// import's analysis, here of the fixture repositories (tests/fixtures/github),
// read exactly as the import reads GitHub. Nothing is guessed.

async function propose(owner: string, repo: string) {
  const { analysis } = await analyseRepo(fixtureReader(), {
    owner,
    repo,
    ref: null,
  });
  return {
    analysis,
    proposal: proposeRobothecaYaml(
      analysis,
      `https://github.com/${owner}/${repo}`,
    ),
  };
}

describe("a repository without robotheca.yaml", () => {
  it("gets a 1.0 file with what its files say, and the rest left to fill", async () => {
    const { proposal } = await propose("alice", "arm-readme");
    expect(proposal.from).toBe("files");
    const text = proposal.text;
    expect(text).toMatch(/^# Proposed by Robotheca/);
    expect(text).toContain('format_version: "1.0"');
    expect(text).toContain("name: Arm readme");
    // GitHub's description fits: it is the summary.
    expect(text).toContain(
      'summary: "Fixture: an arm described only in its README"',
    );
    // The licence comes from the LICENSE file (Apache-2.0).
    expect(text).toContain("hardware: Apache-2.0");
    expect(text).toContain("software: Apache-2.0");
    expect(text).toContain("repository: https://github.com/alice/arm-readme");
    expect(text).toContain("parts_3d: stl/");
    // The type and the level are never guessed.
    expect(text).toMatch(/^category: # choose one: arm, rover, /m);
    expect(text).toMatch(/^difficulty: # choose one: beginner, /m);
    expect(proposal.toFill).toEqual(["category", "difficulty"]);
  });

  it("lists the fields in the schema's order", async () => {
    const { proposal } = await propose("alice", "arm-readme");
    const keys = [...proposal.text.matchAll(/^([a-z_]+):/gm)].map((m) => m[1]);
    expect(keys).toEqual([
      "format_version",
      "name",
      "summary",
      "category",
      "difficulty",
      "license",
      "source",
      "files",
    ]);
  });

  it("is refused by the checker only for the fields left to fill", async () => {
    const { proposal } = await propose("alice", "arm-readme");
    const check = checkRobothecaYaml(proposal.text, "robotheca.yaml");
    expect(check.result.ok).toBe(false);
    if (check.result.ok) return;
    expect(check.result.errors.map((e) => e.path)).toEqual([
      "category",
      "difficulty",
    ]);
    // Once filled in, it is valid.
    const filled = proposal.text
      .replace(/^category:.*$/m, "category: arm")
      .replace(/^difficulty:.*$/m, "difficulty: beginner");
    expect(checkRobothecaYaml(filled).result.ok).toBe(true);
  });

  it("works on every fixture robot", async () => {
    for (const [owner, repo] of [
      ["robot-org", "rover"],
      ["robot-org", "urdf-package"],
      ["robot-org", "zh-dog"],
    ]) {
      const { proposal } = await propose(owner, repo);
      const check = checkRobothecaYaml(proposal.text);
      const wrong = check.result.ok
        ? []
        : check.result.errors.map((e) => e.path);
      // Only the fields Robotheca left empty are refused.
      expect(wrong.sort(), repo).toEqual([...proposal.toFill].sort());
    }
  });
});

describe("a repository with its own valid file", () => {
  it("gets its own file back", async () => {
    const { analysis, proposal } = await propose("alice", "arm-with-yaml");
    expect(analysis.robotYaml?.ok).toBe(true);
    expect(proposal.from).toBe("creator");
    expect(proposal.toFill).toEqual([]);
    expect(checkRobothecaYaml(proposal.text).result.ok).toBe(true);
    expect(proposal.text).toContain("name: Fixture Arm");
  });
});

describe("what is never guessed", () => {
  const base = async () => (await propose("alice", "arm-readme")).analysis;

  it("a summary when GitHub has no description", async () => {
    const analysis = await base();
    const proposal = proposeRobothecaYaml(
      { ...analysis, repo: { ...analysis.repo, description: null } },
      "https://github.com/alice/arm-readme",
    );
    expect(proposal.text).toMatch(/^summary: # one or two sentences/m);
    expect(proposal.toFill).toEqual(["summary", "category", "difficulty"]);
  });

  it("a licence without a licence file", async () => {
    const analysis = await base();
    const proposal = proposeRobothecaYaml(
      {
        ...analysis,
        licenses: { ...analysis.licenses, hardware: null, software: null },
      },
      "https://github.com/alice/arm-readme",
    );
    expect(proposal.text).toMatch(/^ {2}hardware: # no hardware licence file/m);
    expect(proposal.toFill).toEqual([
      "category",
      "difficulty",
      "license.hardware",
      "license.software",
    ]);
  });
});

describe("the name", () => {
  it.each([
    ["my_robot-arm", "My robot arm"],
    ["SO-ARM100", "SO ARM100"],
    ["hexapod.v2", "Hexapod v2"],
  ])("%s → %s", (repo, name) => {
    expect(nameFromRepo(repo)).toBe(name);
  });
});
