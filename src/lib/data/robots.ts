import type { Prisma } from "@/generated/prisma/client";
import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { freshCache } from "@/lib/data/fresh-cache";
import { getPhotoVideos, withVideo } from "@/lib/data/photo-videos";
import { testMode } from "@/lib/test-mode";
import type { EurRates } from "@/lib/money/ecb";
import { toEur } from "@/lib/money/ecb";
import { getEurRates } from "@/lib/money/rates";
import { classifyLicense } from "@/lib/licenses";
import type { RobotYaml } from "@/lib/robot-yaml";
import { aiEvidence, aiFiles, withAiLabel } from "@/lib/robots/ai";
import { basedOnFor } from "@/lib/robots/based-on";
import type { DisplayedCost } from "@/lib/robots/cost";
import type { RobotSummary } from "@/lib/robots/explore";
import {
  checkedBuildPhoto,
  hasBuildPhoto,
  photoOf,
  photoWithheld,
} from "@/lib/robots/photos";
import { PLATFORM_NAMES } from "@/lib/robots/listing";
import { robotCost } from "@/lib/robots/cost-corrections";
import { recentSnapshots, starGains } from "@/lib/robots/repo-stats";
import { publicSoftware, toRobotLink } from "@/lib/software/public";
import type { StoredAbout } from "@/lib/describe/job";
import type { TranslatedSection } from "@/lib/describe/translate";
import { guideFiles, mainGuide } from "@/lib/robots/guide";
import { PUBLISHED_GUIDE, toPublishedGuide } from "@/lib/guides/review";
import { translationCredit } from "@/lib/robots/translation-credit";
import {
  type GuideRights,
  guideHidden,
  guideReuseAllowed,
  guideShown,
  guideTranslatedFrom,
} from "@/lib/robots/guide-rights";
import type { TreeEntry } from "@/lib/robots/repo-files";
import { partsListDocument } from "@/lib/score/facts";
import {
  codeFolders,
  codeLanguages,
  electronicsFiles,
  isCablePart,
} from "@/lib/robots/software";
import { listedRobots, publicRobots } from "@/lib/robots/visibility";
import { type ModelFile, previewAllowed } from "@/lib/model/plan";
import { stlPartsCount } from "@/lib/score/facts";
import { stepViewNote, viewerModel } from "@/lib/model/viewer";
import { simulationPlan } from "@/lib/simulate/plan";
import { simReady, simulationFiles } from "@/lib/simulate/sim-ready";
import { hasPrintableParts, labelFacts } from "@/lib/score/buildability";
import type { StoredBuildability } from "@/lib/score/store";
import { codesForRobot, loadShopCodes } from "@/lib/links/affiliate-codes";
import { listKey, splitAddress } from "@/lib/robots/folder";
import {
  folderOf,
  publicSiblingsOf,
  withFolders,
} from "@/lib/robots/folder-store";

/** The buildability score, when it was measured at the pinned commit. */
function currentScore(robot: {
  sourceRef: string;
  buildability: unknown;
}): StoredBuildability | null {
  const stored = robot.buildability as StoredBuildability | null;
  return stored?.commitSha === robot.sourceRef ? stored : null;
}

// Read-only queries for the public pages. Rendered per request (connection())
// so builds never need a database; the robot page instead keeps a ready
// copy made on its first visit (generateStaticParams returns none).

const costLine = {
  quantity: true,
  unitPrice: true,
  totalPrice: true,
  currency: true,
  group: true,
  section: true,
  choice: true,
} as const;

type Summaries = { robots: RobotSummary[]; rates: EurRates | null };

/** Every public robot for lists; once per request (page and metadata). */
export const getRobotSummaries = cache(async (): Promise<Summaries> => {
  await connection();
  return testMode() ? loadRobotSummaries() : summaries.get();
});

/**
 * The same, for a page kept as a ready copy (revalidate, the owner's
 * capacity fix 3, 2026-10-28): connection() there would make the page fail
 * when it is made on its first visit (DYNAMIC_SERVER_USAGE).
 */
export const getRobotSummariesForCopy = cache(async (): Promise<Summaries> =>
  testMode() ? loadRobotSummaries() : summaries.get(),
);

/**
 * One robot's summary for its own page, listed or not (an unlisted
 * Thingiverse pilot page still shows its license line, 2026-11-05).
 */
export const getRobotSummaryForPage = cache(
  async (slug: string): Promise<RobotSummary | undefined> => {
    const { robots } = await getRobotSummariesForCopy();
    return (
      robots.find((r) => r.slug === slug) ??
      (await loadRobotSummaries({ slug })).robots[0]
    );
  },
);

