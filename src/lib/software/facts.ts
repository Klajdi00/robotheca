import { classifyLicense, type CommercialUse } from "@/lib/licenses";
import {
  forbidsCommercialUse,
  sourceAvailableReading,
} from "./license-readings";

// The software catalogue's derived facts (Phase 10, steps 2 and 3; docs/
// SOFTWARE_PLAN.md, "Data" and "Labels"): the code license from the
// repository's root license files, the maintenance status, commercial use
// by ARCHITECTURE §6, and the labels shown with their reasons. Pure
// functions: no database, no network.

/** A root license file and the license its text matched (null: none). */
export interface LicenseFileFact {
  path: string;
  id: string | null;
  /** The file's text, as a SHA-256 fingerprint (reads since 2026-11-04). */
  hash?: string;
}

export type CodeLicense =
  /** One license, or "NONE" when the repository has no license file. */
  | { expression: string; problem: null }
  /** An editor decides: several licenses (AND or OR?), or unknown text. */
  | { expression: null; problem: "several_licenses" | "not_recognised" };

/**
 * The code license from the root license files: one license when every
 * file matches the same one, "NONE" when there is no file. Several
 * different licenses (dual licensing, or code and docs) and texts the
 * reader does not know are left for an editor: never guessed.
 */
export function codeLicenseFrom(files: LicenseFileFact[]): CodeLicense {
  if (files.length === 0) return { expression: "NONE", problem: null };
  if (files.some((f) => f.id === null)) {
    return { expression: null, problem: "not_recognised" };
  }
  const ids = [...new Set(files.map((f) => f.id as string))];
  return ids.length === 1
    ? { expression: ids[0], problem: null }
    : { expression: null, problem: "several_licenses" };
}

/** A license file at the repository's root (not in a folder). */
export const isRootFile = (path: string) => !path.includes("/");

export type MaintenanceStatus =
  "active" | "maintained" | "stale" | "archived" | "discontinued";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The plan's rule: discontinued or archived when so marked; otherwise by
 * the newest commit: within 90 days active, within 12 months maintained,
 * older stale. Null until the first check.
 */
export function maintenanceStatus(
  entry: {
    archived: boolean;
    discontinued: unknown;
    lastCommitAt: Date | null;
  },
  now: Date,
): MaintenanceStatus | null {
  if (entry.discontinued) return "discontinued";
  if (entry.archived) return "archived";
  if (!entry.lastCommitAt) return null;
  const age = now.getTime() - entry.lastCommitAt.getTime();
  if (age <= 90 * DAY_MS) return "active";
  if (age <= 365 * DAY_MS) return "maintained";
  return "stale";
}

export interface LicenseFields {
  codeLicense: string | null;
  weightsLicense: string | null;
  assetsLicense: string | null;
  closedParts: unknown;
  commercialUseOverride: CommercialUse | null;
}

const hasClosedParts = (closedParts: unknown) =>
  Array.isArray(closedParts) && closedParts.length > 0;

/**
 * Commercial use by ARCHITECTURE §6: the editor's override when set;
 * otherwise the code, weights and assets licenses together (any NO makes
 * it NO), a closed core or no license makes it UNKNOWN. Null while the
 * code license is not read yet.
 */
export function softwareCommercialUse(
  entry: LicenseFields,
): CommercialUse | null {
  if (entry.commercialUseOverride) return entry.commercialUseOverride;
  if (entry.codeLicense === null) return null;
  if (entry.codeLicense === "NONE") return "UNKNOWN";
  const uses = [entry.codeLicense, entry.weightsLicense, entry.assetsLicense]
    .filter((license): license is string => Boolean(license))
    .map((license) => classifyLicense(license).commercialUse);
  if (uses.includes("NO")) return "NO";
  if (hasClosedParts(entry.closedParts)) return "UNKNOWN";
  if (uses.includes("UNKNOWN")) return "UNKNOWN";
  return "YES";
}

/**
 * A license with its own terms (a LicenseRef-: Llama, Gemma, NVIDIA's) or
 * with use restrictions (the OpenRAIL family): commercial use, when
 * allowed, comes with conditions.
 */
const CONDITIONAL_LICENSE = /LicenseRef-|RAIL/i;

/**
 * Commercial use as shown (the owner, 2026-11-06): "Yes, with conditions"
 * (not green) when it is allowed under a custom or conditional license,
 * as OpenVLA's weights under the Llama 2 Community License.
 */
export function commercialUseShown(entry: {
  commercialUse: CommercialUse | null;
  codeLicense: string | null;
  weightsLicense: string | null;
  assetsLicense: string | null;
}): { label: string; tone: "success" | "warning" | "plain" } | null {
  const { commercialUse } = entry;
  if (!commercialUse) return null;
  if (commercialUse !== "YES")
    return {
      label: commercialUse === "NO" ? "No" : "Unknown",
      tone: "warning",
    };
  const conditional = [
    entry.codeLicense,
    entry.weightsLicense,
    entry.assetsLicense,
  ].some((license) => license && CONDITIONAL_LICENSE.test(license));
  return conditional
    ? { label: "Yes, with conditions", tone: "plain" }
    : { label: "Yes", tone: "success" };
}

