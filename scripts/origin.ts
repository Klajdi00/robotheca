// Fill robots' origin (the owner, 2026-10-11): the region where the project
// was published, from its platform or from the location an organisation
// states on its GitHub profile. Personal accounts are never looked at
// here: a person's stated location has its own, stricter rule (npm run
// robots:origin-people, the owner, 2026-11-10). An admin can set or empty
// an origin on /robots/<slug>/manage. Robots with an origin already, or
// one an admin emptied, are left as they are.
// Usage: npm run robots:origin [-- --dry-run]

import "dotenv/config";
import { BOT_USER_AGENT } from "../src/lib/bot";

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const { prisma } = await import("../src/lib/prisma-client");
  const { originFromLocation, originFromPlatform } =
    await import("../src/lib/robots/origin");
  const token = process.env.GITHUB_TOKEN;
  const owners = new Map<string, { type: string; location: string | null }>();
  const profile = async (login: string) => {
    if (owners.has(login)) return owners.get(login)!;
    const res = await fetch(`https://api.github.com/users/${login}`, {
      headers: {
        accept: "application/vnd.github+json",
        ...(token && { authorization: `Bearer ${token}` }),
        "user-agent": BOT_USER_AGENT,
      },
    });
    // An account that no longer exists (renamed or deleted): its robots stay
    // empty and the run goes on (it stopped at RevolutionLA, 2026-11-08).
    if (res.status === 404) {
      owners.set(login, { type: "Missing", location: null });
      return owners.get(login)!;
    }
    if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${login}`);
    const body = (await res.json()) as {
      type: string;
      location: string | null;
    };
    owners.set(login, { type: body.type, location: body.location });
    return owners.get(login)!;
  };
  try {
    const robots = await prisma.robot.findMany({
      // Never one an admin emptied (a creator asked, or it was wrong).
      where: { status: "PUBLISHED", origin: null, originSource: null },
      select: { id: true, slug: true, sourceRepo: true, sourceOwner: true },
      orderBy: { slug: "asc" },
    });
    let set = 0;
    let individuals = 0;
    const unclear: string[] = [];
    for (const robot of robots) {
      let origin = originFromPlatform(robot.sourceRepo);
      let source = origin ? "Published on a platform in this region" : null;
      if (!origin && robot.sourceOwner) {
        const owner = await profile(robot.sourceOwner);
        if (owner.type === "Missing") {
          unclear.push(`${robot.slug} (@${robot.sourceOwner}: no account)`);
          continue;
        }
        if (owner.type !== "Organization") {
          individuals++;
          continue;
        }
        origin = originFromLocation(owner.location);
        source = origin
          ? `GitHub organisation location: ${owner.location}`
          : null;
        if (!origin)
          unclear.push(
            `${robot.slug} (@${robot.sourceOwner}: ${owner.location ?? "no location"})`,
          );
      }
      if (!origin) continue;
      set++;
      console.log(`${robot.slug}: ${origin} (${source})`);
      if (!dryRun) {
        await prisma.robot.update({
          where: { id: robot.id },
          data: { origin, originSource: source },
        });
      }
    }
    console.log(
      `${set} origin(s) ${dryRun ? "found" : "set"}; ${individuals} robot(s) by individuals left empty; ${unclear.length} organisation(s) without a clear location:`,
    );
    for (const line of unclear) console.log(`  ${line}`);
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