// Kept between requests (src/lib/data/fresh-cache.ts): read again when a
// robot is added, removed or saved (its updatedAt) or the exchange rates
// change, and at least every minute. Not in test mode: browser tests change
// rows with SQL, which leaves updatedAt as it was.
const summaries = freshCache({
  version: async () => {
    const [robots, rates] = await Promise.all([
      db.robot.aggregate({ _count: { _all: true }, _max: { updatedAt: true } }),
      getEurRates(),
    ]);
    return [
      robots._count._all,
      robots._max.updatedAt?.toISOString() ?? "",
      rates?.date ?? "",
    ].join("|");
  },
  load: loadRobotSummaries,
  maxAgeMs: 60_000,
});

// The files of each robot that may show it works with AI (aiFiles, a few
// dozen at most), kept between loads of the robot list (2026-10-14): the
// whole file lists (thousands of entries per robot, a few megabytes in
// all) are read once, then only for robots changed since. A row's
// updatedAt moves whenever it is saved, its file list included. In test
// mode they are read every time: browser tests change file lists with SQL,
// which leaves updatedAt as it was.
const aiFilesKept = new Map<string, { key: string; files: TreeEntry[] }>();

async function aiFilesOf(
  rows: Array<{ id: string; sourceRef: string; updatedAt: Date }>,
): Promise<Map<string, TreeEntry[]>> {
  const key = (r: (typeof rows)[number]) =>
    `${r.sourceRef}|${r.updatedAt.toISOString()}`;
  const stale = testMode()
    ? rows
    : rows.filter((r) => aiFilesKept.get(r.id)?.key !== key(r));
  if (stale.length > 0) {
    const trees = await db.robot.findMany({
      where: publicRobots({ id: { in: stale.map((r) => r.id) } }),
      select: { id: true, repoTree: true },
    });
    const byId = new Map(trees.map((t) => [t.id, t.repoTree]));
    for (const r of stale) {
      const tree = (byId.get(r.id) as TreeEntry[] | null | undefined) ?? null;
      aiFilesKept.set(r.id, { key: key(r), files: aiFiles(tree) });
    }
  }
  const ids = new Set(rows.map((r) => r.id));
  for (const id of aiFilesKept.keys()) {
    if (!ids.has(id)) aiFilesKept.delete(id);
  }
  return new Map(rows.map((r) => [r.id, aiFilesKept.get(r.id)?.files ?? []]));
}

async function loadRobotSummaries(
  // Listed robots only: a Thingiverse pilot page is not (visibility.ts).
  where: Prisma.RobotWhereInput = listedRobots(),
): Promise<Summaries> {
  const now = new Date();
  const [rows, rates, snapshots, videos] = await Promise.all([
    db.robot.findMany({
      where: publicRobots(where),
      // Not the file list: thousands of entries per robot.
      omit: { repoTree: true, robotYaml: true },
      include: {
        bomItems: { select: costLine },
        translations: {
          select: { path: true, commitSha: true, fromLanguage: true },
        },
      },
      orderBy: { name: "asc" },
    }),
    getEurRates(),
    recentSnapshots(db, now),
    getPhotoVideos(),
  ]);
  const aiFilesById = await aiFilesOf(rows);
  const gains = starGains(snapshots, now);
  // Each robot's folder, when its repository holds several robots: the
  // lists kept by hand are matched with it (listKey, track A, 1.1).
  const withFolder = await withFolders(db, rows);

  const robots = withFolder.map((r): RobotSummary => {
    const cost = robotCost(r, r.bomItems);
    const photo = photoOf(r);
    const facts = labelFacts(r);
    const ai = aiEvidence({
      tree: aiFilesById.get(r.id) ?? null,
      software: r.software,
      aiModels: r.aiModels,
      about: r.about,
      labels: r.labels,
    });
    return {
      slug: r.slug,
      name: r.name,
      summary: r.summary,
      category: r.category,
      difficulty: r.difficulty,
      tools: r.tools,
      printable: hasPrintableParts(currentScore(r), r.tools),
      hasUrdf: Boolean((r.files as RobotYaml["files"] | null)?.urdf),
      commercialUse: r.commercialUse,
      cost,
      costEur: cost ? toEur(cost.amount, cost.currency, rates) : null,
      image: photo && {
        src: photo.src,
        alt: photo.alt,
        video: videos.get(photo.src),
        render: photo.render,
      },
      createdAt: r.createdAt,
      // "Works with AI" only with its proof (src/lib/robots/ai.ts).
      labels: withAiLabel(r.labels, ai),
      sensors: r.sensorTags,
      noLicense: facts.noLicense,
      noCost: cost === null,
      noBuildPhoto: !hasBuildPhoto(r),
      photoWithheld: photoWithheld(r),
      filesOn:
        r.sourcePlatform === "GITHUB" ? null : PLATFORM_NAMES[r.sourcePlatform],
      openSource: [
        classifyLicense(r.hardwareLicense),
        classifyLicense(r.softwareLicense),
      ].every((c) => c.reason === "allowed"),
      englishGuide: englishGuide(r),
      guideFrom: guideTranslatedFrom(r),
      buildability: currentScore(r)?.total ?? null,
      unfinished: facts.unfinished,
      origin: r.origin,
      repoCreatedAt: r.repoCreatedAt,
      starsThisWeek: gains.get(r.id) ?? null,
      sourceRepo: r.sourceRepo,
      creator: creatorOf(r.sourceOwner, r.sourceRepo),
    };
  });
  return { robots, rates };
}

