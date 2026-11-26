import { Prisma } from "@/generated/prisma/client";
import type { WorkerDeps } from "@/lib/import/jobs";
import type { LlmUsage } from "@/lib/llm";
import { parseGitHubRepo } from "@/lib/robots/from-yaml";
import {
  guideFiles,
  MAX_TRANSLATED_CHARS,
  type SourceLanguage,
} from "@/lib/robots/guide";
import { folderOf } from "@/lib/robots/folder-store";
import { guideHidden } from "@/lib/robots/guide-rights";
import type { TreeEntry } from "@/lib/robots/repo-files";
import {
  codeFolders,
  codeLanguages,
  ELECTRONICS_KIND_NAMES,
  electronicsFiles,
} from "@/lib/robots/software";
import type { RepoText } from "@/worker/child";
import { ROBOTHECA_USER } from "@/lib/import/robotheca-user";
import { batchPerDay, batchWithinBudget, recordSpend } from "@/lib/llm/spend";
import { readerHandler } from "@/worker/handlers";
import { enqueue } from "@/lib/jobs/queue";
import { refreshBuildability } from "@/lib/score/store";
import { describeWithLlm, type RobotAbout } from "./about";
import { translatePieces } from "./translate";

// The worker's "robot.describe" job (Phase 7), after a robot is published
// or moved to a new commit: Robotheca's facts about the robot for every
// license, and its guide in English (every guide since 2026-10-10, unless
// the creator opted out). Repository files are read in a sandboxed child;
// the model is called from here.

export interface DescribeJobInput {
  robotId: string;
  /** Describe again even when the facts match the pinned commit. */
  force?: boolean;
  /**
   * Only the guide in English: facts already written for the pinned commit
   * are kept as they are (robots described before the 2026-10-10 rule).
   */
  translationsOnly?: boolean;
}

/** What Robot.about holds. */
export interface StoredAbout extends RobotAbout {
  commitSha: string;
  /** The model's work for this commit: facts and translations. */
  usage: { facts: LlmUsage; translations: LlmUsage | null };
  /** Guide files not translated because the robot's budget was spent. */
  notTranslated: string[];
  /** The guide files read, with their language (null: English). */
  documents: Array<{ path: string; language: SourceLanguage | null }>;
}

export type DescribeOutcome =
  | "described"
  | "up_to_date"
  | "no_llm"
  | "daily_limit"
  | "budget_reached"
  | "no_files"
  | "missing";

const DAY = 24 * 60 * 60 * 1000;

/** Robots described per day, at most (DESCRIBE_AI_PER_DAY). */
export function describePerDay(): number {
  const n = Number(process.env.DESCRIBE_AI_PER_DAY);
  return Number.isInteger(n) && n >= 0 ? n : 40;
}

/** Short lines about the repository for the model: no file is opened. */
export function fileNotes(tree: TreeEntry[], parts: string[]): string[] {
  const notes: string[] = [];
  const languages = codeLanguages(tree);
  if (languages.length) {
    notes.push(
      `Code: ${languages.map((l) => `${l.language} (${l.files} files)`).join(", ")}`,
    );
  }
  for (const folder of codeFolders(tree)) {
    notes.push(
      `Code folder ${folder.path}/: ${folder.files} files (${folder.languages.join(", ")})`,
    );
  }
  for (const file of electronicsFiles(tree, 15)) {
    notes.push(`${ELECTRONICS_KIND_NAMES[file.kind]}: ${file.path}`);
  }
  if (parts.length) {
    notes.push(`Parts list: ${parts.slice(0, 60).join("; ")}`);
  }
  return notes;
}

