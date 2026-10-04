import { formatSpdx, parseSpdx, type SpdxNode } from "./spdx";

// Commercial use rules from docs/ARCHITECTURE.md §6.
//   YES: MIT, Apache-2.0, BSD-*, GPL-*/LGPL-*/AGPL-*, MPL-2.0, CERN-OHL-P/W/S-2.0,
//        TAPR-OHL-1.0, CC-BY-4.0, CC-BY-SA-4.0, CC0-1.0
//   NO:  any CC-BY-NC* variant
//   UNKNOWN: anything else → the interface shows a warning.
// Combining: AND is NO if any part is NO; OR is YES if any part is YES;
// otherwise UNKNOWN wins over the rest.

export type CommercialUse = "YES" | "NO" | "UNKNOWN";

/** Stable codes so the interface can explain the result in any language. */
export type LicenseReason =
  | "allowed" // on the commercial-use list
  | "non_commercial" // CC-BY-NC*
  | "not_classified" // a real SPDX id that is not on our lists yet
  | "unknown_license" // not an SPDX id
  | "custom_license" // LicenseRef-*: read the license text
  | "unknown_exception" // WITH an exception that is not an SPDX id
  | "invalid_expression"
  | "missing";

export interface LicenseTerm {
  /** Canonical id (or the text as written when unrecognised). */
  id: string;
  written: string;
  exception?: string;
  deprecated: boolean;
  commercialUse: CommercialUse;
  reason: LicenseReason;
}

export interface LicenseClassification {
  input: string;
  /** Canonical SPDX expression, or null when it cannot be read. */
  expression: string | null;
  commercialUse: CommercialUse;
  reason: LicenseReason;
  terms: LicenseTerm[];
}

const ALLOWED = new Set([
  "MIT",
  "Apache-2.0",
  "MPL-2.0",
  "CERN-OHL-P-2.0",
  "CERN-OHL-W-2.0",
  "CERN-OHL-S-2.0",
  "TAPR-OHL-1.0",
  "CC-BY-4.0",
  "CC-BY-SA-4.0",
  "CC0-1.0",
]);
const ALLOWED_FAMILIES = /^(BSD|GPL|LGPL|AGPL)-/;
const NON_COMMERCIAL = /^CC-BY-NC/;
const NOT_A_LICENSE = new Set(["NONE", "NOASSERTION"]);

function classifyTerm(
  node: Extract<SpdxNode, { type: "license" }>,
): LicenseTerm {
  const term = (
    commercialUse: CommercialUse,
    reason: LicenseReason,
  ): LicenseTerm => ({
    id: node.id ?? node.written,
    written: node.written,
    exception: node.exception
      ? (node.exception.id ?? node.exception.written)
      : undefined,
    deprecated: node.deprecated,
    commercialUse,
    reason,
  });

  if (node.ref) return term("UNKNOWN", "custom_license");
  if (node.id === null) return term("UNKNOWN", "unknown_license");
  // Exceptions only add permissions, but an unknown one could be anything.
  if (node.exception && node.exception.id === null) {
    return term("UNKNOWN", "unknown_exception");
  }

  const id = node.id.replace(/\+$/, "");
  if (NON_COMMERCIAL.test(id)) return term("NO", "non_commercial");
  if (ALLOWED.has(id) || ALLOWED_FAMILIES.test(id))
    return term("YES", "allowed");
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
  const result = evaluate(tree, terms);
  return { input: text, expression: formatSpdx(tree), ...result, terms };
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