/**
 * Whether a robot's guide (its root README, or an English one beside it)
 * reads in English, as written or translated for the pinned commit; null
 * until the worker has described the robot.
 */
/** A part page's entry ("…/repo", "…/repo#folder") as robots are matched. */
function partKey(entry: string): string {
  const { repository, folder } = splitAddress(entry);
  return listKey({
    sourceRepo: repository,
    folder: folder === "invalid" ? null : folder,
  }).toLowerCase();
}

function englishGuide(
  robot: GuideRights & {
    /** Its folder, when its repository holds several robots. */
    folder: string | null;
    about: unknown;
    sourceRef: string;
    translations: Array<{ path: string; commitSha: string }>;
  },
): boolean | null {
  const about = robot.about as StoredAbout | null;
  if (!about?.documents) return null;
  const main = mainGuide(about.documents, robot.folder);
  if (!main) return false;
  if (main.language === null) return true;
  return (
    guideShown(robot) &&
    robot.translations.some(
      (t) => t.path === main.path && t.commitSha === robot.sourceRef,
    )
  );
}

/**
 * Cached per request: the page and its metadata share one query. No
 * connection(): the robot page is a ready copy kept 5 minutes (its
 * `revalidate`), and so is its share image.
 */
export const getRobotPage = cache(async (slug: string) => {
  const [found, rates, videos, allCodes] = await Promise.all([
    db.robot.findFirst({
      where: publicRobots({ slug }),
      include: {
        bomItems: { orderBy: { position: "asc" } },
        buildSteps: { orderBy: { position: "asc" } },
        // Everything but the preview itself (served by preview.glb).
        model: { omit: { previewGlb: true } },
        suggestedBy: { select: { login: true, name: true } },
        // "Software that runs on this robot" (2026-10-16): published
        // entries only, with how each link was found.
        softwareLinks: {
          where: { software: publicSoftware() },
          select: {
            source: true,
            relation: true,
            reason: true,
            evidence: true,
            software: { select: { slug: true, name: true, kind: true } },
          },
          orderBy: { createdAt: "asc" },
        },
        translations: {
          select: {
            path: true,
            commitSha: true,
            fromLanguage: true,
            text: true,
            sections: true,
          },
        },
        // "Step by step" (docs/GUIDES_PLAN.md): the guide a person published.
        guides: PUBLISHED_GUIDE,
        // "Last checked" (item 22.16, 2026-11-05): the daily reading of the
        // repository on GitHub (repo-stats.ts), its newest day.
        repoSnapshots: {
          orderBy: { day: "desc" },
          take: 1,
          select: { day: true, pushedAt: true },
        },
      },
    }),
    getEurRates(),
    getPhotoVideos(),
    // Robotheca's shop codes (/admin/affiliates; affiliate.ts).
    loadShopCodes(db),
  ]);
  if (!found) return null;
  // The file list is read here, not shown: the project files browser has it.
  const { repoTree, translations, softwareLinks, guides, ...row } = found;
  // Its folder, when its repository holds several robots: the lists kept
  // by hand are matched with it (listKey, track A, 1.1).
  const robot = { ...row, folder: await folderOf(db, found.id) };
  const tree = (repoTree as TreeEntry[] | null) ?? [];
  const shown = guideShown(robot);
  const guide = guideFiles(tree, robot.folder);
  const guidePaths = new Set(
    [guide.readme, guide.englishReadme, ...guide.docs].filter(Boolean),
  );

  const model = viewerModel(robot);
  // The URDF's own meshes are its look, not parts to print (as the score).
  const urdf = robot.model?.kind === "URDF" ? robot.model : null;
  const meshes = new Set(
    ((urdf?.files ?? []) as unknown as ModelFile[])
      .map((f) => f.path)
      .filter((p) => p !== urdf?.urdfPath),
  );
  const cost: DisplayedCost | null = robotCost(robot, robot.bomItems);
  // "Based on" (the owner, 2026-11-05): the open designs it is built from,
  // each with its Robotheca page when it has one.
  const basedOn = basedOnFor(listKey(robot));
  // A part's page: the robot of that repository, and of that folder when
  // the entry names one ("…/repo#mechanics/solo8").
  const partPages = basedOn
    ? await withFolders(
        db,
        await db.robot.findMany({
          where: publicRobots({
            sourceRepo: {
              in: basedOn.parts.map(
                (p) => splitAddress(p.robotRepo).repository,
              ),
            },
          }),
          select: { id: true, slug: true, sourceRepo: true },
        }),
      )
    : [];
  return {
    robot,
    /** The shop codes its parts list may get (none on a non-commercial design). */
    shopCodes: codesForRobot(allCodes, robot),
    basedOn: basedOn && {
      ...basedOn,
      parts: basedOn.parts.map((part) => ({
        ...part,
        slug:
          partPages.find(
            (r) => listKey(r).toLowerCase() === partKey(part.robotRepo),
          )?.slug ?? null,
      })),
    },
    files: (robot.files as RobotYaml["files"] | null) ?? {},
    software: robot.software as RobotYaml["software"] | null,
    specs: robot.specs as RobotYaml["specs"] | null,
    closedParts: (robot.closedParts as RobotYaml["closed_parts"] | null) ?? [],
    // Shop links only when commercial use is allowed (no buy actions
    // otherwise, docs/ARCHITECTURE.md §6).
    externalLinks: (
      (robot.externalLinks as RobotYaml["external_links"] | null) ?? []
    ).filter((l) => l.type !== "shop" || robot.commercialUse === "YES"),
    photo: withVideo(photoOf(robot), videos),
    /** A photo exists in the repository, but its license keeps it there. */
    photoWithheld: photoWithheld(robot),
    /** No real photo or video of it built: never "Ready to build". */
    noBuildPhoto: !hasBuildPhoto(robot),
    /** A checked photo of it built that Robotheca links to, not shows. */
    checkedPhoto: checkedBuildPhoto(robot),
    /** Its parts list as a spreadsheet or PDF Robotheca can't read. */
    partsListDocument: partsListDocument(
      tree,
      (robot.files as RobotYaml["files"] | null)?.bom,
    ),
    /** Pictures (guides, files) may be re-encoded by Robotheca. */
    mediaAllowed: previewAllowed(robot),
    model,
    /** Why a STEP robot has no 3D view (yet), when it has none. */
    stepNote: model ? null : stepViewNote(robot.model),
    /** The buildability score (Phase 9), measured at the pinned commit. */
    buildability: currentScore(robot),
    /** "Try it in the browser" (Phase 8): whether the robot can run in MuJoCo. */
    canSimulate: simulationPlan({ ...robot, repoTree }) !== null,
    /** The physics changes it needs to run there ("physics adjusted"). */
    simulationAdjustments:
      simulationPlan({ ...robot, repoTree })?.adjustments ?? [],
    /** "Sim-ready" (BUILD_PLAN 2b, track B): the rule in sim-ready.ts. */
    simReady: simReady({ ...robot, simulation: robot.model?.simulation }),
    /** The files its simulation commands name (track B). */
    simulationFiles: simulationFiles({ ...robot, repoTree }),
    /**
     * Who suggested it (addedVia SUGGESTION): their GitHub login, or only
     * their name when they signed in with Google and have no GitHub linked.
     */
    suggestedBy: robot.suggestedBy
      ? { login: robot.suggestedBy.login, name: robot.suggestedBy.name }
      : null,
    cost,
    costEur: cost ? toEur(cost.amount, cost.currency, rates) : null,
    rates,
    hasTree: repoTree !== null,
    /** STL parts at the pinned commit: the search title says "STL files". */
    stlFiles: stlPartsCount(tree, meshes),
    /** Robotheca's facts (src/lib/describe), null until described. */
    about: (robot.about as StoredAbout | null) ?? null,
    /** The other public robots of its repository (several robots in one). */
    alsoInRepository:
      robot.sourcePlatform === "GITHUB"
        ? await publicSiblingsOf(db, robot)
        : [],
    guide,
    /** Whether the full guide is shown, in English (unless the creator opted out). */
    guideShown: shown,
    /** Why not: the creator opted out, or the guide has no license (2026-10-11). */
    guideHidden: guideHidden(robot),
    /** Whether anyone may reuse it (license or permission): the credit says so. */
    guideReusable: guideReuseAllowed(robot),
    /** English guides for the pinned commit. */
    translations: shown
      ? translations.filter((t) => t.commitSha === robot.sourceRef)
      : [],
    /** Robotheca's step-by-step guide, once a person published it; gone with an opt-out. */
    stepByStep: shown && guides[0] ? toPublishedGuide(guides[0]) : null,
    /** Sizes of the guide files (the guide is shown with its file). */
    guideSizes: Object.fromEntries(
      tree.filter(([path]) => guidePaths.has(path)),
    ) as Record<string, number>,
    languages: codeLanguages(tree),
    codeFolders: codeFolders(tree),
    /**
     * "Works with AI" (public beta step 3b, 2026-10-14): each reason with
     * its proof, as the robot list's label has them; empty: no label.
     */
    ai: aiEvidence({
      tree,
      software: robot.software,
      aiModels: robot.aiModels,
      about: robot.about,
      labels: robot.labels,
    }),
    electronics: electronicsFiles(tree),
    cables: robot.bomItems.filter((i) => isCablePart(i.name)),
    /** The catalogue entries it runs, each with how the link was found. */
    softwareLinks: softwareLinks.map((link) => ({
      // How it was found, with the file at the robot's commit…
      ...toRobotLink({ ...link, robot }),
      // …on the entry's own name and address.
      slug: link.software.slug,
      name: link.software.name,
      kind: link.software.kind,
    })),
  };
});

