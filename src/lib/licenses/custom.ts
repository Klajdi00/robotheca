// Licenses read by hand by an admin (the owner, 2026-10-10): a custom
// license text the reader does not know (e.g. "MicroDuck Non-Commercial
// Source-Available License 2.0"). It gets an SPDX LicenseRef-… id, a name,
// the admin's reading of commercial use, a note and a link to the text.

export type Use = "YES" | "NO" | "UNKNOWN";

export interface CustomLicense {
  name: string;
  commercialUse: Use;
  note: string;
  /** The license text, at the pinned commit. */
  url: string;
  /** The admin's user id, and when (ISO date). */
  readBy: string;
  readAt: string;
}

export type CustomLicenses = Record<string, CustomLicense>;

/** An SPDX LicenseRef id from a license's name. */
export function customLicenseId(name: string): string {
  const id = name
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return `LicenseRef-${id || "Custom"}`;
}

/** Commercial use of a robot whose licenses include custom ones. */
export function combinedUse(uses: Use[]): Use {
  if (uses.includes("NO")) return "NO";
  if (uses.includes("UNKNOWN")) return "UNKNOWN";
  return "YES";
}