export type SoftwareLabel =
  | "no_license"
  | "licensed_per_package"
  | "non_commercial"
  | "source_available"
  | "non_commercial_weights"
  | "custom_weights_terms"
  | "closed_core"
  | "conflicting_licenses"
  | "archived"
  | "discontinued"
  | "stale"
  | "moved";

/** The words shown for each label (docs/SOFTWARE_PLAN.md, "Labels"). */
export const LABEL_NAMES: Record<SoftwareLabel, string> = {
  no_license: "No license",
  licensed_per_package: "Licensed per package",
  non_commercial: "Non-commercial",
  source_available: "Source available",
  non_commercial_weights: "Non-commercial weights",
  custom_weights_terms: "Custom weights terms",
  closed_core: "Closed core",
  conflicting_licenses: "Conflicting license statements",
  archived: "Archived",
  discontinued: "Discontinued",
  stale: "Stale",
  moved: "Moved",
};

/**
 * A licence file changed since a person reviewed the entry (check.ts,
 * LicenseSources.changedSinceReview): "Licence changed: check again".
 */
export function licenceChanged(entry: { licenseSources: unknown }): boolean {
  const sources = entry.licenseSources as {
    changedSinceReview?: unknown;
  } | null;
  return Boolean(sources?.changedSinceReview);
}

/**
 * The licenses the README names that the files do not, less those a
 * person found are not the code's (Software.review.dismissedConflicts).
 */
export function openConflicts(entry: {
  licenseSources: unknown;
  review?: unknown;
}): string[] {
  const sources = entry.licenseSources as { conflict?: unknown } | null;
  const conflict = Array.isArray(sources?.conflict)
    ? (sources.conflict as string[])
    : [];
  const review = entry.review as { dismissedConflicts?: unknown } | null;
  const dismissed = Array.isArray(review?.dismissedConflicts)
    ? (review.dismissedConflicts as string[])
    : [];
  return conflict.filter((name) => !dismissed.includes(name));
}

const isNo = (license: string | null) =>
  Boolean(license) && classifyLicense(license).commercialUse === "NO";

/**
 * The labels an entry carries, each from its data. Custom weights terms
 * (2026-10-16): weights under a license of their own (LicenseRef-…), which
 * allow commercial use with conditions; when an editor has set commercial
 * use to NO for such weights, they are non-commercial weights instead.
 */
export function softwareLabels(
  entry: LicenseFields & {
    licenseSources: unknown;
    /** A person's review: the README conflicts it explained away. */
    review?: unknown;
    archived: boolean;
    discontinued: unknown;
    lastCommitAt: Date | null;
    movedTo: string | null;
    /** For the custom licences a person read there (license-readings.ts). */
    sourceUrl?: string | null;
  },
  now: Date,
): SoftwareLabel[] {
  const labels: SoftwareLabel[] = [];
  // A meta-repository (ROS 2, Space ROS) has no root license but each of
  // its packages carries one: "Licensed per package", once a person has
  // checked it, never the false "No license".
  const perPackage = Boolean(
    (entry.review as { perPackage?: unknown } | null)?.perPackage,
  );
  if (entry.codeLicense === "NONE") {
    labels.push(perPackage ? "licensed_per_package" : "no_license");
  }
  const codeNo =
    forbidsCommercialUse(entry.codeLicense, entry.sourceUrl) ||
    isNo(entry.assetsLicense);
  if (codeNo) labels.push("non_commercial");
  // A licence that limits use to some hardware (Isaac ROS: NVIDIA GPUs
  // only): never shown as free to use (the owner, 2026-11-05).
  if (sourceAvailableReading(entry.codeLicense, entry.sourceUrl)) {
    labels.push("source_available");
  }
  const weights = entry.weightsLicense;
  if (weights) {
    const custom = weights.startsWith("LicenseRef-");
    if (codeNo) {
      // The whole entry is non-commercial: "Non-commercial weights" only
      // when the code allows commercial use and the weights do not (the
      // owner, 2026-11-04). Custom terms a person read as allowing it
      // still say so.
      if (custom && !isNo(weights) && entry.commercialUseOverride !== "NO") {
        labels.push("custom_weights_terms");
      }
    } else if (
      isNo(weights) ||
      (custom && entry.commercialUseOverride === "NO")
    ) {
      labels.push("non_commercial_weights");
    } else if (custom) {
      labels.push("custom_weights_terms");
    }
  }
  if (hasClosedParts(entry.closedParts)) labels.push("closed_core");
  if (openConflicts(entry).length > 0) labels.push("conflicting_licenses");
  const status = maintenanceStatus(entry, now);
  if (
    status === "archived" ||
    status === "discontinued" ||
    status === "stale"
  ) {
    labels.push(status);
  }
  if (entry.movedTo) labels.push("moved");
  return labels;
}
