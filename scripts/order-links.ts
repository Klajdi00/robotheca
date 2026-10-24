// "Order this board" (public beta step 6, 2026-10-14): find the creator's
// own PCBWay or Elecrow project pages linked in published robots'
// repositories, for robots published before the import looked for them.
// Reads each robot's README and robot.yaml at its pinned commit as raw files
// (raw.githubusercontent.com, no API), as data: nothing is executed. A fork's
// files are skipped (their README is usually the upstream's: a project
// linked there was shared by someone else).
// Usage: npx tsx scripts/order-links.ts            (dry run: lists, writes nothing)
//        npx tsx scripts/order-links.ts --apply    (writes Robot.orderLinks)
// With --apply, links found replace the ones found before; an admin's links
// and refusals stay (src/lib/robots/order-links.ts).

import "dotenv/config";
import type { Prisma as PrismaTypes } from "../src/generated/prisma/client";
import type { OrderLink } from "../src/lib/robots/order-links";
import { BOT_USER_AGENT } from "../src/lib/bot";

const MAX_FILE_BYTES = 512 * 1024;
const TIMEOUT_MS = 30_000;
const PARALLEL = 4;
const USER_AGENT = BOT_USER_AGENT;

// The root files the import reads (src/lib/import/classify.ts).
const README = /^README(\.(md|markdown|rst|txt))?$/i;
const ROBOT_YAML = /^robot\.yaml$/;
const rootFile = (tree: Array<[string, number]>, name: RegExp) =>
  tree.find(([path]) => !path.includes("/") && name.test(path))?.[0] ?? null;

const encodePath = (path: string) =>
  path.split("/").map(encodeURIComponent).join("/");

