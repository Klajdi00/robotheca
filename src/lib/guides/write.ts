import type { PrismaClient } from "@/generated/prisma/client";
import type { GitHubReader } from "@/lib/github/types";
import { classifyTree } from "@/lib/import/classify";
import { folderLicenses } from "@/lib/import/folder-licenses";
import { withFrozenLicenses } from "@/lib/import/frozen-licenses";
import { assignLicenses, identifyLicenseText } from "@/lib/import/licenses";
import { costOf } from "@/lib/llm/prices";
import { batchWithinBudget, recordSpend } from "@/lib/llm/spend";
import type { LlmProvider, LlmUsage } from "@/lib/llm/types";
import { scopeTree } from "@/lib/robots/folder";
import { folderOf } from "@/lib/robots/folder-store";
import { publicRobots } from "@/lib/robots/visibility";
import { blockingCount, codeCheck, findings, realDifferences } from "./check";
import { adaptationRefused, guideLicence, isShareAlike } from "./licence";
import { CHECKER, DIFFERENCES_SCHEMA, STEPS_SCHEMA, WRITER } from "./prompts";
import { cutSection, resolveLinks, SectionError } from "./sections";
import type {
  GuideDifference,
  GuideSection,
  GuideSource,
  GuideSpec,
  GuideStep,
} from "./types";

// Writes a step-by-step guide (docs/GUIDES_PLAN.md): reads each source file
// at its pinned commit through the GitHub API, refuses a licence that does
// not allow adaptations, rewrites one original section at a time, checks
// it twice (code, then a second model pass that lists every difference),
// fixes what changes a fact or a strength in up to two rounds, and stores
// the result as a DRAFT. Nothing is shown before a person publishes it on
// /admin/guides. Repository text is untrusted data.

export class GuideError extends Error {
  constructor(
    readonly code: "robot" | "source" | "licence" | "section" | "budget",
    message: string,
  ) {
    super(message);
  }
}

export interface GuideDeps {
  reader: GitHubReader;
  llm: LlmProvider;
  /** The model's name, for the record and the price. */
  model: string;
  log?: (line: string) => void;
}

const MAX_LICENSE_FILES = 6;
const MAX_LICENSE_BYTES = 128 * 1024;
const MAX_FILE_BYTES = 1024 * 1024;
const MAX_ROUNDS = 2;
const SHA = /^[0-9a-f]{40}$/;
const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

interface ReadSource {
  info: GuideSource;
  lines: string[];
  paths: Set<string>;
  spec: GuideSpec["sources"][number];
}

/** The robot and every source, with their licences checked. */
export async function readSources(
  db: PrismaClient,
  reader: GitHubReader,
  spec: GuideSpec,
) {
  const robot = await db.robot.findFirst({
    where: publicRobots({ slug: spec.robot }),
    select: { id: true, slug: true, sourceRepo: true, sourceRef: true },
  });
  if (!robot)
    throw new GuideError("robot", `No published robot "${spec.robot}"`);
  // Its folder, when its repository holds several robots (track A, 1.1).
  const folder = await folderOf(db, robot.id);
  const sources: ReadSource[] = [];
  for (const source of spec.sources) {
    const [owner, name] = source.repo.split("/");
    if (!owner || !name)
      throw new GuideError("source", `Not owner/name: ${source.repo}`);
    if (!SHA.test(source.ref))
      throw new GuideError(
        "source",
        `${source.repo}: give a full commit SHA, not "${source.ref}"`,
      );
    const own =
      robot.sourceRepo.toLowerCase() ===
      `https://github.com/${source.repo}`.toLowerCase();
    // The robot page is pinned to a commit: its own guide is read there.
    if (own && source.ref !== robot.sourceRef)
      throw new GuideError(
        "source",
        `${source.repo}: the robot page is pinned to ${robot.sourceRef.slice(0, 7)}, not ${source.ref.slice(0, 7)}`,
      );
    const repo = await reader.repo(owner, name);
    const sha = await reader.commit(owner, name, source.ref);
    // The robot's own repository, for a robot in a folder: its folder's
    // files and licences, as the import reads them (folder-licenses.ts).
    const inFolder = own ? folder : null;
    const tree = scopeTree(await reader.tree(owner, name, sha), inFolder);
    const found = classifyTree(tree, [], undefined, inFolder ?? "");
    const files = [];
    for (const path of found.licenseFiles.slice(0, MAX_LICENSE_FILES)) {
      const text = decode(
        await reader.file(owner, name, sha, path, MAX_LICENSE_BYTES),
      );
      files.push({ path, id: identifyLicenseText(text) });
    }
    const text = decode(
      await reader.file(owner, name, sha, source.path, MAX_FILE_BYTES),
    );
    const readme = found.readme === source.path ? text : "";
    const folderRead = inFolder
      ? folderLicenses(files, inFolder, repo.licenseSpdx, readme)
      : null;
    if (folderRead?.conflict)
      throw new GuideError(
        "licence",
        `${source.repo}: the licence in ${inFolder} is not the repository's: a person decides first, no step-by-step guide`,
      );
    const licences = folderRead
      ? folderRead.licenses
      : withFrozenLicenses(
          owner,
          name,
          assignLicenses(files, repo.licenseSpdx, readme),
        );
    const expressions = [
      ...new Set([
        licences.hardware?.expression ?? "NONE",
        licences.software?.expression ?? "NONE",
      ]),
    ];
    for (const expression of expressions) {
      const refused = adaptationRefused(expression);
      if (refused)
        throw new GuideError(
          "licence",
          `${source.repo}: ${refused} (${expression}): no step-by-step guide`,
        );
    }
    const licence = expressions.join(" and ");
    sources.push({
      info: {
        repo: source.repo,
        sha,
        path: source.path,
        licence,
        shareAlike: isShareAlike(licence),
      },
      lines: text.split(/\r?\n/),
      paths: new Set(tree.keys()),
      spec: source,
    });
  }
  const { licence, shareAlike, problem } = guideLicence(
    sources.map((s) => s.info.licence),
  );
  if (problem) throw new GuideError("licence", problem);
  return { robot, sources, licence, shareAlike };
}