export async function runDescribeJob(
  deps: Pick<WorkerDeps, "db" | "reader" | "llm" | "run">,
  input: DescribeJobInput,
): Promise<DescribeOutcome> {
  const { db, llm } = deps;
  const robot = await db.robot.findUnique({
    where: { id: input.robotId },
    select: {
      id: true,
      slug: true,
      sourceRepo: true,
      sourceRef: true,
      hardwareLicense: true,
      softwareLicense: true,
      documentationLicense: true,
      guidePermission: true,
      guideOptOut: true,
      repoTree: true,
      about: true,
      suggestedById: true,
      bomItems: { select: { name: true }, orderBy: { position: "asc" } },
      translations: { select: { path: true, commitSha: true } },
    },
  });
  if (!robot) return "missing";
  if (!llm) return "no_llm";
  const stored = robot.about as StoredAbout | null;
  const current = stored?.commitSha === robot.sourceRef ? stored : null;
  if (!input.force && !input.translationsOnly && current) {
    return "up_to_date";
  }
  // Facts written for the pinned commit stay as they are.
  const keptFacts = input.translationsOnly ? current : null;
  // Robots of Robotheca's survey batch have the batch's limit and budget
  // (src/lib/llm/spend.ts); every other robot the public limit.
  const batch = robot.suggestedById === ROBOTHECA_USER.id;
  const described = await db.robot.count({
    where: {
      describedAt: { gte: new Date(Date.now() - DAY) },
      id: { not: robot.id },
      ...(batch
        ? { suggestedById: ROBOTHECA_USER.id }
        : {
            OR: [
              { suggestedById: null },
              { suggestedById: { not: ROBOTHECA_USER.id } },
            ],
          }),
    },
  });
  if (described >= (batch ? batchPerDay() : describePerDay())) {
    return "daily_limit";
  }
  if (batch && !(await batchWithinBudget(db))) return "budget_reached";
  const scope = batch ? "batch" : "public";

  const tree = (robot.repoTree ?? []) as TreeEntry[];
  const github = parseGitHubRepo(robot.sourceRepo);
  // Its own folder's guide, when its repository holds several robots.
  const files = guideFiles(tree, await folderOf(db, robot.id));
  const paths = [files.englishReadme, files.readme, ...files.docs].filter(
    (p): p is string => p !== null,
  );
  if (!github || paths.length === 0) return "no_files";

  const texts = await deps.run<RepoText[]>(
    "robot.texts",
    { repo: github, sha: robot.sourceRef, paths },
    readerHandler(deps.reader),
  );
  if (texts.length === 0) return "no_files";

  const facts = keptFacts
    ? null
    : await describeWithLlm(llm, {
        repository: robot.sourceRepo,
        description: null,
        documents: texts.map((t) => [t.path, t.text]),
        files: fileNotes(
          tree,
          robot.bomItems.map((i) => i.name),
        ),
      });
  if (facts) {
    await recordSpend(db, {
      scope,
      kind: "robot.facts",
      usage: facts.usage,
      robotId: robot.id,
    });
  }

  // The guide in English, unless it is not shown (the creator opted out, or
  // it has no license). An English README beside the original needs no
  // translation.
  const hidden = guideHidden(robot);
  const toTranslate = !hidden
    ? texts.filter(
        (t) => t.language && !(files.englishReadme && t.path === files.readme),
      )
    : [];
  const done = new Map(robot.translations.map((t) => [t.path, t.commitSha]));
  // Translations made before 2026-10-11 of a guide without a license stay
  // stored, unshown: they come back if the creator adds a license or gives
  // permission. An opt-out removes them.
  const keep = new Set<string>(
    hidden === "no_license" ? robot.translations.map((t) => t.path) : [],
  );
  const notTranslated: string[] = [];
  let budget = MAX_TRANSLATED_CHARS;
  let translationUsage: LlmUsage | null = null;
  for (const text of toTranslate) {
    if (!input.force && done.get(text.path) === robot.sourceRef) {
      keep.add(text.path);
      continue;
    }
    if (text.text.length > budget) {
      notTranslated.push(text.path);
      continue;
    }
    budget -= text.text.length;
    const translated = await translatePieces(
      llm,
      text.path,
      text.language!,
      text.pieces,
    );
    translationUsage = addUsage(translationUsage, translated.usage);
    await recordSpend(db, {
      scope,
      kind: "robot.translation",
      usage: translated.usage,
      robotId: robot.id,
    });
    const data = {
      commitSha: robot.sourceRef,
      fromLanguage: text.language!,
      text: translated.text,
      sections: translated.sections as unknown as Prisma.InputJsonValue,
      untranslated: translated.untranslated,
      usage: translated.usage as unknown as Prisma.InputJsonValue,
    };
    await db.translation.upsert({
      where: { robotId_path: { robotId: robot.id, path: text.path } },
      create: { robotId: robot.id, path: text.path, ...data },
      update: { ...data, createdAt: new Date() },
    });
    keep.add(text.path);
  }

  const documents = texts.map((t) => ({ path: t.path, language: t.language }));
  const about: StoredAbout = facts
    ? {
        ...facts.about,
        commitSha: robot.sourceRef,
        usage: { facts: facts.usage, translations: translationUsage },
        notTranslated,
        documents,
      }
    : {
        ...keptFacts!,
        usage: {
          facts: keptFacts!.usage.facts,
          translations:
            keptFacts!.usage.translations && translationUsage
              ? addUsage(keptFacts!.usage.translations, translationUsage)
              : (translationUsage ?? keptFacts!.usage.translations),
        },
        notTranslated,
        documents,
      };
  await db.$transaction([
    // Translations of files no longer in the guide, or no longer allowed.
    db.translation.deleteMany({
      where: { robotId: robot.id, path: { notIn: [...keep] } },
    }),
    db.robot.update({
      where: { id: robot.id },
      data: {
        about: about as unknown as Prisma.InputJsonValue,
        describedAt: new Date(),
      },
    }),
  ]);
  // Whether the documents say how to run the software is in the score.
  if (!(await refreshBuildability(db, robot.id))) {
    await enqueue(db, "robot.score", { robotId: robot.id });
  }
  return "described";
}

function addUsage(total: LlmUsage | null, more: LlmUsage): LlmUsage {
  if (!total) return { ...more };
  return {
    ...total,
    model: more.model || total.model,
    inputTokens: total.inputTokens + more.inputTokens,
    outputTokens: total.outputTokens + more.outputTokens,
  };
}