/** One file at a commit, or null when it cannot be read. */
async function rawFile(
  owner: string,
  repo: string,
  sha: string,
  path: string,
): Promise<Uint8Array | null> {
  try {
    const res = await fetch(
      `https://raw.githubusercontent.com/${owner}/${repo}/${sha}/${encodePath(path)}`,
      {
        headers: { "user-agent": USER_AGENT },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!res.ok) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    return bytes.byteLength > MAX_FILE_BYTES ? null : bytes;
  } catch {
    return null;
  }
}

async function main() {
  const apply = process.argv.includes("--apply");
  const { prisma } = await import("../src/lib/prisma-client");
  const { Prisma } = await import("../src/generated/prisma/client");
  const { parseGitHubRepo } = await import("../src/lib/robots/from-yaml");
  const { decodeRepoText } = await import("../src/lib/robots/guide");
  const { parseRobotYaml } = await import("../src/lib/robot-yaml");
  const { mergeOrderLinks, orderLinksIn, readOrderLinks } =
    await import("../src/lib/robots/order-links");

  try {
    const robots = await prisma.robot.findMany({
      // Order links come from a GitHub README: not for listings.
      where: { status: "PUBLISHED", sourcePlatform: "GITHUB" },
      select: {
        id: true,
        slug: true,
        sourceRepo: true,
        sourceRef: true,
        repoTree: true,
        readmeFacts: true,
        orderLinks: true,
        commercialUse: true,
        localOnly: true,
        // The analysis of the last publish says whether it is a fork.
        importJobs: {
          where: { status: "PUBLISHED" },
          orderBy: { updatedAt: "desc" },
          take: 1,
          select: { detectedFiles: true },
        },
      },
      orderBy: { slug: "asc" },
    });

    const counts = {
      robots: robots.length,
      readmes: 0,
      robotYamls: 0,
      unreadable: 0,
      notGitHub: 0,
      forks: 0,
      withLinks: 0,
      links: 0,
      shown: 0,
      written: 0,
    };
    const unreadable: string[] = [];
    const mentions: string[] = [];
    const checkedAt = new Date().toISOString();

    const scan = async (robot: (typeof robots)[number]) => {
      const github = parseGitHubRepo(robot.sourceRepo);
      if (!github) {
        counts.notGitHub++;
        return;
      }
      const analysis = robot.importJobs[0]?.detectedFiles as {
        repo?: { fork?: boolean };
      } | null;
      if (analysis?.repo?.fork) {
        counts.forks++;
        return;
      }
      const tree = (robot.repoTree as Array<[string, number]> | null) ?? [];
      const facts = robot.readmeFacts as {
        commitSha?: string;
        readme?: { path?: string } | null;
      } | null;
      const readme =
        rootFile(tree, README) ??
        (tree.length === 0 && facts?.commitSha === robot.sourceRef
          ? (facts.readme?.path ?? null)
          : null);
      const robotYaml = rootFile(tree, ROBOT_YAML);
      const files: Array<{ path: string; text: string }> = [];
      if (robotYaml) {
        const bytes = await rawFile(
          github.owner,
          github.repo,
          robot.sourceRef,
          robotYaml,
        );
        if (bytes) {
          counts.robotYamls++;
          const parsed = parseRobotYaml(decodeRepoText(bytes));
          if (parsed.ok) {
            files.push({
              path: robotYaml,
              text: (parsed.robot.external_links ?? [])
                .map((l) => l.url)
                .join("\n"),
            });
          }
        } else unreadable.push(`${robot.slug}: ${robotYaml}`);
      }
      if (readme) {
        const bytes = await rawFile(
          github.owner,
          github.repo,
          robot.sourceRef,
          readme,
        );
        if (bytes) {
          counts.readmes++;
          files.push({ path: readme, text: decodeRepoText(bytes) });
        } else {
          counts.unreadable++;
          unreadable.push(`${robot.slug}: ${readme}`);
        }
      }

      const found = orderLinksIn(files, checkedAt);
      if (found.length > 0) {
        counts.withLinks++;
        counts.links += found.length;
        if (robot.commercialUse === "YES") counts.shown++;
        for (const link of found) {
          console.log(
            `${robot.slug}: ${link.url} (${link.maker}, in ${link.foundIn}; commercial use ${robot.commercialUse}${robot.localOnly ? "; local test robot" : ""})`,
          );
        }
      } else if (files.some((f) => /pcbway|elecrow/i.test(f.text))) {
        // Named without a project page (a sponsor line, an order guide):
        // an admin may look for the creator's own project by hand.
        mentions.push(robot.slug);
      }
      if (!apply) return;
      const stored = readOrderLinks(robot.orderLinks);
      const next = mergeOrderLinks(stored, found);
      const key = (links: OrderLink[]) =>
        JSON.stringify(
          links.map((l) => [l.url, l.source, l.foundIn, !!l.refused]),
        );
      if (key(next) === key(stored)) return;
      await prisma.robot.update({
        where: { id: robot.id },
        data: {
          orderLinks:
            next.length > 0
              ? (next as unknown as PrismaTypes.InputJsonValue)
              : Prisma.DbNull,
        },
      });
      counts.written++;
    };

    for (let i = 0; i < robots.length; i += PARALLEL) {
      await Promise.all(robots.slice(i, i + PARALLEL).map(scan));
    }

    console.log(
      [
        `${counts.robots} published robot(s): ${counts.readmes} README(s) and ${counts.robotYamls} robot.yaml file(s) read at the pinned commit.`,
        `${counts.links} project link(s) found on ${counts.withLinks} robot(s); ${counts.shown} of those robots allow commercial use (button shown).`,
        `Skipped: ${counts.forks} fork(s), ${counts.notGitHub} not on GitHub; ${counts.unreadable} README(s) unreadable.`,
        apply
          ? `${counts.written} robot(s) updated.`
          : "Dry run: nothing written (use --apply to write).",
      ].join("\n"),
    );
    for (const line of unreadable) console.log(`  unreadable: ${line}`);
    if (mentions.length > 0) {
      console.log(
        `${mentions.length} robot(s) name PCBWay or Elecrow without a project page (to check by hand): ${mentions.sort().join(", ")}`,
      );
    }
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
