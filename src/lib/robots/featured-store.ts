import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { type VideoRef, videoRef } from "@/lib/media/video-ref";
import { frameworkName } from "./frameworks";
import {
  type Eligibility,
  type FeaturedPhotoFacts,
  type FeaturedRobotFacts,
  featuredEligibility,
  featuredThisWeek,
  MAX_FEATURED,
  robotEligibility,
} from "./featured";
import { imageSize } from "./image-size";
import { fileUrl, rawUrl } from "./links";
import { photoLicense } from "./photo-licenses";
import { isPhotoPath, notAPhoto } from "./photos";
import type { TreeEntry } from "./repo-files";

// The featured robots in the database (src/lib/robots/featured.ts for the
// rules): the admin page's list, the home page's card for this week, and
// the admin's saves. Every save and every showing checks the rules again.

const ROBOT_FACTS = {
  id: true,
  slug: true,
  name: true,
  summary: true,
  labels: true,
  status: true,
  localOnly: true,
  sourcePlatform: true,
  sourceRepo: true,
  sourceRef: true,
  sourceOwner: true,
  hardwareLicense: true,
  softwareLicense: true,
  commercialUse: true,
  previewOptOut: true,
  repoTree: true,
  files: true,
  software: true,
  _count: { select: { bomItems: true, buildSteps: true } },
} satisfies Prisma.RobotSelect;

type RobotRow = Prisma.RobotGetPayload<{ select: typeof ROBOT_FACTS }>;

function facts(robot: RobotRow): FeaturedRobotFacts {
  return {
    ...robot,
    bomItems: robot._count.bomItems,
    buildSteps: robot._count.buildSteps,
  };
}

export interface FeaturedPick {
  id: string;
  position: number;
  robot: { id: string; slug: string; name: string };
  photo: FeaturedPhotoFacts & { licenseSource: string };
  weaponNote: string | null;
  confirmedAt: Date;
  /** The rules, checked now. */
  eligibility: Eligibility;
}

/** The picks in their order, each with the rules checked now. */
export async function featuredPicks(db: PrismaClient): Promise<FeaturedPick[]> {
  const rows = await db.featuredRobot.findMany({
    orderBy: { position: "asc" },
    include: { robot: { select: ROBOT_FACTS } },
  });
  return rows.map((row) => {
    const photo = {
      path: row.photoPath,
      ref: row.photoRef,
      width: row.photoWidth,
      height: row.photoHeight,
      alt: row.photoAlt,
      license: row.photoLicense,
    };
    return {
      id: row.id,
      position: row.position,
      robot: { id: row.robot.id, slug: row.robot.slug, name: row.robot.name },
      photo: { ...photo, licenseSource: row.photoLicenseSource },
      weaponNote: row.weaponNote,
      confirmedAt: row.notWeaponAt,
      eligibility: featuredEligibility(facts(row.robot), photo),
    };
  });
}

/** What the home page's card shows (cost and tags come from its summary). */
export interface FeaturedCard {
  slug: string;
  name: string;
  creator: string | null;
  framework: string | null;
  hardwareLicense: string;
  softwareLicense: string;
  photo: {
    src: string;
    width: number;
    height: number;
    alt: string;
    license: string;
    fileUrl: string;
    /** An animated GIF's looping video (capacity fix 4). */
    video?: VideoRef;
  };
}

/**
 * This week's featured robot: the picks that still pass every rule take
 * turns, a new one each Monday (UTC). Null when none is picked or passes.
 */
