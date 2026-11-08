import "server-only";
import { db } from "@/lib/db";
import { type Credit, creditsFor } from "@/lib/suggestions/store";
import { type ShopLinks, shopLinksSummary } from "./shop-links";

// What the "Before you build" card reads besides the robot itself (track
// A, B12): the weekly link check's results for its shop links, and when
// its facts were read, and the corrections accepted from its readers
// ("Suggest a correction", credited in "Licence and credits"). Plain
// queries, no connection(): robot pages are ready copies (lessons:
// ready-copy pages never call connection()).

export interface BeforeYouBuildData {
  shopLinks: ShopLinks | null;
  reading: { commit: string; readAt: Date } | null;
  credits: Credit[];
}

export async function beforeYouBuildData(
  robotId: string,
  shopUrls: Array<string | null>,
): Promise<BeforeYouBuildData> {
  const urls = [...new Set(shopUrls.filter((u): u is string => !!u))];
  const [checks, reading, credits] = await Promise.all([
    urls.length > 0
      ? db.linkCheck.findMany({
          where: { url: { in: urls } },
          select: { url: true, lastResult: true, lastCheckedAt: true },
        })
      : Promise.resolve([]),
    db.robotReading.findUnique({
      where: { robotId },
      select: { commit: true, readAt: true },
    }),
    creditsFor(db, robotId),
  ]);
  return { shopLinks: shopLinksSummary(urls, checks), reading, credits };
}
