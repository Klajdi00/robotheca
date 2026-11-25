import { classifyLicense } from "@/lib/licenses";
import { combinedUse } from "@/lib/licenses/custom";
import type { PrismaClient } from "@/generated/prisma/client";
import type { GitHubReader } from "@/lib/github";
import { type SaveMeta, saveRobot } from "@/lib/ingest/save";
import { folderOf, setFolder } from "@/lib/robots/folder-store";
import {
  generateRobotYaml,
  labelsFromFile,
  RobotYamlInvalidError,
} from "@/lib/robot-yaml";
import { movedSlug } from "@/lib/robots/slug-moves";
import type { CheckOutput } from "@/worker/child";
import { sourceHandler } from "@/worker/handlers";
import type { Runner } from "@/worker/runner";
import { SandboxError } from "@/worker/sandbox";
import { type Analysis, repoSourceFrom } from "./analyse";
import { type Draft, licenseSource } from "./draft";
import { robotYamlOf } from "./robot-yaml";

// Step 4: publish (in the worker). The card becomes a robot.yaml, which goes
// through the same checks as every seed robot (paths at the pinned commit,
// parts list, 3D model, part links) in a sandboxed child process, then is
// saved here.

/**
 * The slug, or slug-2, slug-3… when another repository has it. A moved-away
 * address (slug-moves.ts) gives the moved robot its new one, and no one else
 * the old one.
 */
async function freeSlug(
  prisma: PrismaClient,
  base: string,
  repository: string,
  /** The robot's own folder: another folder of the repository is another robot. */
  folder: string | null,
) {
  for (let n = 1; n <= 50; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const moved = movedSlug(candidate, repository);
    if (moved === "taken") continue;
    const slug = moved ?? candidate;
    const taken = await prisma.robot.findUnique({
      where: { slug },
      select: { id: true, sourceRepo: true },
    });
    if (!taken) return slug;
    // The same robot: the same repository and the same folder (or none).
    if (
      taken.sourceRepo.toLowerCase() === repository.toLowerCase() &&
      (await folderOf(prisma, taken.id)) === folder
    ) {
      return slug;
    }
  }
  throw new Error("No free slug");
}

export type PublishResult =
  | { ok: true; slug: string; robotId: string }
  | { ok: false; problems: string[] };

const SANDBOX_PROBLEMS: Record<SandboxError["code"], string> = {
  timeout: "Checking the files and converting the 3D model took too long.",
  memory:
    "Checking the files and converting the 3D model needed too much memory.",
  crashed: "Checking the files stopped unexpectedly.",
  failed: "Checking the files failed.",
};

export async function publishDraft(options: {
  prisma: PrismaClient;
  reader: GitHubReader;
  run: Runner;
  repoUrl: string;
  commitSha: string;
  draft: Draft;
  analysis: Analysis;
  meta: Omit<SaveMeta, "licenseSources">;
  /** The robot an edit updates: it keeps its slug. */
  existingSlug?: string | null;
  /** The robot's own folder, when its repository holds several robots. */
  folder?: string | null;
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

  // The slug is known once the child has read robot.yaml: it asks us for
  // what the database says about that robot before converting the model.
  let slug: string | null = null;
  const finalSlug = async (base: string) =>
    (slug ??=
      options.existingSlug ??
      (await freeSlug(prisma, base, repoUrl, options.folder ?? null)));
  const handle = sourceHandler(repoSourceFrom(reader), async (base) => {
    const existing = await prisma.robot.findUnique({
      where: { slug: await finalSlug(base) },
      select: { previewOptOut: true, commercialUseOverride: true },
    });
    return {
      commercialUseOverride: existing?.commercialUseOverride ?? null,
      previewOptOut: existing?.previewOptOut ?? false,
    };
  });

  let output: CheckOutput;
  try {
    output = await options.run<CheckOutput>(
      "robot.check",
      {
        file: "robot.yaml",
        yamlText: text,
        buildModel: true,
        ...(options.folder && { options: { folder: options.folder } }),
      },
      handle,
    );
  } catch (e) {
    if (e instanceof SandboxError) {
      return { ok: false, problems: [SANDBOX_PROBLEMS[e.code]] };
    }
    throw e;
  }
  const { check, model } = output;
  if (!check.ok || !check.record || !check.robot) {
    return { ok: false, problems: check.problems };
  }
  check.record.robot.slug = await finalSlug(check.record.robot.slug);

  const license = check.robot.license;
  // Licenses an admin read by hand: kept with the robot, and their reading
  // of commercial use decides it, with a note.
  const custom = draft.customLicenses ?? {};
  const used = Object.entries(custom).filter(
    ([id]) => license.hardware.includes(id) || license.software.includes(id),
  );
  const customMeta =
    used.length > 0
      ? {
          customLicenses: Object.fromEntries(used),
          commercialUse: {
            value: combinedUse([
              ...used.map(([, c]) => c.commercialUse),
              ...(["hardware", "software"] as const)
                .filter(
                  (role) => !used.some(([id]) => license[role].includes(id)),
                )
                .map((role) => classifyLicense(license[role]).commercialUse),
            ]),
            note: used
              .map(
                ([, c]) =>
                  `Custom license "${c.name}", read by Robotheca${c.note ? `: ${c.note}` : "."}`,
              )
              .join(" "),
          },
        }
      : {};
  // robotheca.yaml 1.0 `status: end_of_life`: the "End of life" label,
  // added to the robot's labels (those of this publish, else the stored
  // ones).
  const fileLabels =
    check.robot.status === "end_of_life"
      ? labelsFromFile(
          check.robot,
          options.meta.labels ??
            (
              await prisma.robot.findUnique({
                where: { slug: check.record.robot.slug },
                select: { labels: true },
              })
            )?.labels ??
            [],
        )
      : null;
  const saved = await saveRobot(prisma, check, model ?? null, {
    ...options.meta,
    ...(fileLabels && { labels: fileLabels }),
    ...customMeta,
    // "Order this board" (2026-10-14): only what the repository links to at
    // this commit; an older analysis without them leaves the stored ones.
    orderLinks: analysis.orderLinks,
    licenseSources: {
      hardware: licenseSource("hardware", license.hardware, analysis),
      software: licenseSource("software", license.software, analysis),
      // Sub-folders under their own license (shown as notes on the page).
      ...(analysis.licenses.folders?.length && {
        folders: analysis.licenses.folders,
      }),
    },
  });
  // Its folder, kept beside it: one folder of one repository is one robot.
  if (options.folder) {
    await setFolder(prisma, saved, options.folder);
  }
  return { ok: true, slug: saved.slug, robotId: saved.id };
}