export async function featuredCard(
  db: PrismaClient,
  now: Date,
): Promise<FeaturedCard | null> {
  const rows = await db.featuredRobot.findMany({
    orderBy: { position: "asc" },
    include: { robot: { select: ROBOT_FACTS } },
  });
  const passing = rows.filter(
    (row) =>
      featuredEligibility(facts(row.robot), {
        path: row.photoPath,
        ref: row.photoRef,
        width: row.photoWidth,
        height: row.photoHeight,
        alt: row.photoAlt,
        license: row.photoLicense,
      }).ok,
  );
  const row = featuredThisWeek(passing, now);
  if (!row) return null;
  const src = rawUrl(row.robot, row.photoPath);
  if (!src) return null;
  const software = row.robot.software as { framework?: string } | null;
  const video = await db.photoVideo.findFirst({
    where: { src, outcome: "VIDEO", hash: { not: null } },
    select: { hash: true, loop: true },
  });
  return {
    slug: row.robot.slug,
    name: row.robot.name,
    creator: row.robot.sourceOwner,
    framework: frameworkName(software?.framework),
    hardwareLicense: row.robot.hardwareLicense,
    softwareLicense: row.robot.softwareLicense,
    photo: {
      src,
      width: row.photoWidth,
      height: row.photoHeight,
      alt: row.photoAlt,
      license: row.photoLicense,
      fileUrl: fileUrl(row.robot, row.photoPath),
      ...(video && { video: videoRef(video.hash!, video.loop) }),
    },
  };
}

/** A robot the admin looks at before picking it. */
export interface FeaturedCandidate {
  id: string;
  slug: string;
  name: string;
  sourceRef: string;
  eligibility: Eligibility;
  /** The repository's photos, the robot's own photo first. */
  photos: Array<{
    path: string;
    src: string | null;
    /** Its name says it may not be a photo of the robot. */
    doubtful: boolean;
    license: string;
    licenseSource: string;
  }>;
  alreadyPicked: boolean;
}

const MAX_PHOTO_CHOICES = 24;

/** A robot by its slug, with the rules about it and its photos. */
export async function featuredCandidate(
  db: PrismaClient,
  slug: string,
): Promise<FeaturedCandidate | null> {
  const robot = await db.robot.findUnique({
    where: { slug },
    select: { ...ROBOT_FACTS, featured: { select: { id: true } } },
  });
  if (!robot) return null;
  const tree = Array.isArray(robot.repoTree)
    ? (robot.repoTree as TreeEntry[])
    : [];
  const own = (robot.files as { images?: string[] } | null)?.images?.[0];
  const paths = tree
    .map(([path]) => path)
    .filter((path) => isPhotoPath(path) && !/\.gif$/i.test(path));
  paths.sort(
    (a, b) =>
      Number(b === own) - Number(a === own) ||
      Number(notAPhoto(a)) - Number(notAPhoto(b)) ||
      a.localeCompare(b),
  );
  const allowed = robotEligibility(facts(robot)).reasons.length === 0;
  return {
    id: robot.id,
    slug: robot.slug,
    name: robot.name,
    sourceRef: robot.sourceRef,
    eligibility: robotEligibility(facts(robot)),
    photos: paths.slice(0, MAX_PHOTO_CHOICES).map((path) => {
      const license = photoLicense(robot, path);
      return {
        path,
        // A thumbnail only when Robotheca may show the robot's photos.
        src: allowed ? rawUrl(robot, path) : null,
        doubtful: notAPhoto(path),
        license: license.license,
        licenseSource: license.source,
      };
    }),
    alreadyPicked: robot.featured !== null,
  };
}

