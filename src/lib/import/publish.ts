import type { PrismaClient } from "@/generated/prisma/client";
import type { GitHubReader } from "@/lib/github";
import { checkRobot, type SaveMeta, saveRobot } from "@/lib/ingest/check";
import { buildModel } from "@/lib/ingest/model";
import {
  generateRobotYaml,
  type RobotYaml,
  RobotYamlInvalidError,
} from "@/lib/robot-yaml";
import { parseGitHubRepo } from "@/lib/robots/from-yaml";
import { type Analysis, repoSourceFrom } from "./analyse";
import { type Draft, licenseSource } from "./draft";

// Step 4: publish. The card becomes a robot.yaml, which goes through the
// same checks as every seed robot (paths at the pinned commit, parts list,
// 3D model, part links) before it is saved.

export function robotYamlOf(
  draft: Draft,
  repository: string,
  ref?: string,
): RobotYaml {
  return {
    format_version: "0.1",
    ...draft,
    source: { repository, ...(ref && { ref }) },
  } as RobotYaml;
}

/**
 * The robot.yaml for the creator's own repository: no pinned commit (adding
 * the file makes a new one).
 */
export function robotYamlForRepository(draft: Draft, repository: string) {
  return generateRobotYaml(robotYamlOf(draft, repository));
}

/** The slug, or slug-2, slug-3… when another repository has it. */
async function freeSlug(
  prisma: PrismaClient,
  base: string,
  repository: string,
) {
  for (let n = 1; n <= 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const taken = await prisma.robot.findUnique({
      where: { slug },
      select: { sourceRepo: true },
    });
    if (!taken || taken.sourceRepo.toLowerCase() === repository.toLowerCase()) {
      return slug;
    }
  }
  throw new Error("No free slug");
}

export type PublishResult =
  | { ok: true; slug: string; robotId: string }
  | { ok: false; problems: string[] };

export async function publishDraft(options: {
  prisma: PrismaClient;
  reader: GitHubReader;
  repoUrl: string;
  commitSha: string;
  draft: Draft;
  analysis: Analysis;
  meta: Omit<SaveMeta, "licenseSources">;
  /** The robot an edit updates: it keeps its slug. */
  existingSlug?: string | null;
}): Promise<PublishResult> {
  const { prisma, reader, repoUrl, commitSha, draft, analysis } = options;
  let text: string;
  try {
    text = generateRobotYaml(robotYamlOf(draft, repoUrl, commitSha));
  } catch (e) {
    if (e instanceof RobotYamlInvalidError) {
      return {
        ok: false,
        problems: e.errors.map(
          (err) => `${err.path || "robot.yaml"}: ${err.message}`,
        ),
      };
    }
    throw e;
  }

  const source = repoSourceFrom(reader);
  const check = await checkRobot("robot.yaml", text, source);
  if (!check.ok || !check.record || !check.robot) {
    return { ok: false, problems: check.problems };
  }
  check.record.robot.slug =
    options.existingSlug ??
    (await freeSlug(prisma, check.record.robot.slug, repoUrl));

  const existing = await prisma.robot.findUnique({
    where: { slug: check.record.robot.slug },
    select: { previewOptOut: true, commercialUseOverride: true },
  });
  const github = parseGitHubRepo(repoUrl);
  const model =
    check.model && "plan" in check.model && github
      ? await buildModel({
          model: check.model,
          robot: check.robot,
          github,
          sha: commitSha,
          source,
          commercialUse:
            existing?.commercialUseOverride ?? check.record.robot.commercialUse,
          previewOptOut: existing?.previewOptOut ?? false,
        })
      : null;

  const license = check.robot.license;
  const saved = await saveRobot(prisma, check, model, {
    ...options.meta,
    licenseSources: {
      hardware: licenseSource("hardware", license.hardware, analysis),
      software: licenseSource("software", license.software, analysis),
    },
  });
  return { ok: true, slug: saved.slug, robotId: saved.id };
}
