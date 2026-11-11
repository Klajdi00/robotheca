// A person's stated location as a robot's origin (the owner, 2026-11-10;
// src/lib/robots/origin-person.ts): for published robots on GitHub that
// have no origin yet and whose repository belongs to a person, the country
// their GitHub profile's location clearly names. Organisations keep their
// own rule (npm run robots:origin). A robot that has an origin is never
// touched (a platform's, an organisation's, or one an admin set).
//
// **Read-only unless --write**: it lists each robot whose origin would be
// set, the counts per country, and, for the owner, the locations it does
// not count (a bare city or a region, several places, anything unclear).
// The lead runs it on the live data with the owner's go, shows the lists,
// and writes only after a backup.
//
// Usage: npm run robots:origin-people            (reads, writes nothing)
//        npm run robots:origin-people -- --write (after a backup)
//        npm run robots:origin-people -- --profiles <file.json>
//          (the owners' profiles from a file, { "login": { "type": "User",
//          "location": "Nara, Japan" } }, instead of asking GitHub: tests)
//
// The output holds people's own location lines: read it, do not commit it.
// Only the country and the fixed words PERSON_ORIGIN_SOURCE are stored.

import "dotenv/config";
import { readFileSync } from "node:fs";
import { BOT_USER_AGENT } from "../src/lib/bot";
import type { OwnerProfile } from "../src/lib/robots/origin-person";

async function main() {
  const write = process.argv.includes("--write");
  const at = process.argv.indexOf("--profiles");
  const file = at > -1 ? process.argv[at + 1] : null;
  if (at > -1 && !file) throw new Error("--profiles needs a file");
  const { prisma } = await import("../src/lib/prisma-client");
  const { originName } = await import("../src/lib/robots/origin");
  const { planPersonOrigins, PERSON_ORIGIN_SOURCE, PERSON_ORIGINS_LIVE } =
    await import("../src/lib/robots/origin-person");
  // The origins never go in before the words that explain them (the
  // owner, 2026-11-11): the collection pages' sentence and /privacy's
  // paragraph are in this build only when the switch is on.
  if (write && !PERSON_ORIGINS_LIVE) {
    throw new Error(
      "--write is refused: PERSON_ORIGINS_LIVE is false in src/lib/robots/origin-person.ts. Turn it on in the deploy that carries the new words, then write.",
    );
  }

  const profiles = new Map<string, OwnerProfile>();
  if (file) {
    const read = JSON.parse(readFileSync(file, "utf8")) as Record<
      string,
      OwnerProfile
    >;
    for (const [login, profile] of Object.entries(read)) {
      profiles.set(login.toLowerCase(), profile);
    }
  }
  const token = process.env.GITHUB_TOKEN;
  const ask = async (login: string) => {
    const key = login.toLowerCase();
    if (profiles.has(key) || file) return;
    const res = await fetch(`https://api.github.com/users/${login}`, {
      headers: {
        accept: "application/vnd.github+json",
        ...(token && { authorization: `Bearer ${token}` }),
        "user-agent": BOT_USER_AGENT,
      },
    });
    // An account that no longer exists: its robots are listed, the run
    // goes on (as scripts/origin.ts).
    if (res.status === 404) {
      profiles.set(key, { type: "Missing", location: null });
      return;
    }
    if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${login}`);
    const body = (await res.json()) as OwnerProfile;
    profiles.set(key, { type: body.type, location: body.location });
  };

  try {
    const robots = (
      await prisma.robot.findMany({
        where: {
          status: "PUBLISHED",
          origin: null,
          // Never one an admin emptied (a creator asked, or it was wrong).
          originSource: null,
          sourcePlatform: "GITHUB",
          sourceOwner: { not: null },
        },
        select: { id: true, slug: true, sourceOwner: true },
        orderBy: { slug: "asc" },
      })
    ).map((r) => ({ id: r.id, slug: r.slug, sourceOwner: r.sourceOwner! }));
    for (const robot of robots) await ask(robot.sourceOwner);
    const plan = planPersonOrigins(robots, profiles);
    const line = (r: { slug: string; login: string; location: string }) =>
      `${r.slug} (@${r.login}: "${r.location}")`;

    console.log(
      `${robots.length} published robot(s) on GitHub without an origin.\n`,
    );
    console.log(
      `Origin ${write ? "set" : "would be set"} for ${plan.set.length} robot(s), from a location that names one country:`,
    );
    for (const r of plan.set) console.log(`  ${r.country}  ${line(r)}`);
    console.log("\nPer country:");
    for (const c of plan.perCountry) {
      console.log(`  ${c.country} ${originName(c.country)}: ${c.robots}`);
    }
    console.log(
      `\nFor the owner, not counted: a city or a region, no country named (${plan.places.length}). In brackets, the country our city list gives:`,
    );
    for (const r of plan.places) console.log(`  [${r.suggests}]  ${line(r)}`);
    console.log(
      `\nFor the owner, not counted: several places named (${plan.several.length}):`,
    );
    for (const r of plan.several) {
      console.log(`  [${r.named.join(", ")}]  ${line(r)}`);
    }
    console.log(
      `\nFor the owner, not counted: no place the rule knows (${plan.unclear.length}):`,
    );
    for (const r of plan.unclear) console.log(`  ${line(r)}`);
    console.log(
      `\nNo location stated: ${plan.noLocation} robot(s). Organisations (npm run robots:origin): ${plan.organisations} robot(s). Accounts gone or not in the file: ${plan.missing.length}.`,
    );
    for (const m of plan.missing) console.log(`  ${m}`);

    if (!write) {
      console.log(
        "\nRead-only: nothing was written. To write, after a backup: --write.",
      );
      return 0;
    }
    const idOf = new Map(robots.map((r) => [r.slug, r.id]));
    for (const r of plan.set) {
      // Only a robot that still has no origin.
      await prisma.robot.updateMany({
        where: { id: idOf.get(r.slug)!, origin: null },
        data: { origin: r.country, originSource: PERSON_ORIGIN_SOURCE },
      });
    }
    console.log(`\nWritten: ${plan.set.length} origin(s).`);
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
