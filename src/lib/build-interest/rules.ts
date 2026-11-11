// "I'd build this" (track A, B13, the owner's yes of 2026-11-08): a
// signed-in person marks a robot they would build; pressed again, the mark
// is taken back. Separate from the heart: the heart is a private bookmark,
// this feeds a public count. Robotheca shows how many people marked a
// robot, never who. Pure: the button, the route and the tests read it.

/**
 * Open since the owner's yes to the /privacy lines (B13, 2026-11-11;
 * /privacy#build-interest). False hides the button and the counts again;
 * BUILD_INTEREST_PREVIEW=1 then shows them on a local preview.
 */
export const BUILD_INTEREST_OPEN = true;

export function buildInterestShown(): boolean {
  return BUILD_INTEREST_OPEN || process.env.BUILD_INTEREST_PREVIEW === "1";
}

/**
 * A count shows from this many people (the owner, 2026-11-08), so a number
 * never points at one person. Below it, the button only.
 */
export const MIN_SHOWN = 3;

/** The count as it may be shown, or null below MIN_SHOWN. */
export function shownCount(count: number): number | null {
  return count >= MIN_SHOWN ? count : null;
}

/** "12 people would build this", or null when no count shows. */
export function countLine(count: number | null): string | null {
  return count === null || count < MIN_SHOWN
    ? null
    : `${count.toLocaleString("en")} people would build this`;
}

export interface InterestChange {
  slug: string;
  /** true: mark it; false: take the mark back. */
  on: boolean;
}

const SLUG = /^[a-z0-9][a-z0-9-]{0,199}$/;

export const isRobotSlug = (value: unknown): value is string =>
  typeof value === "string" && SLUG.test(value);

/** A request's { slug, on }, or null when it is not one. */
export function parseInterestChange(body: unknown): InterestChange | null {
  if (!body || typeof body !== "object") return null;
  const { slug, on } = body as Record<string, unknown>;
  if (!isRobotSlug(slug) || typeof on !== "boolean") return null;
  return { slug, on };
}
