import { readFile } from "node:fs/promises";
import path from "node:path";

// The lead's recommendations for the entries a person must review
// (seed/software-review.json, reviewed and committed): each pre-fills the
// review form on /admin/software, with its one-line reason and the quoted
// evidence, so the owner only confirms or changes it (the owner,
// 2026-10-16). A recommendation is never applied by itself.

export interface Evidence {
  path: string;
  commit: string;
  quote: string;
}

export interface Recommendation {
  slug: string;
  codeLicense: string;
  weightsLicense: string | null;
  weightsSource: string | null;
  assetsLicense: string | null;
  closedParts: Array<{ name: string; note: string }> | null;
  /** "" when the automatic rule gives the right answer. */
  commercialUseOverride: "" | "YES" | "NO" | "UNKNOWN";
  commercialUseNote: string | null;
  /** The README's other licenses are not the code's. */
  dismissConflicts: boolean;
  /** A meta-repository whose packages each carry their own license. */
  perPackage?: boolean;
  /** For an entry without one: the lead's judgement, to confirm. */
  difficulty?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "REFERENCE_STACK";
  /** The labels the entry will show once confirmed. */
  labels: string[];
  reason: string;
  evidence: Evidence[];
  /** What could not be verified, if anything. */
  unverified: string | null;
}

const FILE = path.join(process.cwd(), "seed", "software-review.json");

/** The recommendations by slug; empty when the file is missing or broken. */
export async function softwareRecommendations(): Promise<
  Map<string, Recommendation>
> {
  try {
    const list = JSON.parse(await readFile(FILE, "utf8")) as Recommendation[];
    return new Map(
      (Array.isArray(list) ? list : []).map((r) => [r.slug, r] as const),
    );
  } catch {
    return new Map();
  }
}
