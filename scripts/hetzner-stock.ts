// Usage: npm run hetzner:stock (or `node scripts/hetzner-stock.ts`: Node 24
// runs it as is, with no npm install), with a read-only Hetzner Cloud token
// in HCLOUD_TOKEN.
// Public beta step 9 waits for an 8 GB server: on 2026-10-14 Hetzner had
// neither CX33 nor CAX21 in Falkenstein, Nuremberg or Helsinki. This asks
// Hetzner's API whether either can be ordered there now and prints the
// answer. In GitHub Actions (.github/workflows/hetzner-stock.yml, once a day)
// it also writes the `available` and `deadline` outputs and the issue text;
// the workflow opens an issue, and GitHub emails the owner.
// Hetzner calls `available` a hint, not a guarantee: the order is the test.

import { appendFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const SERVER_TYPES = ["cx33", "cax21"];
export const LOCATIONS: Record<string, string> = {
  fsn1: "Falkenstein",
  nbg1: "Nuremberg",
  hel1: "Helsinki",
};
// The owner reconsiders the server choice on this day if none was found.
export const DEADLINE = "2026-10-28";

export type ServerTypeLocation = {
  name: string;
  available: boolean;
  deprecation: { unavailable_after: string } | null;
};
export type ServerType = {
  name: string;
  cores: number;
  memory: number;
  architecture: string;
  locations?: ServerTypeLocation[];
};
export type Offer = { serverType: string; location: string; city: string };

// The wanted server types that can be ordered now in the wanted locations.
// A type missing from Hetzner's answer is an error (renamed or withdrawn),
// never "not available": the check must not go quiet.
export function availableOffers(types: ServerType[], now: Date): Offer[] {
  const offers: Offer[] = [];
  for (const wanted of SERVER_TYPES) {
    const type = types.find((t) => t.name === wanted);
    if (!type) throw new Error(`Hetzner's API no longer lists ${wanted}.`);
    for (const loc of type.locations ?? []) {
      if (!(loc.name in LOCATIONS) || !loc.available) continue;
      const end = loc.deprecation?.unavailable_after;
      if (end && new Date(end) <= now) continue;
      offers.push({
        serverType: wanted,
        location: loc.name,
        city: LOCATIONS[loc.name],
      });
    }
  }
  return offers;
}

export function stockReport(
  types: ServerType[],
  offers: Offer[],
  today: string,
): string {
  const specs = SERVER_TYPES.map((name) => {
    const t = types.find((x) => x.name === name);
    return t
      ? `${name.toUpperCase()} (${t.cores} vCPU, ${t.memory} GB, ${t.architecture})`
      : name;
  }).join(" or ");
  const where = Object.entries(LOCATIONS)
    .map(([code, city]) => `${city} (${code})`)
    .join(", ");
  if (offers.length > 0) {
    return [
      `On ${today}, Hetzner's API says these can be ordered:`,
      "",
      ...offers.map(
        (o) => `- ${o.serverType.toUpperCase()} in ${o.city} (${o.location})`,
      ),
      "",
      "Hetzner calls this a hint, not a guarantee: order soon (deploy/README.md, step 9).",
      'Once the server exists, disable the check: `gh workflow disable "Hetzner stock"`, and close this issue.',
    ].join("\n");
  }
  return `On ${today}, no ${specs} can be ordered in ${where}.`;
}

async function main() {
  const token = process.env.HCLOUD_TOKEN;
  if (!token)
    throw new Error("Set HCLOUD_TOKEN to a read-only Hetzner Cloud token.");
  const types: ServerType[] = [];
  for (const name of SERVER_TYPES) {
    const res = await fetch(
      `https://api.hetzner.cloud/v1/server_types?name=${encodeURIComponent(name)}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!res.ok)
      throw new Error(`Hetzner's API answered ${res.status} for ${name}.`);
    const body = (await res.json()) as { server_types: ServerType[] };
    types.push(...body.server_types);
  }
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const offers = availableOffers(types, now);
  const text = stockReport(types, offers, today);
  console.log(text);

  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `available=${offers.length > 0 ? "yes" : "no"}\ndeadline=${today >= DEADLINE ? "yes" : "no"}\n`,
    );
    writeFileSync("hetzner-stock.md", `${text}\n`);
  }
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
