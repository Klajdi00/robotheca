import type { DisplayedCost } from "@/lib/robots/cost";
import { labelColors } from "@/lib/badges/svg";
import { costSentence, shortened } from "@/lib/seo/meta";

// The share card of a robot page (docs/RELIABILITY_PLAN.md, step A3): what
// the page shows, in the words of its search result, never more: the name,
// what it is, the label and score, the cost with its source, the licenses,
// and the photo only when its license allows Robotheca to show it.

export interface CardInput {
  name: string;
  kind: string;
  line: string;
  score: { total: number; label: string } | null;
  cost: DisplayedCost | null;
  hardwareLicense: string;
  softwareLicense: string;
}

export interface Card {
  name: string;
  kind: string;
  line: string;
  /** The label and score, with the badge's colors (background, text). */
  score: { text: string; colors: readonly [string, string] } | null;
  cost: string | null;
  license: string;
}

const licenseName = (license: string) =>
  license.toUpperCase() === "NONE"
    ? "No license"
    : license.startsWith("LicenseRef-")
      ? "Custom terms"
      : license;

export function shareCard(input: CardInput): Card {
  const hw = licenseName(input.hardwareLicense);
  const sw = licenseName(input.softwareLicense);
  return {
    name: input.name,
    kind: input.kind,
    line: shortened(input.line, 120),
    score: input.score
      ? {
          text: `${input.score.label} · ${input.score.total}/100`,
          colors: labelColors(input.score.label),
        }
      : null,
    cost: input.cost ? costSentence(input.cost) : null,
    license: hw === sw ? `License: ${hw}` : `Hardware: ${hw} · Software: ${sw}`,
  };
}

/** The photo as a data URL when it is small and a format the card reads. */
export async function cardPhoto(
  src: string | null,
  fetcher: typeof fetch = fetch,
): Promise<string | null> {
  if (!src) return null;
  try {
    const response = await fetcher(src, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > 4 * 1024 * 1024) return null;
    // By its first bytes, not its declared type (raw files may say neither).
    const type =
      bytes.subarray(0, 4).toString("hex") === "89504e47"
        ? "image/png"
        : bytes.subarray(0, 3).toString("hex") === "ffd8ff"
          ? "image/jpeg"
          : null;
    if (!type) return null;
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}