/** The sections of every source, in the spec's order, links resolved. */
export function sectionsOf(sources: ReadSource[]) {
  return sources.flatMap((source, index) =>
    source.spec.sections.map((s) => {
      let cut;
      try {
        cut = cutSection(source.lines, s.from, s.to, s.partsTable);
      } catch (error) {
        if (error instanceof SectionError)
          throw new GuideError(
            "section",
            `${source.info.repo}/${source.info.path}: ${error.message}`,
          );
        throw error;
      }
      const { text, unresolved } = resolveLinks(
        cut.text,
        {
          repo: source.info.repo,
          sha: source.info.sha,
          file: source.info.path,
        },
        source.paths,
      );
      return {
        source: index,
        heading: cut.heading,
        firstLine: cut.firstLine,
        lastLine: cut.lastLine,
        link: `https://github.com/${source.info.repo}/blob/${source.info.sha}/${source.info.path}#L${cut.firstLine}-L${cut.lastLine}`,
        original: text,
        partsTable: !!s.partsTable,
        unresolvedLinks: unresolved,
      };
    }),
  );
}

export interface WrittenGuide {
  id: string;
  blocking: number;
  costUsd: number;
  steps: number;
  differences: number;
}

export async function writeGuide(
  db: PrismaClient,
  deps: GuideDeps,
  spec: GuideSpec,
): Promise<WrittenGuide> {
  const { robot, sources, licence, shareAlike } = await readSources(
    db,
    deps.reader,
    spec,
  );
  const originals = sectionsOf(sources);
  if (!(await batchWithinBudget(db)))
    throw new GuideError(
      "budget",
      "The batch budget (BATCH_BUDGET_USD) is spent: ask the owner",
    );

  let costUsd = 0;
  const spend = async (
    kind: "guide.write" | "guide.check",
    usage: LlmUsage,
  ) => {
    await recordSpend(db, { scope: "batch", kind, usage, robotId: robot.id });
    const { amount, currency } = costOf(usage);
    if (currency === "USD") costUsd += amount;
  };

  const sections: GuideSection[] = [];
  for (const original of originals) {
    const write = async (extra: string) => {
      const r = await deps.llm.extract({
        system: WRITER,
        user: `${extra}<<<SECTION\n${original.original}\nSECTION>>>`,
        schema: STEPS_SCHEMA,
        schemaName: "guide_steps",
        maxOutputTokens: 6000,
      });
      await spend("guide.write", r.usage);
      return (r.json as { steps: GuideStep[] }).steps;
    };
    const check = async (steps: GuideStep[]) => {
      const r = await deps.llm.extract({
        system: CHECKER,
        user: `<<<ORIGINAL\n${original.original}\nORIGINAL>>>\n<<<STEPS\n${JSON.stringify(steps, null, 1)}\nSTEPS>>>`,
        schema: DIFFERENCES_SCHEMA,
        schemaName: "guide_differences",
        maxOutputTokens: 4000,
      });
      await spend("guide.check", r.usage);
      return realDifferences(
        (r.json as { differences: GuideDifference[] }).differences,
      );
    };
    const judge = async (steps: GuideStep[]) => {
      const code = codeCheck(original.original, steps);
      const differences = await check(steps);
      return {
        steps,
        code,
        differences,
        blocking: blockingCount(code, differences),
      };
    };

    let current = await judge(await write(""));
    let best = current;
    let rounds = 0;
    while (current.blocking > 0 && rounds < MAX_ROUNDS) {
      rounds++;
      const fix = findings(current.code, current.differences);
      current = await judge(
        await write(
          `An earlier version of these steps had problems. Write the steps again from the section and fix every one:\n- ${fix.join("\n- ")}\n\n`,
        ),
      );
      if (current.blocking < best.blocking) best = current;
    }
    sections.push({
      ...original,
      steps: best.steps,
      code: best.code,
      differences: best.differences,
      rounds,
    });
    deps.log?.(
      `${original.heading}: ${best.steps.length} steps, ${best.differences.length} differences, ${best.blocking} blocking, ${rounds} rounds`,
    );
  }

  const blocking = sections.reduce(
    (n, s) => n + blockingCount(s.code, s.differences),
    0,
  );
  const row = await db.robotGuide.create({
    data: {
      robotId: robot.id,
      sources: sources.map((s) => s.info) as object[],
      sections: sections as unknown as object[],
      licence,
      shareAlike,
      model: deps.model,
      costUsd,
      blocking,
    },
    select: { id: true },
  });
  return {
    id: row.id,
    blocking,
    costUsd,
    steps: sections.reduce((n, s) => n + s.steps.length, 0),
    differences: sections.reduce((n, s) => n + s.differences.length, 0),
  };
}
