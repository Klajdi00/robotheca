import "server-only";
import { db } from "@/lib/db";
import { commercialUseWords } from "@/components/robots/license-notes";
import { getRobotPage } from "@/lib/data/robots";
import { idCard, type IdCard } from "@/lib/robots/id-card";
import { labelFacts, scoreLabel } from "@/lib/score/buildability";
import { siteUrl } from "@/lib/site";

// The Robot ID card's front for one robot (track C, brief 4): the one
// loader the robot page's card and its share image both read, so the two
// always say the same. Plain queries, no connection(): robot pages and
// their share images are ready copies.

export interface LoadedIdCard {
  card: IdCard;
  /** https://robotheca.org/robots/<slug>: the QR code's address. */
  url: string;
  /** The photo's address, only when its licence allows it. */
  photoSrc: string | null;
  /** No photo shown because its licence keeps it on GitHub. */
  photoWithheld: boolean;
}

export async function getIdCard(slug: string): Promise<LoadedIdCard | null> {
  const data = await getRobotPage(slug);
  if (!data) return null;
  const { robot, cost, photo } = data;
  const reading = await db.robotReading.findUnique({
    where: { robotId: robot.id },
    select: { commit: true, readAt: true },
  });
  const card = idCard({
    slug: robot.slug,
    name: robot.name,
    summary: robot.summary,
    category: robot.category,
    difficulty: robot.difficulty,
    rbtNumber: robot.rbtNumber,
    specs: robot.specs as Record<string, unknown> | null,
    sensorTags: robot.sensorTags,
    handsOnHours: robot.handsOnHours,
    printHours: robot.printHours,
    cost,
    hardwareLicense: robot.hardwareLicense,
    softwareLicense: robot.softwareLicense,
    commercialUse: robot.commercialUse,
    // The same words as the page's facts (the owner, 2026-11-11: Otto).
    commercialUseWords: commercialUseWords(robot),
    sourceRef: robot.sourceRef,
    buildability: data.buildability,
    scoreLabel: data.buildability
      ? scoreLabel(data.buildability.total, {
          ...labelFacts(robot),
          noCost: cost === null,
          noBuildPhoto: data.noBuildPhoto,
        })
      : null,
    // The seal dates the reading at the pinned commit, never another one.
    readAt:
      reading && reading.commit === robot.sourceRef ? reading.readAt : null,
    photo: photo ? { src: photo.src, render: photo.render } : null,
  });
  return {
    card,
    url: `${siteUrl}/robots/${robot.slug}`,
    photoSrc: photo?.src ?? null,
    photoWithheld: data.photoWithheld,
  };
}