/** The first bytes of a photo, enough for its size (JPEG, PNG, WebP). */
export async function readPhotoSize(
  url: string,
): Promise<{ width: number; height: number } | null> {
  const response = await fetch(url, {
    headers: { Range: "bytes=0-524287" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) return null;
  const size = imageSize(new Uint8Array(await response.arrayBuffer()));
  return size && { width: size.width, height: size.height };
}

export interface FeaturedInput {
  slug: string;
  photoPath: string;
  photoAlt: string;
  photoLicense: string;
  photoLicenseSource: string;
  notWeapon: boolean;
  weaponNote: string;
}

export type SaveOutcome = { ok: true } | { ok: false; reasons: string[] };

/** The admin picks a robot: every rule, then the next free slot. */
export async function saveFeatured(
  db: PrismaClient,
  input: FeaturedInput,
  userId: string,
  deps: { readSize: typeof readPhotoSize } = { readSize: readPhotoSize },
  now = new Date(),
): Promise<SaveOutcome> {
  const robot = await db.robot.findUnique({
    where: { slug: input.slug },
    select: { ...ROBOT_FACTS, featured: { select: { id: true } } },
  });
  if (!robot) return { ok: false, reasons: ["No robot has this address."] };
  if (robot.featured) {
    return { ok: false, reasons: ["This robot is already featured."] };
  }
  const reasons: string[] = [];
  if (!input.notWeapon) {
    reasons.push(
      "Confirm that the robot is not designed to injure people or to fight.",
    );
  }
  const own = robotEligibility(facts(robot));
  if (own.warnings.length > 0 && input.weaponNote.trim().length < 10) {
    reasons.push(
      "A word in its name or description asks for a look: write in the note why it is not a weapon.",
    );
  }
  const src = rawUrl(robot, input.photoPath);
  const size =
    src && isPhotoPath(input.photoPath) ? await deps.readSize(src) : null;
  const photo: FeaturedPhotoFacts = {
    path: input.photoPath,
    ref: robot.sourceRef,
    width: size?.width ?? 0,
    height: size?.height ?? 0,
    alt: input.photoAlt,
    license: input.photoLicense,
  };
  reasons.push(...featuredEligibility(facts(robot), photo).reasons);
  if (!input.photoLicenseSource.trim()) {
    reasons.push("Say where the photo's license was read.");
  }
  const taken = await db.featuredRobot.findMany({ select: { position: true } });
  const free = [1, 2, 3].find((p) => !taken.some((t) => t.position === p));
  if (taken.length >= MAX_FEATURED || free === undefined) {
    reasons.push(`Up to ${MAX_FEATURED} robots: remove one first.`);
  }
  if (reasons.length > 0) return { ok: false, reasons };
  await db.featuredRobot.create({
    data: {
      robotId: robot.id,
      position: free!,
      photoPath: photo.path,
      photoRef: photo.ref,
      photoWidth: photo.width,
      photoHeight: photo.height,
      photoAlt: photo.alt.trim(),
      photoLicense: photo.license.trim(),
      photoLicenseSource: input.photoLicenseSource.trim(),
      notWeaponById: userId,
      notWeaponAt: now,
      weaponNote: input.weaponNote.trim() || null,
    },
  });
  return { ok: true };
}

/** One slot up or down: the two swap, through a slot no one uses. */
export async function moveFeatured(
  db: PrismaClient,
  id: string,
  direction: "up" | "down",
): Promise<void> {
  await db.$transaction(async (tx) => {
    const rows = await tx.featuredRobot.findMany({
      orderBy: { position: "asc" },
      select: { id: true, position: true },
    });
    const i = rows.findIndex((r) => r.id === id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= rows.length) return;
    const [a, b] = [rows[i], rows[j]];
    await tx.featuredRobot.update({
      where: { id: a.id },
      data: { position: 0 },
    });
    await tx.featuredRobot.update({
      where: { id: b.id },
      data: { position: a.position },
    });
    await tx.featuredRobot.update({
      where: { id: a.id },
      data: { position: b.position },
    });
  });
}

/** A pick removed; the others close the gap, in the same order. */
export async function removeFeatured(
  db: PrismaClient,
  id: string,
): Promise<void> {
  await db.$transaction(async (tx) => {
    await tx.featuredRobot.deleteMany({ where: { id } });
    const rest = await tx.featuredRobot.findMany({
      orderBy: { position: "asc" },
      select: { id: true, position: true },
    });
    for (const [i, row] of rest.entries()) {
      if (row.position !== i + 1) {
        await tx.featuredRobot.update({
          where: { id: row.id },
          data: { position: i + 1 },
        });
      }
    }
  });
}