export type RobotPageData = NonNullable<
  Awaited<ReturnType<typeof getRobotPage>>
>;

/** For the sitemap: published robots and when they last changed. */
export async function getRobotSlugs() {
  await connection();
  return db.robot.findMany({
    where: listedRobots(),
    select: { slug: true, updatedAt: true },
  });
}

/** The project files browser: the file list at the pinned commit. */
export const getRobotFiles = cache(async (slug: string) => {
  await connection();
  const robot = await db.robot.findFirst({
    where: publicRobots({ slug, sourcePlatform: "GITHUB" }),
    select: {
      id: true,
      slug: true,
      name: true,
      sourceRepo: true,
      sourceRef: true,
      sourceOwner: true,
      hardwareLicense: true,
      softwareLicense: true,
      documentationLicense: true,
      guidePermission: true,
      guideOptOut: true,
      commercialUse: true,
      previewOptOut: true,
      licenseSources: true,
      repoTree: true,
      executables: true,
    },
  });
  if (!robot) return null;
  return {
    ...robot,
    guideShown: guideShown(robot),
    mediaAllowed: previewAllowed(robot),
    tree: (robot.repoTree as TreeEntry[] | null) ?? null,
    executablePaths: new Set(
      (robot.executables as { paths?: string[] } | null)?.paths ?? [],
    ),
  };
});

