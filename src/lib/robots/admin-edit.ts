import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import type { Actor } from "@/lib/import/service";
import { ROBOTHECA_USER } from "@/lib/import/robotheca-user";
import {
  CATEGORIES,
  DIFFICULTIES,
  generateRobotYaml,
  parseRobotYaml,
  RobotYamlInvalidError,
  type RobotYaml,
} from "@/lib/robot-yaml";
import { parseGitHubRepo } from "./from-yaml";

// An admin corrects a robot Robotheca suggested from a survey (the owner,
// 2026-10-10): its name, summary, category and level, and the other
// repositories of the robot (a variant, the main repository of a CAD-only
// one). Its creator has not claimed it; once they do, only they edit it.
// The robot.yaml Robotheca wrote changes with the columns; the page's
// address (slug) stays.

export interface AdminCard {
  name: string;
  summary: string;
  category: string;
  difficulty: string;
  /** One per line: "https://github.com/owner/repo | note". */
  related: string;
  /** ISO 3166-1 alpha-2 code of the origin; empty: unknown. */
  origin?: string;
}

export interface RelatedRepo {
  url: string;
  note: string;
}

export type AdminEditResult =
  | { ok: true }
  | { ok: false; error: "not_allowed" | "not_found" }
  | { ok: false; errors: Partial<Record<keyof AdminCard, string>> };

export function adminEditable(robot: {
  suggestedById: string | null;
  ownerId: string | null;
}): boolean {
  return robot.suggestedById === ROBOTHECA_USER.id && !robot.ownerId;
}

export function parseRelated(text: string): RelatedRepo[] | string {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length > 5) return "At most 5 repositories.";
  const repos: RelatedRepo[] = [];
  for (const line of lines) {
    const [url, ...rest] = line.split("|").map((p) => p.trim());
    const github = parseGitHubRepo(url);
    if (!github) return `Not a GitHub repository: ${url}`;
    const note = rest.join(" | ").replace(/\s+/g, " ");
    if (note.length > 160) return "A note has at most 160 characters.";
    repos.push({ url: github.url, note });
  }
  return repos;
}

export async function editRobothecaRobot(
  db: PrismaClient,
  actor: Actor,
  slug: string,
  card: AdminCard,
): Promise<AdminEditResult> {
  if (!actor.admin) return { ok: false, error: "not_allowed" };
  const robot = await db.robot.findUnique({
    where: { slug },
    select: {
      id: true,
      robotYaml: true,
      suggestedById: true,
      ownerId: true,
      origin: true,
    },
  });
  if (!robot) return { ok: false, error: "not_found" };
  if (!adminEditable(robot)) return { ok: false, error: "not_allowed" };

  const errors: Partial<Record<keyof AdminCard, string>> = {};
  const name = card.name.replace(/\s+/g, " ").trim();
  if (!name || name.length > 80) errors.name = "1 to 80 characters.";
  const summary = card.summary.replace(/\s+/g, " ").trim();
  if (!summary || summary.length > 200) errors.summary = "1 to 200 characters.";
  if (!CATEGORIES.includes(card.category as RobotYaml["category"]))
    errors.category = "Choose a category.";
  if (!DIFFICULTIES.includes(card.difficulty as RobotYaml["difficulty"]))
    errors.difficulty = "Choose a level.";
  const related = parseRelated(card.related);
  const origin = (card.origin ?? "").trim().toUpperCase();
  if (origin && !/^[A-Z]{2}$/.test(origin))
    errors.origin = "A two-letter country code, e.g. CN, or empty.";
  if (typeof related === "string") errors.related = related;
  const parsed = parseRobotYaml(robot.robotYaml);
  if (!parsed.ok) errors.name = "The robot's robot.yaml can't be read.";
  if (Object.keys(errors).length > 0 || !parsed.ok)
    return { ok: false, errors };

  const updated: RobotYaml = {
    ...parsed.robot,
    name,
    summary,
    category: card.category as RobotYaml["category"],
    difficulty: card.difficulty as RobotYaml["difficulty"],
  };
  let robotYaml: string;
  try {
    robotYaml = generateRobotYaml(updated);
  } catch (e) {
    if (e instanceof RobotYamlInvalidError)
      return { ok: false, errors: { name: e.errors[0]?.message ?? "Invalid" } };
    throw e;
  }
  await db.robot.update({
    where: { id: robot.id },
    data: {
      name,
      summary,
      category: updated.category,
      difficulty: updated.difficulty,
      robotYaml,
      relatedRepos:
        (related as RelatedRepo[]).length > 0
          ? (related as unknown as Prisma.InputJsonValue)
          : Prisma.DbNull,
      // The origin changes only when the editor changes it.
      ...(card.origin !== undefined &&
        (origin || null) !== robot.origin && {
          origin: origin || null,
          originSource: origin ? "Set by an admin" : null,
        }),
    },
  });
  return { ok: true };
}
