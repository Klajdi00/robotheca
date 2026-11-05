import { formatSpdx, lookupLicense, parseSpdx, type SpdxNode } from "./spdx";

// Commercial use rules (docs/ARCHITECTURE.md §6), checked in this order:
//   NO:      any CC-BY-NC* variant, PolyForm-Noncommercial-*
//   UNKNOWN: any CC-BY-ND* variant (no derivatives: shown with a warning)
//   YES:     OSI-approved or FSF free/libre in the SPDX list, plus the open
//            hardware families CERN-OHL-*, TAPR-OHL-*, Solderpad (SHL-*),
//            and CC0-1.0, CC-BY-*, CC-BY-SA-*
//   UNKNOWN: anything else → the interface shows a warning.
// Combining: AND is NO if any part is NO; OR is YES if any part is YES;
// otherwise UNKNOWN wins over the rest.

export type CommercialUse = "YES" | "NO" | "UNKNOWN";

/** Stable codes so the interface can explain the result in any language. */
export type LicenseReason =
  | "allowed" // see LicenseTerm.basis for why
  | "non_commercial" // CC-BY-NC*
  | "no_derivatives" // CC-BY-ND*: modified designs may not be shared
  | "not_classified" // a real SPDX id that no rule allows
  | "unknown_license" // not an SPDX id
  | "custom_license" // LicenseRef-*: read the license text
  | "unknown_exception" // WITH an exception that is not an SPDX id
  | "invalid_expression"
  | "missing";

/** Why commercial use is allowed. */
export type AllowedBasis =
  "osi_approved" | "fsf_free" | "open_hardware" | "creative_commons";

export interface LicenseTerm {
  /** Canonical id (or the text as written when unrecognised). */
  id: string;
  written: string;
  exception?: string;
  deprecated: boolean;
  commercialUse: CommercialUse;
  reason: LicenseReason;
  basis?: AllowedBasis;
}

export interface LicenseClassification {
  input: string;
  /** Canonical SPDX expression, or null when it cannot be read. */
  expression: string | null;
  commercialUse: CommercialUse;
  reason: LicenseReason;
  terms: LicenseTerm[];
}

// PolyForm Noncommercial since 2026-11-05 (the owner: a non-commercial
// license is shown as one, never as free to use).
const NON_COMMERCIAL = /^(CC-BY-NC|PolyForm-Noncommercial)/;
const NO_DERIVATIVES = /^CC-BY-ND/;
const OPEN_HARDWARE = /^(CERN-OHL-|TAPR-OHL-|SHL-)/;
const CREATIVE_COMMONS = /^(CC0-1\.0$|CC-BY-(SA-)?\d)/;
const NOT_A_LICENSE = new Set(["NONE", "NOASSERTION"]);

function classifyTerm(
  node: Extract<SpdxNode, { type: "license" }>,
): LicenseTerm {
  const term = (
    commercialUse: CommercialUse,
    reason: LicenseReason,
    basis?: AllowedBasis,
  ): LicenseTerm => ({
    id: node.id ?? node.written,
    written: node.written,
    exception: node.exception
      ? (node.exception.id ?? node.exception.written)
      : undefined,
    deprecated: node.deprecated,
    commercialUse,
    reason,
    ...(basis && { basis }),
  });

  if (node.ref) return term("UNKNOWN", "custom_license");
  if (node.id === null) return term("UNKNOWN", "unknown_license");
  // Exceptions only add permissions, but an unknown one could be anything.
  if (node.exception && node.exception.id === null) {
    return term("UNKNOWN", "unknown_exception");
  }

  const id = node.id.replace(/\+$/, "");
  if (NON_COMMERCIAL.test(id)) return term("NO", "non_commercial");
  if (NO_DERIVATIVES.test(id)) return term("UNKNOWN", "no_derivatives");

  // A renamed deprecated id keeps the flags of the id actually written
  // (SPDX flags AGPL-1.0 as FSF free, but not AGPL-1.0-only).
  const entries = [lookupLicense(id)];
  if (node.deprecated)
    entries.push(lookupLicense(node.written.replace(/\+$/, "")));
  if (entries.some((e) => e?.osiApproved)) {
    return term("YES", "allowed", "osi_approved");
  }
  if (entries.some((e) => e?.fsfLibre))
    return term("YES", "allowed", "fsf_free");
  if (OPEN_HARDWARE.test(id)) return term("YES", "allowed", "open_hardware");
  if (CREATIVE_COMMONS.test(id)) {
    return term("YES", "allowed", "creative_commons");
  }
  return term("UNKNOWN", "not_classified");
}

interface Evaluated {
  commercialUse: CommercialUse;
  reason: LicenseReason;
}

function evaluate(node: SpdxNode, terms: LicenseTerm[]): Evaluated {
  if (node.type === "license") {
    const term = classifyTerm(node);
    terms.push(term);
    return term;
  }

  const parts = node.children.map((child) => evaluate(child, terms));
  const decisive: CommercialUse = node.type === "and" ? "NO" : "YES";
  return (
    parts.find((part) => part.commercialUse === decisive) ??
    parts.find((part) => part.commercialUse === "UNKNOWN") ??
    parts[0]
  );
}

/** Classify one SPDX license expression for commercial use. */
export function classifyLicense(
  input: string | null | undefined,
): LicenseClassification {
  const text = (input ?? "").trim();
  const unknown = (reason: LicenseReason): LicenseClassification => ({
    input: text,
    expression: null,
    commercialUse: "UNKNOWN",
    reason,
    terms: [],
  });

  if (!text || NOT_A_LICENSE.has(text.toUpperCase())) return unknown("missing");

  const tree = parseSpdx(text);
  if (!tree) return unknown("invalid_expression");

  const terms: LicenseTerm[] = [];
  const { commercialUse, reason } = evaluate(tree, terms);
  return {
    input: text,
    expression: formatSpdx(tree),
    commercialUse,
    reason,
    terms,
  };
}

/** Both licenses of a robot. Commercial use needs both to allow it. */
export function classifyRobotLicenses(license: {
  hardware: string;
  software: string;
}) {
  const hardware = classifyLicense(license.hardware);
  const software = classifyLicense(license.software);
  const both = [hardware, software];
  const commercialUse: CommercialUse = both.some(
    (c) => c.commercialUse === "NO",
  )
    ? "NO"
    : both.some((c) => c.commercialUse === "UNKNOWN")
      ? "UNKNOWN"
      : "YES";
  return { hardware, software, commercialUse };
}
