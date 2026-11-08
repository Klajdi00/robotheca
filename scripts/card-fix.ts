// Usage: npm run robots:card-fix -- <decisions.json> [--apply]
// Facts added by hand to robots Robotheca added (suggestions), each read in
// the creator's own files (docs/cards/): links (a parts list or CAD kept
// elsewhere, code in another repository), the framework the README names,
// a hardware license the creator states (with the commercial use it
// means), the software's own licence file in another repository
// (src/lib/robots/software-elsewhere.ts), or hiding a robot (draft, never
// deleted). The owner decides each
// file (item 17, 2026-10-30). Dry run by default: prints what would change.
// With --apply it writes the robot (its columns and robot.yaml) and its
// published import's draft, so a re-publish keeps the choice, then scores
// it again. Robots are matched by repository, never by slug alone
// (lessons.md); robots their creator or the seed added are refused.

import { readFile } from "node:fs/promises";
import "dotenv/config";
import type { Prisma } from "../src/generated/prisma/client";
import {
  EXTERNAL_LINK_TYPES,
  generateRobotYaml,
  parseRobotYaml,
  type RobotYaml,
} from "../src/lib/robot-yaml";

type Link = NonNullable<RobotYaml["external_links"]>[number];

interface Decision {
  slug: string;
  repo: string;
  add_links?: Link[];
  framework?: string;
  hardware_license?: string;
  /** The software's own licence file, in another repository (software-elsewhere.ts). */
  software_license?: string;
  commercial_use?: { value: "YES" | "NO" | "UNKNOWN"; note: string };
  hide?: boolean;
  why: string;
}

const json = (value: unknown) => value as Prisma.InputJsonValue;
const same = (a: string, b: string) =>
  a.toLowerCase().replace(/\/$/, "") === b.toLowerCase().replace(/\/$/, "");

/** The card with the decision's facts: links added once, never removed. */
function withFacts<T extends Partial<RobotYaml>>(card: T, d: Decision): T {
  const links = [...(card.external_links ?? [])];
  for (const link of d.add_links ?? []) {
    if (!links.some((l) => same(l.url, link.url))) links.push(link);
  }
  return {
    ...card,
    ...(d.add_links?.length && { external_links: links }),
    ...(d.framework && {
      software: { ...(card.software ?? {}), framework: d.framework },
    }),
    ...((d.hardware_license || d.software_license) &&
      card.license && {
        license: {
          ...card.license,
          ...(d.hardware_license && { hardware: d.hardware_license }),
          ...(d.software_license && { software: d.software_license }),
        },
      }),
  };
}

async function main() {
  const file = process.argv[2];
  const apply = process.argv.includes("--apply");
  if (!file || file.startsWith("--")) {
    console.error(
      "Usage: npm run robots:card-fix -- <decisions.json> [--apply]",
    );
    return 2;
  }
  const { changes } = JSON.parse(await readFile(file, "utf8")) as {
    changes: Decision[];
  };
  const { prisma } = await import("../src/lib/prisma-client");
  const { refreshBuildability } = await import("../src/lib/score/store");
  try {
    let changed = 0;
    let refused = 0;
    for (const d of changes) {
      const refuse = (why: string) => {
        refused++;
        console.error(`REFUSED  ${d.slug}: ${why}`);
      };
      if (
        (d.add_links ?? []).some(
          (l) =>
            // Robotheca's files are 0.1: no 1.0 link types (code, dataset).
            !(EXTERNAL_LINK_TYPES as readonly string[]).includes(l.type) ||
            !/^https?:\/\//.test(l.url),
        )
      ) {
        refuse("a link with an unknown type or address");
        continue;
      }
      const robot = await prisma.robot.findUnique({
        where: { slug: d.slug },
        select: {
          id: true,
          slug: true,
          status: true,
          addedVia: true,
          localOnly: true,
          sourceRepo: true,
          robotYaml: true,
          externalLinks: true,
          software: true,
          hardwareLicense: true,
          softwareLicense: true,
          commercialUse: true,
          importJobs: {
            where: { status: "PUBLISHED" },
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { id: true, prefill: true },
          },
        },
      });
      if (!robot || robot.status !== "PUBLISHED" || robot.localOnly) {
        refuse("not a published robot");
        continue;
      }
      if (!same(robot.sourceRepo, d.repo)) {
        refuse(`its repository is ${robot.sourceRepo}, not ${d.repo}`);
        continue;
      }
      if (robot.addedVia !== "SUGGESTION") {
        refuse("added by its creator or the seed: their card stands");
        continue;
      }
      const parsed = parseRobotYaml(robot.robotYaml);
      if (!parsed.ok) {
        refuse("its stored robot.yaml does not parse");
        continue;
      }
      const card = withFacts(parsed.robot, d);
      const what = [
        ...(d.add_links ?? []).map((l) => `+${l.type} ${l.url}`),
        d.framework && `framework ${d.framework}`,
        d.hardware_license &&
          `hardware ${robot.hardwareLicense} → ${d.hardware_license}`,
        d.software_license &&
          `software ${robot.softwareLicense} → ${d.software_license}`,
        d.commercial_use &&
          `commercial use ${robot.commercialUse} → ${d.commercial_use.value}`,
        d.hide && "hidden (draft)",
      ].filter(Boolean);
      changed++;
      console.log(
        `${apply ? "CHANGED" : "WOULD   "} ${d.slug}: ${what.join("; ")} (${d.why})`,
      );
      if (!apply) continue;
      const job = robot.importJobs[0];
      await prisma.$transaction([
        prisma.robot.update({
          where: { id: robot.id },
          data: {
            robotYaml: generateRobotYaml(card),
            ...(d.add_links?.length && {
              externalLinks: json(card.external_links),
            }),
            ...(d.framework && { software: json(card.software) }),
            ...(d.hardware_license && { hardwareLicense: d.hardware_license }),
            ...(d.software_license && { softwareLicense: d.software_license }),
            ...(d.commercial_use && {
              commercialUse: d.commercial_use.value,
              commercialUseOverride: d.commercial_use.value,
              commercialUseNote: d.commercial_use.note,
            }),
            ...(d.hide && { status: "DRAFT" as const }),
          },
        }),
        ...(job?.prefill
          ? [
              prisma.importJob.update({
                where: { id: job.id },
                data: {
                  prefill: json(
                    withFacts(job.prefill as Partial<RobotYaml>, d),
                  ),
                },
              }),
            ]
          : []),
      ]);
      if (!d.hide) await refreshBuildability(prisma, robot.id);
    }
    console.log(
      `${changed} ${apply ? "changed" : "to change"}, ${refused} refused.` +
        (apply ? "" : " Dry run: nothing written (add --apply)."),
    );
    return refused > 0 ? 1 : 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
