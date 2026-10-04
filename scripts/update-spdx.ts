// Refresh src/lib/licenses/spdx-data.json from the official SPDX license list.
// Usage: npm run spdx:update -- v3.29.0
// Keeps only what the classifier needs: id → flags (o = OSI-approved,
// f = FSF free/libre, d = deprecated id).

import { writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = "https://raw.githubusercontent.com/spdx/license-list-data";
const OUT = path.join(__dirname, "../src/lib/licenses/spdx-data.json");

interface LicenseEntry {
  licenseId: string;
  isOsiApproved?: boolean;
  isFsfLibre?: boolean;
  isDeprecatedLicenseId?: boolean;
}
interface ExceptionEntry {
  licenseExceptionId: string;
  isDeprecatedLicenseId?: boolean;
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return (await response.json()) as T;
}

async function main() {
  const tag = process.argv[2];
  if (!tag || !/^v\d+\.\d+(\.\d+)?$/.test(tag)) {
    console.error("Usage: npm run spdx:update -- v3.29.0");
    return 2;
  }

  const licenses = await getJson<{
    licenseListVersion: string;
    licenses: LicenseEntry[];
  }>(`${BASE}/${tag}/json/licenses.json`);
  const exceptions = await getJson<{ exceptions: ExceptionEntry[] }>(
    `${BASE}/${tag}/json/exceptions.json`,
  );

  const flags = (e: LicenseEntry) =>
    (e.isOsiApproved ? "o" : "") +
    (e.isFsfLibre ? "f" : "") +
    (e.isDeprecatedLicenseId ? "d" : "");

  const data = {
    source: `${BASE}/${tag}`,
    version: licenses.licenseListVersion,
    licenses: Object.fromEntries(
      licenses.licenses
        .map((e) => [e.licenseId, flags(e)] as const)
        .sort(([a], [b]) => a.localeCompare(b)),
    ),
    exceptions: Object.fromEntries(
      exceptions.exceptions
        .map(
          (e) =>
            [e.licenseExceptionId, e.isDeprecatedLicenseId ? "d" : ""] as const,
        )
        .sort(([a], [b]) => a.localeCompare(b)),
    ),
  };

  await writeFile(OUT, JSON.stringify(data, null, 1) + "\n");
  console.log(
    `SPDX ${data.version}: ${Object.keys(data.licenses).length} licenses, ${Object.keys(data.exceptions).length} exceptions → ${path.relative(process.cwd(), OUT)}`,
  );
  return 0;
}

main().then((code) => process.exit(code));
