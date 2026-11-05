import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { GitHubReader } from "@/lib/github";
import {
  mergeSensors,
  readSensors,
  type SensorTag,
  type StoredSensor,
  shownSensorTags,
} from "./sensors";
import { publicRobots } from "./visibility";

// Sensor tags on the robots (item 22.17): read from each published GitHub
// robot's part names and README at its pinned commit (`npm run
// robots:sensors`), kept with the admins' answers; the admins' list on
// /admin/sensors, 20 at a time, the most likely first.

const README_BYTES = 400_000;
const json = (v: unknown) => v as Prisma.InputJsonValue;
/** JSON with its keys sorted: PostgreSQL's jsonb keeps its own key order. */
const stable = (v: unknown) =>
  JSON.stringify(v, (_key, x) =>
    x && typeof x === "object" && !Array.isArray(x)
      ? Object.fromEntries(
          Object.entries(x).sort(([a], [b]) => a.localeCompare(b)),
        )
      : x,
  );

export interface StoreResult {
  robots: number;
  changed: number;
  readmesFailed: number;
  lines: string[];
}

export async function storeSensors(
  db: PrismaClient,
  reader: GitHubReader,
  options: { apply: boolean; slugs?: string[] },
): Promise<StoreResult> {
  const robots = await db.robot.findMany({
    where: {
      status: "PUBLISHED",
      sourcePlatform: "GITHUB",
      ...(options.slugs && { slug: { in: options.slugs } }),
    },
    select: {
      id: true,
      slug: true,
      sourceRepo: true,
      sourceRef: true,
      readmeFacts: true,
      sensors: true,
      sensorTags: true,
      bomItems: { select: { name: true } },
    },
    orderBy: { slug: "asc" },
  });
  const result: StoreResult = {
    robots: robots.length,
    changed: 0,
    readmesFailed: 0,
    lines: [],
  };
  for (const r of robots) {
    const path = (r.readmeFacts as { readme?: { path?: string } | null } | null)
      ?.readme?.path;
    const repo = r.sourceRepo.match(/github\.com\/([^/]+)\/([^/]+)/);
    let readme: string | null = null;
    if (path && repo && r.sourceRef) {
      try {
        readme = new TextDecoder().decode(
          await reader.file(repo[1], repo[2], r.sourceRef, path, README_BYTES),
        );
      } catch {
        result.readmesFailed++;
      }
    }
    const stored = mergeSensors(
      readSensors({ partNames: r.bomItems.map((i) => i.name), readme }),
      r.sensors as StoredSensor[] | null,
    );
    const tags = shownSensorTags(stored);
    const same =
      stable(stored) === stable(r.sensors ?? []) &&
      tags.join() === r.sensorTags.join();
    if (same) continue;
    result.changed++;
    result.lines.push(
      `${options.apply ? "WROTE" : "WOULD"} ${r.slug}: shown ${tags.join(", ") || "none"}; to check ${stored.filter((s) => !s.sure && !s.decision).length}`,
    );
    if (options.apply) {
      await db.robot.update({
        where: { id: r.id },
        data: { sensors: json(stored), sensorTags: tags },
      });
    }
  }
  return result;
}

export interface PendingSensor extends StoredSensor {
  slug: string;
  name: string;
}

export const CHECKS_PER_PAGE = 20;

/** The findings waiting for an admin, most likely first. */
export async function pendingSensors(
  db: PrismaClient,
): Promise<PendingSensor[]> {
  const robots = await db.robot.findMany({
    where: publicRobots(),
    select: { slug: true, name: true, sensors: true },
  });
  return robots
    .flatMap((r) =>
      ((r.sensors as StoredSensor[] | null) ?? [])
        .filter((s) => !s.sure && !s.decision)
        .map((s) => ({ ...s, slug: r.slug, name: r.name })),
    )
    .sort(
      (a, b) =>
        b.rank - a.rank ||
        a.name.localeCompare(b.name) ||
        a.tag.localeCompare(b.tag),
    );
}

/** An admin's answer for one robot's tag: it shows, or never. */
export async function decideSensor(
  db: PrismaClient,
  input: {
    slug: string;
    tag: SensorTag;
    decision: "confirmed" | "rejected";
    by: string;
  },
  now = new Date(),
): Promise<boolean> {
  const robot = await db.robot.findUnique({
    where: { slug: input.slug },
    select: { id: true, sensors: true },
  });
  const stored = (robot?.sensors as StoredSensor[] | null) ?? [];
  if (!robot || !stored.some((s) => s.tag === input.tag)) return false;
  const next = stored.map((s) =>
    s.tag === input.tag
      ? { ...s, decision: input.decision, by: input.by, at: now.toISOString() }
      : s,
  );
  await db.robot.update({
    where: { id: robot.id },
    data: { sensors: json(next), sensorTags: shownSensorTags(next) },
  });
  return true;
}
