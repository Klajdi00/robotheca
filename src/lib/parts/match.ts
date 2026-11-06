// "What can I build with my parts?" (Phase 8): which robots someone can
// build with the parts and tools they own, and which ones miss only a few.
// Parts are compared by model number (model-number.ts); a robot's generic
// lines (screws, cables, printed parts) are counted, never matched.

import type { VideoRef } from "@/lib/media/video-ref";
import type { Money } from "@/lib/robots/cost";
import type { ToolId } from "./tools";

export interface ModelLine {
  position: number;
  /** The line as the creator wrote it. */
  name: string;
  /** Null: the parts list doesn't say (counted as 1, and shown so). */
  quantity: number | null;
  unitPrice: number | null;
  currency: string | null;
  supplier: string | null;
  supplierUrl: string | null;
  /** The link carries Robotheca's code (src/lib/links/affiliate.ts). */
  ours?: boolean;
  key: string;
  label: string;
}

export interface RobotParts {
  slug: string;
  name: string;
  image: {
    src: string;
    alt: string;
    video?: VideoRef;
    render?: boolean;
  } | null;
  /** Lines with a model number. */
  lines: ModelLine[];
  /** Lines without one. */
  generic: number;
  tools: ToolId[];
  /** Tools as the creator wrote them, not matched. */
  otherTools: string[];
}

export interface OwnedPart {
  key: string;
  label: string;
  quantity: number;
}

export interface Owned {
  parts: OwnedPart[];
  tools: ToolId[];
}

export interface Need {
  key: string;
  label: string;
  needed: number;
  /** Some lines don't state a quantity: each counts as 1. */
  quantityUnstated: boolean;
  have: number;
  lines: ModelLine[];
}

export interface RobotMatch {
  robot: RobotParts;
  /** Model numbers the person has enough of. */
  matched: Need[];
  /** Model numbers they have none or too few of. */
  missing: Need[];
  missingTools: ToolId[];
  /** Price of the missing parts, when every one has a price in one currency. */
  missingCost: Money | null;
}

export interface MatchResult {
  /** Every model number covered, every tool owned. */
  now: RobotMatch[];
  /** A few model numbers or tools missing. */
  almost: RobotMatch[];
}

/** How many missing model numbers and tools still count as "almost". */
export const MAX_MISSING = 3;

function needs(robot: RobotParts, have: Map<string, number>): Need[] {
  const byKey = new Map<string, Need>();
  for (const line of robot.lines) {
    const need = byKey.get(line.key) ?? {
      key: line.key,
      label: line.label,
      needed: 0,
      quantityUnstated: false,
      have: have.get(line.key) ?? 0,
      lines: [],
    };
    need.needed += line.quantity ?? 1;
    need.quantityUnstated ||= line.quantity === null;
    need.lines.push(line);
    byKey.set(line.key, need);
  }
  return [...byKey.values()];
}

const cents = (n: number) => Math.round(n * 100) / 100;

function missingCost(missing: Need[]): Money | null {
  let total = 0;
  let currency: string | null = null;
  for (const need of missing) {
    const priced = need.lines.find((l) => l.unitPrice !== null && l.currency);
    if (!priced) return null;
    if (currency !== null && priced.currency !== currency) return null;
    currency = priced.currency;
    total += priced.unitPrice! * (need.needed - need.have);
  }
  return currency === null ? null : { amount: cents(total), currency };
}

export function matchRobots(
  robots: RobotParts[],
  owned: Owned,
  maxMissing = MAX_MISSING,
): MatchResult {
  const have = new Map<string, number>();
  for (const part of owned.parts) {
    have.set(part.key, (have.get(part.key) ?? 0) + part.quantity);
  }
  const tools = new Set(owned.tools);
  const now: RobotMatch[] = [];
  const almost: RobotMatch[] = [];
  for (const robot of robots) {
    const all = needs(robot, have);
    // A robot none of whose parts the person owns is not a suggestion.
    if (!all.some((n) => n.have > 0)) continue;
    const matched = all.filter((n) => n.have >= n.needed);
    const missing = all.filter((n) => n.have < n.needed);
    const missingTools = robot.tools.filter((t) => !tools.has(t));
    const count = missing.length + missingTools.length;
    const match: RobotMatch = {
      robot,
      matched,
      missing,
      missingTools,
      missingCost: missing.length ? missingCost(missing) : null,
    };
    if (count === 0) now.push(match);
    else if (count <= maxMissing) almost.push(match);
  }
  const byName = (a: RobotMatch, b: RobotMatch) =>
    a.robot.name.localeCompare(b.robot.name);
  now.sort((a, b) => b.matched.length - a.matched.length || byName(a, b));
  almost.sort(
    (a, b) =>
      a.missing.length +
        a.missingTools.length -
        (b.missing.length + b.missingTools.length) ||
      b.matched.length - a.matched.length ||
      byName(a, b),
  );
  return { now, almost };
}

/** The model numbers the picker offers: each with how many robots use it. */
export function partCatalogue(
  robots: RobotParts[],
): Array<{ key: string; label: string; robots: number }> {
  const byKey = new Map<
    string,
    { labels: Map<string, number>; robots: Set<string> }
  >();
  for (const robot of robots) {
    for (const line of robot.lines) {
      const entry = byKey.get(line.key) ?? {
        labels: new Map<string, number>(),
        robots: new Set<string>(),
      };
      entry.labels.set(line.label, (entry.labels.get(line.label) ?? 0) + 1);
      entry.robots.add(robot.slug);
      byKey.set(line.key, entry);
    }
  }
  return [...byKey.entries()]
    .map(([key, { labels, robots }]) => ({
      key,
      // The spelling most lists use; on a tie, the one with a hyphen.
      label: [...labels.entries()].sort(
        (a, b) =>
          b[1] - a[1] ||
          Number(b[0].includes("-")) - Number(a[0].includes("-")) ||
          a[0].localeCompare(b[0]),
      )[0][0],
      robots: robots.size,
    }))
    .sort((a, b) => b.robots - a.robots || a.label.localeCompare(b.label));
}
