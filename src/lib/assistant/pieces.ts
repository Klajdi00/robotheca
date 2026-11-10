import { splitMarkdown, visibleMarkdown } from "@/lib/robots/guide";

// The build assistant's pieces (docs/AI_ASSISTANT.md §1.4): the text an
// answer may be built from, cut so that 8 to 12 pieces fill about 6,000
// tokens. One piece is one section of a guide, split at Markdown headings;
// small sections are merged (under about 150 tokens), long ones split (over
// about 800). Parts lists go in groups of about 20 lines, part numbers kept
// exactly. Only guides the robot page shows are cut into pieces (the
// owner's decision 3, 2026-10-16): the caller checks guideShown first.
// Repository text stays untrusted data: pieces are placed in the prompt as
// data, never as instructions.

export const MIN_PIECE_TOKENS = 150;
export const MAX_PIECE_TOKENS = 800;
export const PARTS_PER_PIECE = 20;

export type PieceKind = "guide" | "parts" | "facts" | "catalogue";

export interface Piece {
  kind: PieceKind;
  /** A catalogue piece's facts for code (catalogue.ts CatalogueEntry). */
  meta?: unknown;
  /** The heading the piece starts under ("Step 4 · Set the motor IDs"). */
  heading: string | null;
  text: string;
  /** The file it comes from, at the robot's pinned commit. */
  path: string | null;
  /** The text's language ("en", "zh", "ja", "ko"). */
  language: string;
  /** Robotheca's English translation of a guide, not the creator's text. */
  translated: boolean;
}

/**
 * About how many tokens a text costs: a Chinese, Japanese or Korean
 * character is about one token, other text about four characters a token.
 */
export function estimateTokens(text: string): number {
  const cjk =
    text.match(
      /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu,
    )?.length ?? 0;
  return cjk + Math.ceil((text.length - cjk) / 4);
}

const headingOf = (section: string) =>
  /^#{1,6}\s+(.+?)\s*#*\s*$/m.exec(section.split("\n", 1)[0])?.[1] ?? null;

/** A guide file cut into pieces, in reading order. */
export function guidePieces(
  markdown: string,
  source: { path: string; language: string; translated: boolean },
): Piece[] {
  // splitMarkdown cuts by characters; 800 tokens of English are about 3,200.
  const sections = splitMarkdown(
    visibleMarkdown(markdown),
    MAX_PIECE_TOKENS * 4,
  )
    .map((s) => s.trim())
    .filter(Boolean);
  const pieces: Piece[] = [];
  let open: { heading: string | null; text: string } | null = null;
  const close = () => {
    if (!open) return;
    pieces.push({
      kind: "guide",
      heading: open.heading,
      text: open.text,
      path: source.path,
      language: source.language,
      translated: source.translated,
    });
    open = null;
  };
  for (const section of sections) {
    if (!open) {
      open = { heading: headingOf(section), text: section };
    } else if (
      estimateTokens(open.text) < MIN_PIECE_TOKENS &&
      estimateTokens(`${open.text}\n\n${section}`) <= MAX_PIECE_TOKENS
    ) {
      // A small section joins the next one, under the first heading.
      open.text = `${open.text}\n\n${section}`;
      open.heading ??= headingOf(section);
    } else {
      close();
      open = { heading: headingOf(section), text: section };
    }
    if (estimateTokens(open.text) >= MIN_PIECE_TOKENS) close();
  }
  close();
  return pieces;
}

/** A parts-list line as the assistant reads it (src/lib/bom). */
export interface PartsLine {
  position: number;
  name: string;
  quantity?: number | null;
  unitPrice?: number | null;
  totalPrice?: number | null;
  currency?: string | null;
  section?: string | null;
  group?: string | null;
}

