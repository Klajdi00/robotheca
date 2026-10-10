import type { PrismaClient } from "@/generated/prisma/client";

// A creator asked us not to store a 3D preview of their robot (or allows it
// again). Database only; the viewer then uses the original files on GitHub.

export const OPT_OUT_NOTE = "The creator asked us not to store a preview.";

export async function setPreviewOptOut(
  prisma: PrismaClient,
  slug: string,
  optOut: boolean,
): Promise<{ name: string } | null> {
  const robot = await prisma.robot.findUnique({
    where: { slug },
    select: { id: true, name: true },
  });
  if (!robot) return null;
  await prisma.$transaction([
    prisma.robot.update({
      where: { id: robot.id },
      data: { previewOptOut: optOut },
    }),
    // Opting out deletes the stored preview now; allowing it again waits for
    // the next seed or import to rebuild it.
    ...(optOut
      ? [
          prisma.robotModel.updateMany({
            where: { robotId: robot.id },
            data: {
              previewGlb: null,
              previewBytes: null,
              previewTriangles: null,
              converterVersion: null,
              convertedAt: null,
              previewNote: OPT_OUT_NOTE,
            },
          }),
        ]
      : []),
  ]);
  return { name: robot.name };
}

/**
 * A creator asked us not to show their guide or its English translation
 * (or allows it again). Database only; opting out deletes the translations
 * now, allowing it again waits for the worker to translate the guide.
 */
export async function setGuideOptOut(
  prisma: PrismaClient,
  slug: string,
  optOut: boolean,
): Promise<{ id: string; name: string } | null> {
  const robot = await prisma.robot.findUnique({
    where: { slug },
    select: { id: true, name: true },
  });
  if (!robot) return null;
  await prisma.$transaction([
    prisma.robot.update({
      where: { id: robot.id },
      data: { guideOptOut: optOut },
    }),
    ...(optOut
      ? [prisma.translation.deleteMany({ where: { robotId: robot.id } })]
      : []),
  ]);
  return robot;
}
