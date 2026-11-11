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
import { pagePlatform } from "./listing";
import {
  MAX_ORDER_LINKS,
  normaliseOrderLink,
  type OrderLink,
  readOrderLinks,
} from "./order-links";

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

/** The origin's source once an admin emptied it: no script fills it again. */
export const ORIGIN_LEFT_EMPTY = "Left empty by an admin";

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
    // A GitHub repository, or the robot's page on OSHWHub or MakerWorld
    // (docs/HOSTED_ELSEWHERE.md): a link only, never read.
    const github = parseGitHubRepo(url);
    if (!github && !pagePlatform(url)) {
      return `Not a GitHub repository, OSHWHub or MakerWorld page: ${url}`;
    }
    const note = rest.join(" | ").replace(/\s+/g, " ");
    if (note.length > 160) return "A note has at most 160 characters.";
    repos.push({ url: github?.url ?? url, note });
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
      // The origin changes only when the editor changes it. Emptied by
      // an admin (a creator asked, or it was wrong), it stays empty: the
      // origin scripts skip a robot whose source says so.
      ...(card.origin !== undefined &&
        (origin || null) !== robot.origin && {
          origin: origin || null,
          originSource: origin ? "Set by an admin" : ORIGIN_LEFT_EMPTY,
        }),
    },
  });
  return { ok: true };
}

// "Order this board" (public beta step 6, 2026-10-14): an admin adds the
// creator's own PCBWay or Elecrow project when the repository does not link
// to it, after checking on the project page that its author is the robot's
// creator (a required checkbox): never a project shared by someone else,
// whose share would go to them. Or removes one: a link found in the
// repository is then refused, so the next refresh does not bring it back.
// For any robot, claimed or not: a creator links theirs in the repository.

export type OrderLinkError =
  | "not_allowed"
  | "not_found"
  | "not_a_project"
  | "confirm"
  | "already"
  | "too_many"
  | "not_listed";

export type OrderLinkResult =
  { ok: true } | { ok: false; error: OrderLinkError };

export const ORDER_LINK_ERRORS: Record<OrderLinkError, string> = {
  not_allowed: "Only an admin can do this.",
  not_found: "This robot does not exist any more.",
  not_a_project:
    "Not a project page. Use https://www.pcbway.com/project/shareproject/<name>.html or https://www.elecrow.com/sharepj/<name>-<number>.html, not a profile, a list or a sponsor page.",
  confirm:
    "Tick the box once you have checked that the project's author on PCBWay or Elecrow is the robot's creator.",
  already: "This project is already linked.",
  too_many: `At most ${MAX_ORDER_LINKS} projects per robot.`,
  not_listed: "This link is not on the robot any more.",
};

async function storeOrderLinks(
  db: PrismaClient,
  robotId: string,
  links: OrderLink[],
) {
  await db.robot.update({
    where: { id: robotId },
    data: {
      orderLinks:
        links.length > 0
          ? (links as unknown as Prisma.InputJsonValue)
          : Prisma.DbNull,
    },
  });
}

export async function addOrderLink(
  db: PrismaClient,
  actor: Actor,
  slug: string,
  input: { url: string; creatorChecked: boolean },
  now: Date = new Date(),
): Promise<OrderLinkResult> {
  if (!actor.admin) return { ok: false, error: "not_allowed" };
  const robot = await db.robot.findUnique({
    where: { slug },
    select: { id: true, orderLinks: true },
  });
  if (!robot) return { ok: false, error: "not_found" };
  const link = normaliseOrderLink(input.url);
  if (!link) return { ok: false, error: "not_a_project" };
  if (!input.creatorChecked) return { ok: false, error: "confirm" };

  const stored = readOrderLinks(robot.orderLinks);
  const same = stored.find((l) => l.url === link.url);
  if (same && !same.refused) return { ok: false, error: "already" };
  // A refused project the admin now confirms: the refusal gives way.
  const others = stored.filter((l) => l.url !== link.url);
  if (others.filter((l) => !l.refused).length >= MAX_ORDER_LINKS)
    return { ok: false, error: "too_many" };
  await storeOrderLinks(db, robot.id, [
    ...others,
    {
      ...link,
      source: "admin",
      checkedAt: now.toISOString(),
      by: actor.id,
    },
  ]);
  return { ok: true };
}

/**
 * Removes a link from the robot page. One found in the repository becomes a
 * refusal (kept, never shown); an admin's link or a refusal is deleted.
 */
export async function removeOrderLink(
  db: PrismaClient,
  actor: Actor,
  slug: string,
  url: string,
  now: Date = new Date(),
): Promise<OrderLinkResult> {
  if (!actor.admin) return { ok: false, error: "not_allowed" };
  const robot = await db.robot.findUnique({
    where: { slug },
    select: { id: true, orderLinks: true },
  });
  if (!robot) return { ok: false, error: "not_found" };
  const target = normaliseOrderLink(url);
  const stored = readOrderLinks(robot.orderLinks);
  const entry = target && stored.find((l) => l.url === target.url);
  if (!entry) return { ok: false, error: "not_listed" };
  const rest = stored.filter((l) => l !== entry);
  await storeOrderLinks(
    db,
    robot.id,
    entry.source === "repository"
      ? [
          ...rest,
          {
            maker: entry.maker,
            url: entry.url,
            source: "admin",
            checkedAt: now.toISOString(),
            by: actor.id,
            refused: true,
          },
        ]
      : rest,
  );
  return { ok: true };
}
