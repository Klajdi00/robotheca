import "server-only";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { freshCache } from "@/lib/data/fresh-cache";
import { getPhotoVideos } from "@/lib/data/photo-videos";
import { testMode } from "@/lib/test-mode";
import { withFolders } from "@/lib/robots/folder-store";
import { photoOf } from "@/lib/robots/photos";
import { shopLink, shopName } from "@/lib/bom/shop";
import { shownLink } from "@/lib/links/affiliate";
import { codesForRobot, loadShopCodes } from "@/lib/links/affiliate-codes";
import { listModelNumbers } from "@/lib/parts/model-number";
import { partCatalogue, type RobotParts } from "@/lib/parts/match";
import { readOwned } from "@/lib/parts/owned";
import { robotTools } from "@/lib/parts/tools";
import { publicRobots } from "@/lib/robots/visibility";

// "What can I build with my parts?": the parts lists of public robots, read
// for model numbers. Only robots with at least one model number are in the
// index; the others can't be matched.

export interface PartsIndex {
  robots: RobotParts[];
  catalogue: Array<{ key: string; label: string; robots: number }>;
  /** Public robots with a parts list (matched or not). */
  withPartsList: number;
}

export async function getPartsIndex(): Promise<PartsIndex> {
  await connection();
  return testMode() ? loadPartsIndex() : partsIndex.get();
}

// Kept between requests (the owner's capacity fix, 2026-10-28: every parts
// list was read on every view of /parts): read again when a public robot
// is added, removed or saved, and at least every minute. Not in test mode:
// browser tests change rows with SQL.
const partsIndex = freshCache({
  version: async () => {
    const all = await db.robot.aggregate({
      where: publicRobots(),
      _count: { _all: true },
      _max: { updatedAt: true },
    });
    return `${all._count._all}|${all._max.updatedAt?.toISOString() ?? ""}`;
  },
  load: loadPartsIndex,
  maxAgeMs: 60_000,
});

async function loadPartsIndex(): Promise<PartsIndex> {
  const videos = await getPhotoVideos();
  // Robotheca's shop codes, as on robot pages (src/lib/links/affiliate.ts).
  const codes = await loadShopCodes(db);
  const found = await db.robot.findMany({
    where: publicRobots({ bomItems: { some: {} } }),
    select: {
      id: true,
      slug: true,
      name: true,
      files: true,
      sourceRepo: true,
      sourceRef: true,
      sourceOwner: true,
      hardwareLicense: true,
      commercialUse: true,
      previewOptOut: true,
      addedVia: true,
      tools: true,
      bomItems: {
        orderBy: { position: "asc" },
        select: {
          position: true,
          name: true,
          quantity: true,
          unitPrice: true,
          currency: true,
          supplier: true,
          supplierUrl: true,
          euSupplierUrl: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });
  // A robot in a folder takes the photo choices written for it (listKey).
  const rows = await withFolders(db, found);
  const robots: RobotParts[] = [];
  for (const r of rows) {
    const models = listModelNumbers(r.bomItems.map((b) => b.name));
    const lines = r.bomItems.flatMap((b, i) => {
      const model = models[i];
      if (!model) return [];
      // The link the robot page shows: the EU shop first, named from the
      // link itself (src/lib/bom/shop.ts), as Robotheca shows shop links.
      const raw = shopLink(b);
      const shown = raw ? shownLink(raw, codesForRobot(codes, r)) : null;
      const supplierUrl = shown?.href ?? null;
      return [
        {
          position: b.position,
          name: b.name,
          quantity: b.quantity,
          unitPrice: b.unitPrice,
          currency: b.currency,
          supplier: supplierUrl
            ? shopName(supplierUrl, b.supplier)
            : b.supplier,
          supplierUrl,
          ours: shown?.ours ?? false,
          key: model.key,
          label: model.label,
        },
      ];
    });
    if (lines.length === 0) continue;
    const photo = photoOf(r);
    const { required, other } = robotTools(r.tools);
    robots.push({
      slug: r.slug,
      name: r.name,
      image: photo && {
        src: photo.src,
        alt: photo.alt,
        video: videos.get(photo.src),
        render: photo.render,
      },
      lines,
      generic: r.bomItems.length - lines.length,
      tools: required,
      otherTools: other,
    });
  }
  return {
    robots,
    catalogue: partCatalogue(robots),
    withPartsList: rows.length,
  };
}

/** The parts and tools the signed-in person saved, or null. */
export async function getOwnedParts(userId: string) {
  const row = await db.ownedParts.findUnique({ where: { userId } });
  return row ? readOwned({ parts: row.parts, tools: row.tools }) : null;
}