function partsLineText(line: PartsLine): string {
  const price =
    line.totalPrice != null
      ? `${line.totalPrice} ${line.currency ?? ""} for the line`
      : line.unitPrice != null
        ? `${line.unitPrice} ${line.currency ?? ""} each`
        : "no price";
  const notes = [line.section, line.group].filter(Boolean).join(", ");
  return `${line.position}. ${line.name} × ${line.quantity ?? "?"}; ${price.replace(/\s+/g, " ").trim()}${notes ? ` (${notes})` : ""}`;
}

/** A parts list in groups of PARTS_PER_PIECE lines, part names unchanged. */
export function partsPieces(lines: PartsLine[], path: string | null): Piece[] {
  const pieces: Piece[] = [];
  for (let i = 0; i < lines.length; i += PARTS_PER_PIECE) {
    const group = lines.slice(i, i + PARTS_PER_PIECE);
    pieces.push({
      kind: "parts",
      heading: `Parts list, lines ${group[0].position} to ${group[group.length - 1].position}`,
      text: group.map(partsLineText).join("\n"),
      path,
      language: "en",
      translated: false,
    });
  }
  return pieces;
}

/** What the robot page states about a robot, as the facts piece reads it. */
export interface RobotFacts {
  name: string;
  summary: string;
  category: string;
  difficulty: string;
  hardwareLicense: string;
  softwareLicense: string;
  documentationLicense: string | null;
  commercialUse: string;
  closedParts: Array<{ name: string; note?: string }> | null;
  tools: string[];
  /** The cost line the page shows ("Parts total €226.30."), if any. */
  cost: string | null;
  /** "Parts list: 31 lines." (partsListLine), if it has one. */
  parts?: string | null;
  sourceRepo: string;
  sourceRef: string;
  /** Robotheca's notes (describe/about.ts), when written. */
  about: {
    electronics: string[];
    wiring: string[];
    howToRun: string[];
  } | null;
}

const COMMERCIAL: Record<string, string> = {
  YES: "allowed",
  NO: "not allowed (non-commercial license)",
  UNKNOWN: "unknown",
};

/**
 * One piece with Robotheca's own facts about the robot: licenses,
 * commercial use, closed parts, tools, cost and where to ask. Its wording
 * is Robotheca's, so it is never untrusted text.
 */
export function factsPiece(robot: RobotFacts): Piece {
  const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");
  const lines = [
    `${robot.name}: ${robot.summary}`,
    `Type: ${robot.category}. Level: ${robot.difficulty}.`,
    `Hardware license: ${robot.hardwareLicense}. Software license: ${robot.softwareLicense}.` +
      (robot.documentationLicense
        ? ` Documentation license: ${robot.documentationLicense}.`
        : ""),
    `Commercial use: ${COMMERCIAL[robot.commercialUse] ?? robot.commercialUse}.`,
    robot.closedParts?.length
      ? `Closed parts (their design is not open):\n${list(
          robot.closedParts.map((p) =>
            p.note ? `${p.name}: ${p.note}` : p.name,
          ),
        )}`
      : null,
    robot.tools.length > 0 ? `Tools: ${robot.tools.join(", ")}.` : null,
    robot.cost,
    robot.parts ?? null,
    robot.about?.electronics.length
      ? `Electronics (Robotheca's notes):\n${list(robot.about.electronics)}`
      : null,
    robot.about?.wiring.length
      ? `Wiring (Robotheca's notes):\n${list(robot.about.wiring)}`
      : null,
    robot.about?.howToRun.length
      ? `How to run it (Robotheca's notes):\n${list(robot.about.howToRun)}`
      : null,
    `Source: ${robot.sourceRepo} at commit ${robot.sourceRef.slice(0, 7)}. Questions the documents do not answer: ${robot.sourceRepo}/issues`,
  ];
  return {
    kind: "facts",
    heading: `About ${robot.name}`,
    text: lines.filter((l): l is string => Boolean(l)).join("\n"),
    path: null,
    language: "en",
    translated: false,
  };
}
