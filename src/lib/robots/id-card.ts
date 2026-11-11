import { formatCostAmount } from "@/lib/money/format";
import type { DisplayedCost } from "@/lib/robots/cost";
import { CATEGORY_LABELS, LEVEL_LABELS } from "@/lib/robots/explore";
import { tagsOf } from "@/lib/robots/sensors";
import type { RobotCategory, RobotDifficulty } from "@/lib/robot-yaml";

// The Robot ID card's front (track C, brief 4, the owner's yes of
// 2026-11-10): what the card says, worked out once for the robot page's
// card and for its share image, so the two never disagree. A fact
// Robotheca does not hold is left out, never guessed or shown as a
// placeholder. Pure: tested.

export interface IdCardInput {
  slug: string;
  name: string;
  summary: string;
  category: RobotCategory;
  difficulty: RobotDifficulty;
  /** Robotheca's number (RBT-000001), once given; null before. */
  rbtNumber: number | null;
  /** The creator's specs (robotheca.yaml `specs`): joints from `dof`. */
  specs: Record<string, unknown> | null;
  sensorTags: string[];
  handsOnHours: number | null;
  printHours: number | null;
  /** The cost as the page gives it (displayedCost), or null. */
  cost: DisplayedCost | null;
  hardwareLicense: string;
  softwareLicense: string;
  commercialUse: "YES" | "NO" | "UNKNOWN";
  /**
   * The page's own commercial-use words, when they differ from the usual
   * ones (license-notes.ts commercialUseWords: Otto's "Requires separate
   * permission from the author", the owner, 2026-11-11).
   */
  commercialUseWords?: string;
  /** The pinned commit the page reads. */
  sourceRef: string;
  buildability: {
    total: number;
    commitSha?: string | null;
    components?: Array<{ max: number; points: number; counted?: boolean }>;
  } | null;
  /** The score's words, as the page says them ("Ready to build"). */
  scoreLabel: string | null;
  /** When the files were read at the pinned commit (the card's seal). */
  readAt: Date | null;
  /**
   * A robot listed from another site (OSHWHub…): that site's name. Its
   * licence is as the site states it, not read from files at a commit, and
   * `readAt` is the day its facts were read (the listing's page words).
   */
  listedOn?: string;
  /** Off GitHub: the licence in the site's own words ("CC BY-NC-SA 3.0"). */
  licenceAsStated?: string;
  /** The photo, only when its licence allows it (the page's own rule). */
  photo: { src: string; render?: boolean } | null;
}

export interface IdCardFact {
  term: string;
  value: string;
}

export interface IdCard {
  slug: string;
  name: string;
  summary: string;
  /** "RBT-000001", or null before the number is given. */
  rbt: string | null;
  facts: IdCardFact[];
  licence: {
    hardware: string;
    software: string;
    same: boolean;
    /** Off GitHub: one licence for the project, as its site states it. */
    stated: string | null;
  };
  commercialUse: string;
  /** Only when measured at the pinned commit. */
  score: {
    total: number;
    label: string;
    /** The counted parts, each as wide as its points (the site's bar). */
    segments: Array<{ max: number; points: number }>;
  } | null;
  /**
   * "Licences read from the files, checked by Robotheca on 4 Nov 2026",
   * or, with no date stored, "… read from the files at commit 5f6d2b8".
   */
  seal: string;
  photo: { src: string; render: boolean } | null;
  /** The robot page's own address on robotheca.org (the QR code's). */
  path: string;
}

/** RBT-000001: Robotheca's number, six digits. */
export function rbtLabel(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 999_999) {
    throw new Error(`Not an RBT number: ${n}`);
  }
  return `RBT-${String(n).padStart(6, "0")}`;
}

const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "8 h", "1.5 h", "45 min". */
export function hoursText(h: number): string {
  if (h < 1) return `${Math.round(h * 60)} min`;
  return `${Number.isInteger(h) ? h : Number(h.toFixed(1))} h`;
}

/** Joints, only when the creator states a whole number (`dof`). */
function joints(specs: Record<string, unknown> | null): string | null {
  const raw = specs?.dof ?? specs?.DOF;
  const n = typeof raw === "string" ? Number(raw.trim()) : raw;
  return typeof n === "number" && Number.isInteger(n) && n > 0
    ? String(n)
    : null;
}

const USE: Record<IdCardInput["commercialUse"], string> = {
  YES: "Allowed",
  NO: "Not allowed",
  UNKNOWN: "Unknown",
};

export function idCard(r: IdCardInput): IdCard {
  const facts: IdCardFact[] = [
    { term: "Type", value: CATEGORY_LABELS[r.category] },
    { term: "Level", value: LEVEL_LABELS[r.difficulty] },
  ];
  const j = joints(r.specs);
  if (j) facts.push({ term: "Joints", value: j });
  if (r.cost) {
    facts.push({
      term: "Cost",
      value: `${r.cost.partial ? "From " : ""}${formatCostAmount(
        r.cost.amount,
        r.cost.currency,
        r.cost.min,
        r.cost.under,
      )}`,
    });
  }
  if (r.handsOnHours !== null) {
    facts.push({ term: "Hands-on", value: hoursText(r.handsOnHours) });
  }
  if (r.printHours !== null) {
    facts.push({ term: "Printing", value: hoursText(r.printHours) });
  }
  const brains = tagsOf("compute")
    .filter((t) => r.sensorTags.includes(t.value))
    .map((t) => t.label);
  if (brains.length > 0)
    facts.push({ term: "Brain", value: brains.join(", ") });

  const measuredHere =
    r.buildability !== null &&
    (!r.buildability.commitSha || r.buildability.commitSha === r.sourceRef);
  return {
    slug: r.slug,
    name: r.name,
    summary: r.summary,
    rbt: r.rbtNumber === null ? null : rbtLabel(r.rbtNumber),
    facts,
    licence: {
      hardware: r.hardwareLicense,
      software: r.softwareLicense,
      same: r.hardwareLicense === r.softwareLicense,
      stated: r.listedOn ? (r.licenceAsStated ?? r.hardwareLicense) : null,
    },
    commercialUse: r.commercialUseWords ?? USE[r.commercialUse],
    score:
      measuredHere && r.buildability && r.scoreLabel
        ? {
            total: r.buildability.total,
            label: r.scoreLabel,
            segments: (r.buildability.components ?? [])
              .filter((c) => c.counted !== false)
              .map((c) => ({ max: c.max, points: c.points })),
          }
        : null,
    // A date only when one was stored for the pinned commit; otherwise
    // the commit itself, never an invented date (the owner, 2026-11-11).
    // Off GitHub, the listing page's own words: "As OSHWHub states it",
    // "Facts read on …" (no commit there).
    seal: r.listedOn
      ? `Licence as ${r.listedOn} states it${r.readAt ? `; facts read on ${day.format(r.readAt)}` : ""}`
      : r.readAt
        ? `Licences read from the files, checked by Robotheca on ${day.format(r.readAt)}`
        : `Licences read from the files at commit ${r.sourceRef.slice(0, 7)}`,
    photo: r.photo ? { src: r.photo.src, render: !!r.photo.render } : null,
    path: `/robots/${r.slug}`,
  };
}
