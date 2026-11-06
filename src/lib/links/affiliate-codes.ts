import type { PrismaClient } from "@/generated/prisma/client";
import type { CodeKind, ShopCode } from "./affiliate";

// The shops' codes for Robotheca, as the owner sets them on
// /admin/affiliates (AffiliateCode). Empty ones are kept and read as off
// (affiliate.ts isSet).

/** Every shop code on record, set or not. */
export async function loadShopCodes(db: PrismaClient): Promise<ShopCode[]> {
  const rows = await db.affiliateCode.findMany({ orderBy: { shop: "asc" } });
  return rows.map((r) => ({
    shop: r.shop,
    hosts: r.hosts,
    kind: (r.kind === "wrap" ? "wrap" : "param") as CodeKind,
    param: r.param,
    value: r.value,
    template: r.template,
  }));
}

/**
 * The codes a robot's parts list may get: none when its licence does not
 * allow commercial use (Robotheca earns nothing from a non-commercial
 * design's list, as it offers no buy action for one, CLAUDE.md). A
 * creator's own codes are kept on every robot (affiliate.ts).
 */
export function codesForRobot(
  codes: ShopCode[],
  robot: { commercialUse: string },
): ShopCode[] {
  return robot.commercialUse === "YES" ? codes : [];
}