/** "Try it in the browser" (Phase 8): what the simulator may download. */
export const getSimulation = cache(async (slug: string) => {
  await connection();
  const robot = await db.robot.findFirst({
    where: publicRobots({ slug, sourcePlatform: "GITHUB" }),
    select: {
      slug: true,
      name: true,
      sourceRepo: true,
      sourceRef: true,
      sourceOwner: true,
      hardwareLicense: true,
      softwareLicense: true,
      repoTree: true,
      category: true,
      model: {
        select: {
          kind: true,
          urdfPath: true,
          files: true,
          originalBytes: true,
          simulation: true,
        },
      },
    },
  });
  if (!robot) return null;
  return {
    robot,
    plan: simulationPlan(robot),
    simReady: simReady({ ...robot, simulation: robot.model?.simulation }),
  };
});

/** A guide file in English (Phase 7), unless the creator opted out. */
export async function getTranslation(
  robot: Parameters<typeof translationCredit>[0] & {
    id: string;
    guideShown: boolean;
  },
  path: string,
) {
  if (!robot.guideShown) return null;
  const translation = await db.translation.findUnique({
    where: { robotId_path: { robotId: robot.id, path } },
    select: { commitSha: true, fromLanguage: true, text: true, sections: true },
  });
  if (translation?.commitSha !== robot.sourceRef) return null;
  return {
    fromLanguage: translation.fromLanguage,
    text: translation.text,
    sections: translation.sections as TranslatedSection[] | null,
    credit: translationCredit(robot, path),
  };
}

/** The repository's owner, lower case ("https://github.com/Acme/arm" → "acme"). */
function creatorOf(owner: string | null, repo: string): string {
  if (owner) return owner.toLowerCase();
  return (
    repo.replace(/^https?:\/\/[^/]+\//, "").split("/")[0] ?? repo
  ).toLowerCase();
}
