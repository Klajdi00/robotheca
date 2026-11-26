import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { BuildInterestButton } from "@/components/build-interest/button";
import { FavouriteButton } from "@/components/favourites/favourites";
import { type BarItem, SectionBar } from "@/components/robots/section-bar";
import { type BomRow, BomTable } from "@/components/robots/bom-table";
import { ExecutablesNote } from "@/components/robots/executables-note";
import { Abilities } from "@/components/robots/sections/abilities";
import { WorksWithAi } from "@/components/robots/sections/works-with-ai";
import {
  AskAssistantButton,
  AssistantRobot,
} from "@/components/assistant/assistant";
import { BuildGuide } from "@/components/robots/sections/build-guide";
import {
  Buildability,
  labelTone,
  ScoreSegments,
} from "@/components/robots/sections/buildability";
import {
  cadSourceCount,
  hasPrintableParts,
  labelFacts,
  printablePartsCount,
  scoreLabel,
} from "@/lib/score/buildability";
import { readSearchMeta } from "@/lib/seo/line";
import { robotFallbackKind, robotMeta } from "@/lib/seo/meta";
import {
  Electronics,
  hasElectronics,
} from "@/components/robots/sections/electronics";
import { Price } from "@/components/robots/price";
import { lastChecked, longDate } from "@/lib/robots/last-checked";
import { ArButton } from "@/components/robots/model-viewer/ar-button";
import { ModelPanel } from "@/components/robots/model-viewer/panel";
import { External, inlineLink, linkStyle } from "@/components/robots/page-ui";
import { ReadmeBadges } from "@/components/robots/readme-badges";
import { NoPhoto, RobotImage } from "@/components/robots/robot-photo";
import {
  LONG_VALUE,
  noticeClass as notice,
  RobotSection,
  sectionLink,
  Spec,
  subHeading,
} from "@/components/robots/robot-section";
import { RateNote } from "@/components/robots/rate-note";
import { licenseLine, RobotCard } from "@/components/robots/robot-card";
import { BreadcrumbData } from "@/components/layout/breadcrumb-data";
import { RobotIdCard } from "@/components/robots/id-card";
import { getIdCard } from "@/lib/data/id-card";
import { qrPath } from "@/lib/qr";
import { Container } from "@/components/layout/section";
import {
  getRobotPage,
  getRobotSummariesForCopy,
  getRobotSummaryForPage,
  type RobotPageData,
} from "@/lib/data/robots";
import { arScale } from "@/lib/model/ar";
import { formatMoney } from "@/lib/money/format";
import { correctionsShown } from "@/lib/corrections/correction";
import { tagsOf } from "@/lib/robots/sensors";
import { makerKit } from "@/lib/robots/maker-kits";
import { bomSource } from "@/lib/robots/bom-sources";
import { partsOnRequest } from "@/lib/robots/parts-on-request";
import {
  licenseFileUrl,
  repoName,
  type SoftwareElsewhere,
  softwareElsewhere,
} from "@/lib/robots/software-elsewhere";
import { teamCredit } from "@/lib/robots/team-credits";
import { thingiverseDesign, thingUrl } from "@/lib/robots/thingiverse";
import { classifyLicense, classifyRobotLicenses } from "@/lib/licenses";
import {
  commercialUseWords,
  REASON_NOTE,
} from "@/components/robots/license-notes";
import {
  BeforeYouBuildCard,
  cardDay,
} from "@/components/before-you-build/card";
import { beforeYouBuildData } from "@/lib/before-you-build/data";
import { fieldLabel, suggestionsShown } from "@/lib/suggestions/fields";
import {
  AlsoInRepository,
  RobotFolder,
} from "@/components/robots/in-repository";
import { listKey } from "@/lib/robots/folder";
import { buildInterestCount } from "@/lib/build-interest/data";
import { buildInterestShown } from "@/lib/build-interest/rules";
import { RelatedRobots } from "@/components/related/related-robots";
import { relatedRobotsFor } from "@/lib/related/data";
import { HostedElsewhere } from "@/components/robots/hosted-elsewhere";
import {
  PLATFORM_COLUMN,
  PLATFORM_NAMES,
  pagePlatform,
} from "@/lib/robots/listing";
import {
  costSource,
  hasPrintedParts,
  leavesOutFilament,
} from "@/lib/robots/cost";
import { filesHref } from "@/lib/robots/repo-files";
import { chosenOnRobotheca } from "@/lib/robots/chosen-licenses";
import { licenceNote } from "@/lib/robots/licence-notes";
import { shownLink } from "@/lib/links/affiliate";
import { CommissionNote } from "@/components/links/commission-note";
import type { ExternalLinkType } from "@/lib/robot-yaml";
import {
  BUILD_BANDS,
  buildLabel,
  byBuildability,
  CATEGORY_LABELS,
  CATEGORY_PLURALS,
  LEVEL_LABELS,
} from "@/lib/robots/explore";
import {
  archiveUrl,
  fileUrl,
  forkUrl,
  issuesUrl,
  pullsUrl,
  spdxUrl,
  treeUrl,
} from "@/lib/robots/links";
import type { ExecutableFiles } from "@/lib/robots/executables";
import type { CustomLicenses } from "@/lib/licenses/custom";
import type { RelatedRepo } from "@/lib/robots/admin-edit";
import { formatSpecs } from "@/lib/robots/specs";
import { frameworkName } from "@/lib/robots/frameworks";
import { categoryScope } from "@/lib/robots/collections";
import { MakerKitOrder } from "@/components/robots/maker-kit-order";
import { OrderBoard } from "@/components/robots/order-board";
import { SimulationSection } from "@/components/simulate/simulation-section";
import { entryHref } from "@/lib/software/public";
import { guideStepTexts } from "@/lib/guides/part-steps";

// The robot page (the redesign's step 4, docs/design/Robotheca
// SO-101.dc.html): the photo on its plate beside a spec sheet, the two
// buttons, "On this page", then lettered sections: what to buy, why it
// scores, how to build it, the wiring, what it can do and its software,
// the free files and the community; other robots of the same type last.
// Every notice the page had stays: both licenses, commercial use, no
// license, work in progress, closed parts, executable files.

// A ready copy, the same for every visitor (the owner's capacity fix 3,
// 2026-10-28): made on the first visit, kept 5 minutes, then made again in
// the background. None is made when the site is built (no database there).
export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: PageProps<"/robots/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getRobotPage(slug);
  if (!data) return { title: "Robot not found" };
  const { robot, cost } = data;
  // Needed parts only, as the parts list counts them.
  const needed = robot.bomItems.filter((i) => !i.group);
  const { title, description } = robotMeta({
    name: robot.name,
    summary: robot.summary,
    search: readSearchMeta(robot.searchMeta, robot.summary),
    fallbackKind: robotFallbackKind(robot.category),
    cost,
    neededParts: needed.length,
    pricedParts: needed.filter(
      (i) => i.unitPrice !== null || i.totalPrice !== null,
    ).length,
    printableFiles: printablePartsCount(data.buildability),
    stlFiles: data.stlFiles,
    cadFiles: cadSourceCount(data.buildability),
    buildSteps: robot.buildSteps.length,
    hardwareLicense: robot.hardwareLicense,
    softwareLicense: robot.softwareLicense,
    commercialUse: robot.commercialUse,
  });
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/robots/${robot.slug}` },
    // A Thingiverse pilot page: answered, not indexed (thingiverse.ts).
    ...(thingiverseDesign(robot.sourceRepo)?.unlisted && {
      robots: { index: false, follow: false },
    }),
    openGraph: {
      title,
      description,
      type: "article",
      siteName: "Robotheca",
      url: `/robots/${robot.slug}`,
      // The image is the share card (opengraph-image.tsx, 2026-10-23),
      // with the photo inside it when its license allows.
    },
  };
}

const LINK_TYPES: Record<ExternalLinkType, string> = {
  bom: "Parts list",
  docs: "Documentation",
  video: "Video",
  forum: "Forum",
  cad: "CAD",
  shop: "Shop",
  // robotheca.yaml 1.0 (track A).
  code: "Code",
  dataset: "Dataset",
};

/** "6 Nov 2026": the day a maker's kit page was read. */
const kitDay = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function hours(n: number) {
  return `${n.toLocaleString("en")} ${n === 1 ? "hour" : "hours"}`;
}

/** Other robots of the same type, at the bottom of the page. */
const SIMILAR = 5;

/** Which of them show at each width: 2 by 2 on phones, 3, 4, then 5. */
function similarClass(i: number): string {
  if (i < 3) return "";
  if (i < 4) return "min-[600px]:hidden min-[900px]:block";
  return "hidden min-[1200px]:block";
}

function licenseValue(expression: string, custom: CustomLicenses) {
  // NONE: the repository has no license file (Phase 7 imports).
  if (expression.toUpperCase() === "NONE") {
    return <span className="text-warning">No license</span>;
  }
  // A license an admin read by hand (2026-10-10).
  const read = custom[expression];
  if (read) {
    return (
      <span className="inline-flex flex-col items-end">
        <External
          href={read.url}
          className={`inline-flex min-h-11 items-center ${inlineLink}`}
        >
          {read.name}
        </External>
        <span className="text-[12px] font-normal text-muted">
          Custom license, read by Robotheca
        </span>
      </span>
    );
  }
  const href = spdxUrl(expression);
  return href ? (
    <External
      href={href}
      className={`-my-3 inline-flex min-h-11 items-center ${inlineLink}`}
    >
      {expression}
    </External>
  ) : (
    <span>{expression}</span>
  );
}

/** ", from airoa-org/yubi-sw": software under another repository's licence file. */
function SoftwareFrom({ elsewhere }: { elsewhere: SoftwareElsewhere | null }) {
  if (!elsewhere) return null;
  return (
    <span className="font-normal">
      , from{" "}
      <External href={licenseFileUrl(elsewhere)} className={inlineLink}>
        {repoName(elsewhere)}
      </External>
    </span>
  );
}

/** What the licenses and the repository call for, under the spec sheet. */
function LicenseNotes({
  data,
  where,
}: {
  data: RobotPageData;
  /** Shown under the header on phones and in the side column: ids differ. */
  where: "header" | "side";
}) {
  const { robot, closedParts, basedOn } = data;
  const thing = thingiverseDesign(robot.sourceRepo);
  const executables = robot.executables as ExecutableFiles | null;
  // Licenses an owner chose on import, not found in a license file.
  const sources = robot.licenseSources as Record<
    "hardware" | "software",
    { from?: string } | undefined
  > | null;
  const chosenHere = chosenOnRobotheca(robot);
  // Sub-folders under their own license: the robot's licenses above come
  // from the root LICENSE (decided 2026-10-06).
  const folders =
    ((sources as Record<string, unknown> | null)?.folders as
      Array<{ folder: string; path: string; id: string }> | undefined) ?? [];
  const classification = classifyRobotLicenses({
    hardware: robot.hardwareLicense,
    software: robot.softwareLicense,
  });
  const use = robot.commercialUse;
  const reason =
    use === "YES"
      ? undefined
      : ([classification.hardware, classification.software].find(
          (c) => c.commercialUse === use,
        )?.reason ?? undefined);
  const note =
    robot.commercialUseNote ?? (reason ? REASON_NOTE[reason] : undefined);
  const noLicense = [robot.hardwareLicense, robot.softwareLicense].some(
    (l) => l.toUpperCase() === "NONE",
  );
  const wip = robot.labels.includes("work_in_progress");
  // A creator's own terms beside the licenses (licence-notes.ts).
  const ownTerms = licenceNote(listKey(robot));
  // Published by the review agent although archived (batch.ts
  // ARCHIVED_REASON); the owner, 2026-10-30: "show that its repository is
  // archived and no longer updated".
  const ended = robot.labels.includes("end_of_life");
  if (
    !note &&
    !noLicense &&
    !wip &&
    !ended &&
    chosenHere.length === 0 &&
    folders.length === 0 &&
    closedParts.length === 0 &&
    !executables &&
    !basedOn &&
    !thing &&
    !ownTerms
  ) {
    return null;
  }
  return (
    <div className="mt-4 flex flex-col gap-2.5">
      {noLicense && (
        <p role="note" className={notice("warning")}>
          No license: all rights reserved by the creator.
        </p>
      )}
      {wip && (
        <p role="note" className={notice("warning")}>
          Work in progress: the creator is still working on it.
        </p>
      )}
      {ended && (
        <p role="note" className={notice("warning")}>
          End of life: its repository is archived on GitHub and no longer
          updated.
        </p>
      )}
      {note && (
        <p role="note" className={notice("warning")}>
          {note}
        </p>
      )}
      {ownTerms && (
        <p role="note" className={notice("plain")}>
          {ownTerms.text}{" "}
          <External href={fileUrl(robot, ownTerms.path)} className={inlineLink}>
            {ownTerms.label}
          </External>
        </p>
      )}
      {chosenHere.length > 0 && (
        <p role="note" className={notice("plain")}>
          The creator chose the {chosenHere.join(" and ")} license
          {chosenHere.length > 1 ? "s" : ""} on Robotheca; the repository has no
          license file for {chosenHere.length > 1 ? "them" : "it"} yet.
        </p>
      )}
      {folders.length > 0 && (
        <p role="note" className={notice("plain")}>
          Some folders have their own license:{" "}
          {folders.map((f, i) => (
            <span key={f.path}>
              {i > 0 && ", "}
              <span className="font-mono">{f.folder}/</span> ({f.id})
            </span>
          ))}
          .
        </p>
      )}
      {closedParts.length > 0 && (
        <div
          role="note"
          aria-labelledby={`closed-parts-title-${where}`}
          className={notice("warning")}
        >
          <p id={`closed-parts-title-${where}`} className="font-bold">
            {closedParts.length === 1
              ? "One part's design is not open"
              : "Parts whose design is not open"}
          </p>
          <ul className="mt-1 flex flex-col gap-1">
            {closedParts.map((part) => (
              <li key={part.name}>
                <span className="font-semibold">{part.name}:</span> {part.note}
              </li>
            ))}
          </ul>
        </div>
      )}
      {basedOn && (
        <IncludesNote
          basedOn={basedOn}
          name={robot.name}
          standardLinks={Boolean(thing)}
          where={where}
        />
      )}
      {thing && (
        <ThingiverseNote
          thing={thing}
          licenses={[robot.hardwareLicense, robot.softwareLicense]}
        />
      )}
      {executables && <ExecutablesNote files={executables} repo={robot} />}
    </div>
  );
}

/** A licence's name, linked to its standard text on spdx.org when it has one. */
function StandardLicense({ id }: { id: string }) {
  const href = spdxUrl(id);
  return href ? (
    <External href={href} className={`text-text ${inlineLink}`}>
      {id}
    </External>
  ) : (
    <span>{id}</span>
  );
}

/**
 * A Thingiverse design (the pilot, thingiverse.ts): the license Thingiverse
 * lists beside the one its files state, and what is only on Thingiverse
 * until Robotheca has its API key (placeholders, never copied).
 */
function ThingiverseNote({
  thing,
  licenses,
}: {
  thing: NonNullable<ReturnType<typeof thingiverseDesign>>;
  licenses: string[];
}) {
  const differs = !licenses.includes(thing.licenseId);
  return (
    <div role="note" className={notice("plain")}>
      {differs && (
        <p>
          On Thingiverse the design is &ldquo;{thing.license}&rdquo; (shown as{" "}
          {thing.licenseId}); its files&apos; LICENSE says {licenses[0]}, which
          Robotheca shows.
        </p>
      )}
      <p className={differs ? "mt-1" : undefined}>
        Only on Thingiverse for now: {thing.onlyOnThingiverse.join(", ")}.{" "}
        <External href={thingUrl(thing)} className={inlineLink}>
          Download on Thingiverse
        </External>
      </p>
    </div>
  );
}

/**
 * "Includes" (the owner, 2026-11-05): the open designs a robot is built
 * from, each under its own license, read from its own repository
 * (src/lib/robots/based-on.ts). One that does not allow commercial use is
 * said so.
 */
function IncludesNote({
  basedOn,
  name,
  standardLinks,
  where,
}: {
  basedOn: NonNullable<RobotPageData["basedOn"]>;
  name: string;
  /** A Thingiverse design: licences to spdx.org, never to a file. */
  standardLinks: boolean;
  where: "header" | "side";
}) {
  const restricted = (license: string) =>
    classifyLicense(license).commercialUse !== "YES";
  const remix = basedOn.relation === "remix";
  const anyRestricted = basedOn.parts.some((p) =>
    p.licenses.some((l) => restricted(l.license)),
  );
  return (
    <div
      role="note"
      aria-labelledby={`includes-title-${where}`}
      className={notice(anyRestricted ? "warning" : "plain")}
    >
      <p id={`includes-title-${where}`} className="font-bold">
        {remix ? "Remix of" : "Includes"}:{" "}
        {basedOn.parts.map((p) => p.name).join(", ")}
      </p>
      <ul className="mt-1 flex flex-col gap-1">
        {basedOn.parts.map((part) => (
          <li key={part.name}>
            <span className="font-semibold">{part.name}</span> ({part.usedFor}
            ):{" "}
            {part.licenses.map((l, i) => (
              <span key={`${l.repo}/${l.path}`}>
                {i > 0 && ", "}
                {l.covers === "hardware and software" ? "" : `${l.covers} `}
                {standardLinks ? (
                  <StandardLicense id={l.license} />
                ) : (
                  <External
                    href={`${l.repo}/blob/${l.commit}/${l.path}`}
                    className={inlineLink}
                  >
                    {l.license}
                  </External>
                )}
                {l.covers === "hardware and software" &&
                  ", hardware and software"}
                {restricted(l.license) && (
                  <span className="font-semibold">
                    {" "}
                    (not for commercial use)
                  </span>
                )}
              </span>
            ))}
          </li>
        ))}
      </ul>
      {basedOn.parts.flatMap((p) =>
        p.licenses.flatMap((l) =>
          l.notice
            ? [
                <p key={l.repo} className="mt-1">
                  Its notice, kept: &ldquo;{l.notice}&rdquo;
                </p>,
              ]
            : [],
        ),
      )}
      <p className="mt-1">
        {remix ? (
          "The license is read from the original's own repository; the remix's README credits it."
        ) : (
          <>
            Each license is read from the part&apos;s own repository, as {name}
            &apos;s notices list them.
          </>
        )}
        {basedOn.confirmedLine && <> {basedOn.confirmedLine}.</>}
      </p>
    </div>
  );
}

export default async function RobotPage({
  params,
}: PageProps<"/robots/[slug]">) {
  const { slug } = await params;
  const data = await getRobotPage(slug);
  if (!data) notFound();
  // A robot hosted outside GitHub: a listing typed by hand, with none of
  // the sections read from a repository (docs/HOSTED_ELSEWHERE.md).
  if (data.robot.sourcePlatform !== "GITHUB") {
    return (
      <HostedElsewhere data={data} idCard={await getIdCard(data.robot.slug)} />
    );
  }

  const {
    robot,
    files,
    software,
    specs,
    photo,
    model,
    cost,
    costEur,
    rates,
    externalLinks,
  } = data;
  const { robots: catalogue } = await getRobotSummariesForCopy();
  // Its own summary even when it is not listed (getRobotSummaryForPage).
  const summary = await getRobotSummaryForPage(robot.slug);
  const sameType = catalogue.filter(
    (r) => r.category === robot.category && r.slug !== robot.slug,
  );
  // Robots with a photo first: the row shows them as cards.
  const similar = [...sameType]
    .sort(
      (a, b) =>
        Number(b.image !== null) - Number(a.image !== null) ||
        byBuildability(a, b),
    )
    .slice(0, SIMILAR);
  const rateDate = rates?.date ?? null;

  const bomLinks = externalLinks.filter((l) => l.type === "bom");
  // A parts list kept as a spreadsheet or PDF: linked, not read (2026-10-30).
  const listDoc = data.partsListDocument && {
    href: fileUrl(robot, data.partsListDocument),
    name: data.partsListDocument.slice(
      data.partsListDocument.lastIndexOf("/") + 1,
    ),
    kind: /\.pdf$/i.test(data.partsListDocument) ? "PDF" : "spreadsheet",
  };
  const repoLabel = robot.sourceRepo.replace("https://", "");
  const related = (robot.relatedRepos as RelatedRepo[] | null) ?? [];
  // "Last checked" (item 22.16): the daily reading of the repository.
  const checked = lastChecked(robot.repoSnapshots[0]);
  // The Thingiverse pilot (thingiverse.ts): every download goes there.
  const thing = thingiverseDesign(robot.sourceRepo);
  // A kit its makers sell (maker-kits.ts): a link, no price.
  const kit = makerKit(listKey(robot), robot.commercialUse);
  // A parts list the maker sends on request (parts-on-request.ts).
  const onRequest = partsOnRequest(listKey(robot));
  // A parts list taken from the maker's own document (bom-sources.ts).
  const bomFrom = bomSource(listKey(robot));
  // Software in another repository, under its own licence file.
  const elsewhere = softwareElsewhere(listKey(robot));
  const suggester = data.suggestedBy;
  const custom = (robot.customLicenses ?? {}) as unknown as CustomLicenses;
  const profile = (login: string) => (
    <External
      key={login}
      href={`https://github.com/${login}`}
      className={`font-semibold ${inlineLink}`}
    >
      @{login}
    </External>
  );
  // A team credited as its licence names it, with its members
  // (team-credits.ts): "C103 Team (@s0415j and @SeMinKong)".
  const team = teamCredit(robot.sourceRepo);
  const creator = team ? (
    <>
      {team.team} (
      {team.members.map((login, i) => (
        <Fragment key={login}>
          {i === 0 ? null : i === team.members.length - 1 ? " and " : ", "}
          {profile(login)}
        </Fragment>
      ))}
      )
    </>
  ) : (
    robot.sourceOwner && profile(robot.sourceOwner)
  );
  const specItems = formatSpecs(specs);
  const framework = frameworkName(software?.framework);
  // What decides the score's label besides the score (scoreLabel).
  const facts = {
    ...labelFacts(robot),
    noCost: cost === null,
    noBuildPhoto: data.noBuildPhoto,
  };
  const ready = summary ? buildLabel(summary) === BUILD_BANDS.ready : false;
  const worksWith = [
    ...new Set(
      [framework, ...data.softwareLinks.map((s) => s.name)].filter(
        (n): n is string => !!n,
      ),
    ),
  ].slice(0, 3);
  // Shop links as Robotheca shows them (the owner, 2026-11-06): the
  // creator's codes kept, tracking that pays no one removed, Robotheca's
  // code only where a shop has one and the link carries none
  // (src/lib/links/affiliate.ts).
  const showLink = (href: string | null) =>
    href ? shownLink(href, data.shopCodes) : null;
  const shopLinks = robot.bomItems.map((i) => ({
    main: showLink(i.supplierUrl),
    eu: showLink(i.euSupplierUrl),
  }));
  // The link each line shows: the EU shop's when it has one (shopLink).
  const linksShown = shopLinks.flatMap((l) => {
    const one = l.eu ?? l.main;
    return one ? [one] : [];
  });
  const earnsCommission = linksShown.some((l) => l.ours);
  const creatorCodes = linksShown.some((l) => l.creatorCode);
  const rows: BomRow[] = robot.bomItems.map((i, n) => ({
    position: i.position,
    name: i.name,
    category: i.category,
    quantity: i.quantity,
    unit: i.unit,
    unitPrice: i.unitPrice,
    totalPrice: i.totalPrice,
    currency: i.currency,
    supplier: i.supplier,
    supplierUrl: shopLinks[n].main?.href ?? null,
    euSupplierUrl: shopLinks[n].eu?.href ?? null,
    section: i.section,
    group: i.group,
  }));
  const currencies = new Set(
    rows.map((r) => r.currency).filter((c): c is string => !!c),
  );
  const bomRates =
    rates && [...currencies].some((c) => c !== "EUR")
      ? {
          date: rates.date,
          perEur: Object.fromEntries(
            [...currencies]
              .map((c) => [c, rates.perEur[c]])
              .filter(([, r]) => r),
          ),
        }
      : null;
  // Needed parts only: optional parts, tools and options are not in a total.
  const needed = rows.filter((r) => !r.group);
  const unpriced = needed.filter(
    (r) => r.unitPrice === null && r.totalPrice === null,
  ).length;

  const quickLinks = [
    { label: "Robot description (URDF)", path: files.urdf },
    { label: "3D printable parts", path: files.parts_3d },
    { label: "CAD files", path: files.cad },
    { label: "Electronics", path: files.electronics },
    { label: "Parts list file", path: files.bom },
    { label: "Documentation", path: files.docs },
    { label: "Simulation files", path: files.simulation },
  ].filter((l): l is { label: string; path: string } => !!l.path);

  // "On this page": each section with its letter, in the page's order.
  const shown = [
    { id: "guide", title: "Build it" },
    { id: "bom", title: "What to buy" },
    ...(data.buildability
      ? [
          {
            id: "buildability",
            title: `Why it scores ${data.buildability.total}`,
          },
        ]
      : []),
    ...(hasElectronics(data)
      ? [{ id: "electronics", title: "Wiring and electronics" }]
      : []),
    ...(data.about?.capabilities.length
      ? [{ id: "abilities", title: "What it can do" }]
      : []),
    ...(data.ai.length ? [{ id: "ai", title: "Works with AI" }] : []),
    { id: "software", title: "Software" },
    { id: "files", title: "Free files" },
    { id: "community", title: "Community" },
  ];
  const letters = Object.fromEntries(
    shown.map((s, i) => [s.id, String.fromCharCode(65 + i)]),
  );
  // The section bar (item 21): the owner's sections, in the page's order.
  const bar: BarItem[] = [
    { id: "overview", label: "Overview" },
    ...(model && !thing ? [{ id: "photo", label: "3D" }] : []),
    { id: "guide", label: "Build guide", short: "Guide" },
    { id: "bom", label: "Parts (BOM)", short: "Parts" },
    { id: "files", label: "Files" },
    { id: "licence", label: "Licence and credits", short: "Licence" },
    ...(data.canSimulate && !thing
      ? [{ id: "simulation", label: "Simulation" }]
      : []),
  ];

  const figure = (
    <figure>
      <div className="bg-image-bg p-[clamp(8px,1.2vw,16px)]">
        <div className="relative aspect-[4/3]">
          {photo ? (
            <RobotImage
              src={photo.src}
              alt={photo.alt}
              sizes="(max-width: 900px) 100vw, 600px"
              fit="contain"
              eager
              video={photo.video}
              render={photo.render}
            />
          ) : (
            <NoPhoto
              message={
                data.photoWithheld
                  ? "Its license doesn't let Robotheca show its photos."
                  : data.checkedPhoto?.where === "website"
                    ? "Its repository has no photo; its creators show it built on their website."
                    : data.checkedPhoto
                      ? "Its photos are only inside its README, so Robotheca links to them."
                      : "This repository has no photo of the robot yet."
              }
              className="absolute inset-0"
            />
          )}
        </div>
      </div>
      {!photo && data.photoWithheld && (
        <figcaption className="mt-1 text-[13px]">
          <External
            href={thing ? thingUrl(thing) : robot.sourceRepo}
            className={`inline-flex min-h-11 items-center ${inlineLink}`}
          >
            {thing
              ? "See the photos on Thingiverse"
              : "See the photos on GitHub"}
          </External>
        </figcaption>
      )}
      {photo?.byRobotheca && (
        // A render Robotheca made from the CAD files (robotheca-renders.ts).
        // One line of text that wraps as text: the link never stands alone.
        <figcaption className="mt-1 text-[13px] text-muted">
          <span className="font-bold text-text">3D render</span>{" "}
          {photo.byRobotheca.caption} <span aria-hidden="true">·</span>{" "}
          <External
            href={photo.byRobotheca.sourceUrl}
            className={`inline-flex min-h-11 items-center text-text ${inlineLink}`}
          >
            {photo.byRobotheca.linkText}
          </External>
        </figcaption>
      )}
      {photo && !photo.byRobotheca && (
        <figcaption className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted">
          <span className="font-bold text-text">
            {photo.render ? "3D render, not a photo" : "Photo"}
          </span>
          {photo.credit.author && thing ? (
            <span className="text-text">{photo.credit.author.name}</span>
          ) : photo.credit.author ? (
            <External
              href={photo.credit.author.url}
              className={`inline-flex min-h-11 items-center text-text ${inlineLink}`}
            >
              {photo.credit.author.name}
            </External>
          ) : photo.credit.owner && thing ? (
            <span className="text-text">{photo.credit.owner}</span>
          ) : photo.credit.owner ? (
            <External
              href={`https://github.com/${photo.credit.owner}`}
              className={`inline-flex min-h-11 items-center text-text ${inlineLink}`}
            >
              @{photo.credit.owner}
            </External>
          ) : (
            repoLabel
          )}
          <span aria-hidden="true">·</span>
          {thing ? (
            // A Thingiverse design: the licence's standard text, no file.
            <StandardLicense id={photo.credit.license} />
          ) : (
            <>
              <span>{photo.credit.license}</span>
              <span aria-hidden="true">·</span>
              <External
                href={photo.credit.fileUrl}
                className={`inline-flex min-h-11 items-center text-text ${inlineLink}`}
              >
                {photo.credit.author ? "original file" : "source file"}
              </External>
            </>
          )}
        </figcaption>
      )}
      {/* A checked photo of it built, linked, not shown (2026-10-30). */}
      {data.checkedPhoto && (!photo || photo.render) && !thing && (
        <p className="text-[13px]">
          <External
            href={data.checkedPhoto.url}
            className={`inline-flex min-h-11 items-center ${inlineLink}`}
          >
            {data.checkedPhoto.where === "readme"
              ? "A photo of it built, in its README"
              : data.checkedPhoto.where === "website"
                ? `A ${data.checkedPhoto.video ? "video" : "photo"} of it built, on its website`
                : "A photo of it built, on GitHub"}
          </External>
        </p>
      )}
    </figure>
  );

  // The facts and main buttons, written once (item 21, the owner,
  // 2026-11-04: key facts in the side column only): under the header on
  // phones, in the side column from 1024 px.
  // "Before you build" (track A, B12, the owner's yes of 2026-11-08): the
  // cost, tools, level, time and licences at the top of the page, in one
  // card; the facts box keeps what the card does not show.
  const interestCount = await buildInterestCount(robot.id);
  const relatedRobots = await relatedRobotsFor(robot);
  // Both shop columns a parts list can have (its own, and an EU shop).
  // The Robot ID card (brief 4): the same loader as the share image.
  const idCardData = await getIdCard(robot.slug);
  const byb = await beforeYouBuildData(
    robot.id,
    robot.bomItems.flatMap((i) => [i.supplierUrl, i.euSupplierUrl]),
  );
  // A cost a reader corrected ("Suggest a correction", B12) says so, not
  // "As stated by the creator".
  const costCredit = [...byb.credits]
    .reverse()
    .find(
      (c) =>
        c.value?.field === "cost" &&
        cost?.source === "readme" &&
        c.value.amount === robot.estimatedCost &&
        c.value.currency === robot.estimatedCostCurrency,
    );
  const costContent = (
    <>
      {cost ? (
        <>
          <span className="block text-[24px] leading-tight font-extrabold">
            {cost.partial && <span>From </span>}
            <Price
              amount={cost.amount}
              min={cost.min}
              under={cost.under}
              currency={cost.currency}
              eur={costEur}
              rateDate={rateDate}
              changeable
            />
          </span>
          {cost.leavesOut && (
            <span className="mt-0.5 block text-[14px] font-normal text-text-2">
              {cost.leavesOut}
            </span>
          )}
          {leavesOutFilament(
            robot.printHours,
            robot.bomItems,
            hasPrintedParts(
              hasPrintableParts(data.buildability, robot.tools),
              robot.tools,
            ),
          ) && (
            <span className="mt-0.5 block text-[14px] font-normal text-text-2">
              excluding 3D-printing filament
            </span>
          )}
          <details className="mt-1 text-[13px] font-normal text-muted">
            <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-link hover:text-link-hover">
              How we got this number
            </summary>
            {/* Paths in these notes may not fit the column on a
                    phone (MABEL's bom_summary.json, 2026-11-04). */}
            {cost.note && (
              <span className="block break-words">{cost.note}.</span>
            )}
            <span className="mt-1 block break-words">
              {!cost.label && costCredit
                ? `As corrected on ${cardDay(costCredit.decidedAt)} from a source a reader gave, checked by Robotheca.`
                : costSource(cost)}
              {cost.sourceLink && (
                <>
                  {" "}
                  <External href={cost.sourceLink.url} className={inlineLink}>
                    {cost.sourceLink.text}
                  </External>
                  .
                </>
              )}
            </span>
          </details>
        </>
      ) : (
        <>
          <span className="font-semibold text-text">Unknown</span>
          <span className="block text-[13px] font-normal text-muted">
            {/* A maker's own list with no prices says so (bom-sources.ts). */}
            {bomFrom?.noCost && rows.length > 0
              ? `${bomFrom.noCost}.`
              : "Not stated by the creator, and the parts list has no complete total."}
          </span>
        </>
      )}
      {kit && (
        <span className="block text-[13px] font-normal text-text-2">
          {kit.line ? (
            <>
              {/* The owner's words, beside the parts cost (2026-11-10). */}
              <External href={kit.url} className={inlineLink}>
                {kit.line.linked}
              </External>
              {kit.line.rest}
            </>
          ) : (
            <>
              Also sold as{" "}
              {/* The link names what it opens: the maker's order page. */}
              <External href={kit.url} className={inlineLink}>
                {kit.what} by {kit.seller}
              </External>
            </>
          )}
          , read on {kitDay.format(new Date(`${kit.readOn}T00:00:00Z`))}
        </span>
      )}
    </>
  );
  const licenceContent = (
    <>
      {robot.hardwareLicense === robot.softwareLicense ? (
        <span className="block">
          <span className="font-semibold">
            {licenseValue(robot.hardwareLicense, custom)}
          </span>
          , hardware and software
        </span>
      ) : (
        <>
          <span className="block">
            Hardware:{" "}
            <span className="font-semibold">
              {licenseValue(robot.hardwareLicense, custom)}
            </span>
          </span>
          <span className="block">
            Software:{" "}
            <span className="font-semibold">
              {licenseValue(robot.softwareLicense, custom)}
            </span>
            <SoftwareFrom elsewhere={elsewhere} />
          </span>
        </>
      )}
      <span
        className={`block text-[13px] ${
          robot.commercialUse === "YES" ? "text-success" : "text-warning"
        }`}
      >
        Commercial use: {commercialUseWords(robot)}
      </span>
    </>
  );
  const timeParts = [
    robot.handsOnHours !== null && `${hours(robot.handsOnHours)} hands-on`,
    robot.printHours !== null && `${hours(robot.printHours)} printing`,
  ].filter(Boolean);
  const beforeYouBuild = (
    <BeforeYouBuildCard
      facts={{
        slug: robot.slug,
        // No cost and no kit: the card's "Not known" line says so.
        cost:
          cost || kit
            ? { known: true, value: costContent }
            : {
                known: false,
                why: "Not stated by the creator, and the parts list has no complete total.",
              },
        shopLinks: byb.shopLinks
          ? { known: true, value: byb.shopLinks }
          : {
              known: false,
              why:
                rows.length > 0
                  ? "The parts list has no shop links."
                  : "No parts list Robotheca can read.",
            },
        tools:
          robot.tools.length > 0
            ? { known: true, value: robot.tools.join(", ") }
            : { known: false, why: "The creator does not list them." },
        level: LEVEL_LABELS[robot.difficulty],
        time:
          timeParts.length > 0
            ? { known: true, value: timeParts.join(", ") }
            : { known: false, why: "The creator does not state it." },
        licence: licenceContent,
        readFrom: byb.reading
          ? `commit ${byb.reading.commit.slice(0, 7)}, read on ${cardDay(byb.reading.readAt)}`
          : `commit ${robot.sourceRef.slice(0, 7)}`,
        suggestionsOpen: suggestionsShown(),
      }}
    />
  );
  const projectInfo = (
    <section aria-labelledby="info-title">
      <h2 id="info-title" className="sr-only">
        Project information
      </h2>
      <dl className="border-t-2 border-text">
        {/* Under its name, the bar the column's full width: nothing is
            cut off at the right (the owner, 2026-11-07). */}
        {data.buildability && (
          <div className="border-b border-border py-2.5">
            <dt className="text-[14px] text-muted">Buildability</dt>
            <dd className="mt-1 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5">
              <ScoreSegments
                score={data.buildability}
                className="h-[5px] min-w-0 flex-1"
              />
              <a
                href="#buildability"
                className="-my-3 inline-flex min-h-11 items-center text-[15px] font-bold underline-offset-4 hover:text-link-hover hover:underline"
              >
                {data.buildability.total}/100
              </a>
              <span
                className={`w-full text-[13px] font-semibold ${labelTone(data.buildability.total, facts)}`}
              >
                {scoreLabel(data.buildability.total, facts)}
              </span>
            </dd>
          </div>
        )}
        <Spec term="Parts">
          {rows.length > 0 ? (
            `${rows.length} ${rows.length === 1 ? "line" : "lines"}`
          ) : bomLinks.length > 0 ? (
            "External list"
          ) : listDoc ? (
            `A ${listDoc.kind}`
          ) : onRequest ? (
            // Sent by the maker on request (parts-on-request.ts).
            <External
              href={onRequest.url}
              className={`font-normal ${inlineLink}`}
            >
              {onRequest.text}
            </External>
          ) : (
            <span className="font-normal text-muted">Not listed</span>
          )}
        </Spec>
        {robot.documentationLicense && (
          <Spec
            term="Documentation license"
            stacked={robot.documentationLicense.length > LONG_VALUE}
          >
            {licenseValue(robot.documentationLicense, custom)}
          </Spec>
        )}
        {worksWith.length > 0 && (
          <Spec term="Works with">{worksWith.join(", ")}</Spec>
        )}
        {(["sensor", "compute"] as const).map((group) => {
          const tags = tagsOf(group).filter((t) =>
            robot.sensorTags.includes(t.value),
          );
          return (
            tags.length > 0 && (
              <Spec
                key={group}
                term={group === "sensor" ? "Sensors" : "Runs on"}
              >
                {tags.map((t) => t.label).join(", ")}
              </Spec>
            )
          );
        })}
        {robot.testedOnHardware && <Spec term="Tested">On real hardware</Spec>}
        {specItems.map((item) => (
          <Spec key={item.label} term={item.label}>
            {item.value}
          </Spec>
        ))}
      </dl>
    </section>
  );
  // Under the description, in view without scrolling; they no longer
  // follow the reader down the page (the owner, 2026-11-09).
  const mainButtons = () => (
    <div className="mt-[18px] flex flex-wrap gap-2.5">
      {thing ? (
        <>
          <External
            href={thingUrl(thing)}
            className="inline-flex h-[46px] items-center rounded-button bg-accent px-5 text-[15px] font-bold text-white hover:bg-[#1a5cc8]"
          >
            Download on Thingiverse
          </External>
        </>
      ) : (
        <>
          <a
            href={archiveUrl(robot)}
            className="inline-flex h-[46px] items-center rounded-button bg-accent px-5 text-[15px] font-bold text-white hover:bg-[#1a5cc8]"
          >
            Download the files, free
            <span className="sr-only"> (.zip at the pinned commit)</span>
          </a>
          <External
            href={forkUrl(robot)}
            className="inline-flex h-[46px] items-center rounded-button border-2 border-text px-[18px] text-[15px] font-bold hover:bg-panel-2"
          >
            Fork on GitHub
          </External>
        </>
      )}
      <FavouriteButton
        variant="page"
        kind="robot"
        slug={robot.slug}
        name={robot.name}
      />
      {/* "I'd build this" (track A, B13): its own count, apart from the
          private heart. */}
      <BuildInterestButton
        slug={robot.slug}
        open={buildInterestShown()}
        count={interestCount}
      />
    </div>
  );

  return (
    <div className="flex-1 bg-bg text-text">
      <AssistantRobot robot={{ slug: robot.slug, name: robot.name }} />
      <Container className="pt-[clamp(16px,2vw,24px)]">
        <BreadcrumbData
          trail={[
            { name: "Robots", href: "/explore" },
            {
              name: CATEGORY_PLURALS[robot.category],
              href: categoryScope(robot.category).path,
            },
            { name: robot.name, href: `/robots/${robot.slug}` },
          ]}
        />
        <nav aria-label="Breadcrumb" className="text-[14px] font-medium">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              <Link
                href="/explore"
                className="inline-flex min-h-11 items-center text-muted hover:text-text"
              >
                Robots
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted">
              /
            </li>
            <li>
              <Link
                href={categoryScope(robot.category).path}
                className="inline-flex min-h-11 items-center text-muted hover:text-text"
              >
                {CATEGORY_PLURALS[robot.category]}
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted">
              /
            </li>
            <li aria-current="page">{robot.name}</li>
          </ol>
        </nav>

        <header
          id="overview"
          // Option 1 (the owner, 2026-11-09): one column on phones (photo,
          // name and card, the other facts, the source line); from 1024 px
          // the photo with the other facts under it, beside the name, the
          // buttons and the card. Each part is in the page once.
          className="mt-2 grid scroll-mt-4 items-start gap-y-7 lg:grid-cols-[minmax(0,600px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto] lg:gap-x-[clamp(28px,3.4vw,48px)]"
        >
          <section
            id="photo"
            aria-labelledby="photo-title"
            className="max-w-[600px] min-w-0 scroll-mt-4 lg:col-start-1 lg:row-start-1"
          >
            <h2 id="photo-title" className="sr-only">
              {model ? "Photo and 3D model" : "Photo"}
            </h2>
            {thing ? (
              <>
                {figure}
                {/* No 3D viewer or Try it on Robotheca for a Thingiverse
                    design (the owner, 2026-11-05): its page shows it. */}
                <External
                  href={thingUrl(thing)}
                  className="mt-3 inline-flex min-h-11 items-center rounded-button border-2 border-text px-4 text-[15px] font-bold text-text hover:bg-panel-2"
                >
                  View in 3D on Thingiverse
                </External>
              </>
            ) : model ? (
              <ModelPanel
                model={model}
                robotName={robot.name}
                hasPhoto={photo !== null}
                guideSteps={
                  data.stepByStep
                    ? guideStepTexts(data.stepByStep.sections)
                    : undefined
                }
                actions={
                  <>
                    {data.canSimulate && (
                      <Link
                        href={`/robots/${robot.slug}/try`}
                        className="inline-flex min-h-11 items-center rounded-button border-2 border-text px-4 text-[15px] font-bold text-text hover:bg-panel-2"
                      >
                        Try it in the browser
                      </Link>
                    )}
                    {data.canSimulate &&
                      data.simulationAdjustments.length > 0 && (
                        <span className="text-[13px] text-muted">
                          Physics adjusted to run in the browser
                        </span>
                      )}
                    {model.previewUrl && arScale(model) !== null && (
                      <ArButton
                        previewUrl={model.previewUrl}
                        metresPerUnit={arScale(model)!}
                        robotName={robot.name}
                      />
                    )}
                  </>
                }
              >
                {figure}
              </ModelPanel>
            ) : (
              figure
            )}
            {data.stepNote && !thing && (
              <p role="note" className="mt-2 text-[14px] text-muted">
                {data.stepNote.note}{" "}
                <External
                  href={fileUrl(robot, `${data.stepNote.originalsPath}/`)}
                  className={`inline-flex min-h-11 items-center text-text ${inlineLink}`}
                >
                  View the STEP files on GitHub
                </External>
              </p>
            )}
          </section>

          <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
              {summary && (
                <span className="text-[13px] font-bold">
                  {licenseLine(summary)}
                </span>
              )}
              {ready && (
                <span className="-rotate-[4deg] border-[1.5px] border-link px-[7px] pt-1 pb-[3px] text-[11px] leading-none font-extrabold tracking-[0.08em] whitespace-nowrap text-link uppercase [font-stretch:87%]">
                  Ready to build
                </span>
              )}
              {/* Text only, no logo until Thingiverse sends its brand
                  rules (the owner, 2026-11-05). */}
              {thing && (
                <span className="rounded-full border border-border-strong px-2.5 py-0.5 text-[12px] font-bold">
                  Partner: Thingiverse
                </span>
              )}
              {/* To the Robot ID card in "Licence and credits" (the owner,
                  2026-11-11: so people find it). */}
              {idCardData && (
                <a
                  href="#id-card"
                  className="inline-flex min-h-11 items-center text-[13px] font-bold text-link underline underline-offset-4 hover:text-link-hover"
                >
                  Robot ID
                  {idCardData.card.rbt && (
                    <span className="ml-1.5 tabular-nums">
                      {idCardData.card.rbt}
                    </span>
                  )}
                </a>
              )}
            </div>
            <h1 className="mt-2.5 text-[clamp(32px,3.2vw,44px)] leading-[1.05] font-extrabold tracking-[-0.03em] [overflow-wrap:anywhere]">
              {robot.name}
            </h1>
            <p className="mt-1 text-[15px] text-muted">
              {CATEGORY_LABELS[robot.category]}
              {robot.labels.includes("competition") && ", for competitions"}
            </p>
            {robot.summary && (
              <p className="mt-3.5 max-w-[600px] text-[17px] leading-normal text-pretty">
                {robot.summary}
              </p>
            )}

            {mainButtons()}
            <div className="mt-6">{beforeYouBuild}</div>
          </div>

          {/* The facts the card does not show: under the photo from 1024
              px, after the card on phones. */}
          <div className="max-w-[600px] min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-2">
            {projectInfo}
            <LicenseNotes data={data} where="header" />
            <AskAssistantButton className="mt-2 inline-flex min-h-11 items-center font-semibold text-link hover:text-link-hover" />
          </div>

          <div className="min-w-0 lg:col-start-2 lg:row-start-3">
            {thing ? (
              <p className="mt-3 text-[13px] leading-[1.6] text-muted">
                {thing.original ? (
                  <>
                    Original design:{" "}
                    <External
                      href={thing.original.url}
                      className={`font-semibold text-text ${inlineLink}`}
                    >
                      {thing.original.name}
                    </External>
                    , by {thing.original.by} ({thing.original.license}). This
                    page: the copy on{" "}
                  </>
                ) : (
                  <>Source: </>
                )}
                <External
                  href={thingUrl(thing)}
                  className={`font-semibold text-text ${inlineLink}`}
                >
                  Thingiverse, thing:{thing.thing}
                </External>
                , by{" "}
                <span className="font-semibold text-text">{thing.creator}</span>{" "}
                (published {longDate(thing.published)}). Its guide and files are
                also published by {robot.sourceOwner ?? "its creator"} on GitHub
                {!thing.sameCreator && (
                  <>
                    ; Robotheca has not confirmed that {thing.creator} and{" "}
                    {robot.sourceOwner} are the same person
                  </>
                )}
                . You buy the parts yourself; Robotheca doesn&apos;t sell
                robots.
              </p>
            ) : (
              <p className="mt-3 text-[13px] leading-[1.6] text-muted">
                {robot.addedVia === "SUGGESTION" && suggester ? (
                  <>
                    Suggested by{" "}
                    {suggester.login ? (
                      <External
                        href={`https://github.com/${suggester.login}`}
                        className={`font-semibold text-text ${inlineLink}`}
                      >
                        @{suggester.login}
                      </External>
                    ) : (
                      <span className="font-semibold">{suggester.name}</span>
                    )}
                    {creator && <>, created by {creator}</>}, from{" "}
                    <External
                      href={robot.sourceRepo}
                      className={`text-text ${inlineLink}`}
                    >
                      {repoLabel}
                    </External>
                  </>
                ) : robot.addedVia === "OWNER" && creator ? (
                  <>
                    Published by its creator, {creator}, from{" "}
                    <External
                      href={robot.sourceRepo}
                      className={`text-text ${inlineLink}`}
                    >
                      {repoLabel}
                    </External>
                  </>
                ) : (
                  <>
                    From{" "}
                    <External
                      href={robot.sourceRepo}
                      className={`text-text ${inlineLink}`}
                    >
                      {repoLabel}
                    </External>
                    {creator && <>, created by {creator}</>}
                  </>
                )}
                <RobotFolder robot={robot} />, pinned to commit{" "}
                <External
                  href={treeUrl(robot)}
                  className={`font-mono text-[12px] text-text ${inlineLink}`}
                >
                  {robot.sourceRef.slice(0, 7)}
                </External>
                . You buy the parts yourself; Robotheca doesn&apos;t sell
                robots.
                {checked && <> {checked}</>}
              </p>
            )}
            {data.basedOn && (
              <p className="mt-1 text-[13px] leading-[1.6] text-muted">
                Based on{" "}
                {data.basedOn.parts.map((part, i, all) => (
                  <span key={part.name}>
                    {i > 0 && (i === all.length - 1 ? " and " : ", ")}
                    {part.slug ? (
                      <Link
                        href={`/robots/${part.slug}`}
                        className={`font-semibold text-text ${inlineLink}`}
                      >
                        {part.name}
                      </Link>
                    ) : thing ? (
                      <span className="font-semibold text-text">
                        {part.name}
                      </span>
                    ) : (
                      <External
                        href={part.robotRepo}
                        className={`font-semibold text-text ${inlineLink}`}
                      >
                        {part.name}
                      </External>
                    )}
                  </span>
                ))}
                .
              </p>
            )}
            {related.length > 0 && (
              <ul
                aria-label="Other repositories of this robot"
                className="mt-1 flex flex-col gap-1 text-[13px] leading-[1.6] text-muted"
              >
                {related.map((repo) => {
                  const elsewhere = pagePlatform(repo.url);
                  return (
                    <li key={repo.url}>
                      Also on{" "}
                      {elsewhere
                        ? PLATFORM_NAMES[PLATFORM_COLUMN[elsewhere]]
                        : "GitHub"}
                      :{" "}
                      <External
                        href={repo.url}
                        className={`text-text ${inlineLink}`}
                      >
                        {repo.url.replace(/^https:\/\/(github\.com\/)?/, "")}
                      </External>
                      {repo.note && <> ({repo.note})</>}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </header>
      </Container>

      {/* The section bar stays in view; on desktop the sections sit
          beside a column of key facts (item 21, the owner, 2026-11-04). */}
      <SectionBar items={bar} className="mt-[clamp(28px,3vw,40px)]" />

      <Container className="mt-[clamp(32px,3.6vw,52px)] flex flex-col gap-[clamp(40px,4.4vw,64px)] pb-4 [&_[id]]:scroll-mt-16">
        {/* Full width below the section bar (option 1, the owner,
            2026-11-09): no side column. */}
        <div>
          <div className="flex min-w-0 flex-col gap-[clamp(40px,4.4vw,64px)]">
            <BuildGuide data={data} letter={letters.guide} />
            <RobotSection
              id="bom"
              letter={letters.bom}
              title="What to buy"
              aside={
                rows.length > 0 ? (
                  <>
                    {rows.length} {rows.length === 1 ? "line" : "lines"}
                    {bomFrom ? (
                      <>
                        , from{" "}
                        {bomFrom.url ? (
                          <External href={bomFrom.url} className={sectionLink}>
                            {bomFrom.text}
                          </External>
                        ) : (
                          bomFrom.text
                        )}
                        , read on{" "}
                        {kitDay.format(new Date(`${bomFrom.readOn}T00:00:00Z`))}
                      </>
                    ) : null}
                    {!bomFrom && files.bom && !thing && (
                      <>
                        , read from{" "}
                        <Link
                          href={filesHref(robot.slug, files.bom)}
                          rel="nofollow"
                          className={sectionLink}
                        >
                          {files.bom}
                        </Link>{" "}
                        at{" "}
                        <span className="font-mono text-[12px] text-text">
                          {robot.sourceRef.slice(0, 7)}
                        </span>
                      </>
                    )}
                  </>
                ) : undefined
              }
            >
              {rows.length > 0 ? (
                <>
                  <BomTable
                    rows={
                      // A Thingiverse design: shops named, not linked (every
                      // link leaving the page goes to Thingiverse).
                      thing
                        ? rows.map((r) => ({
                            ...r,
                            supplierUrl: null,
                            euSupplierUrl: null,
                          }))
                        : rows
                    }
                    csvHref={`/robots/${robot.slug}/bom.csv`}
                    rates={bomRates}
                    total={
                      cost?.source === "parts"
                        ? {
                            amount: cost.amount,
                            currency: cost.currency,
                            partial: cost.partial,
                          }
                        : null
                    }
                  />
                  {/* The owner, 2026-11-06: a creator's own codes said so; a
                      link with Robotheca's code says so beside the list. */}
                  {!thing && (creatorCodes || earnsCommission) && (
                    <div className="mt-3 flex flex-col gap-1 text-[14px] text-muted">
                      {creatorCodes && (
                        <p>
                          Some links in this list are the creator&apos;s own
                          affiliate links.
                        </p>
                      )}
                      {earnsCommission && <CommissionNote />}
                    </div>
                  )}
                  {(() => {
                    const line =
                      cost?.source === "parts"
                        ? cost.partial
                          ? `${unpriced} of ${needed.length} needed parts have no price in the source: the total counts the priced parts only.`
                          : needed.length < rows.length
                            ? "The total counts the needed parts only."
                            : null
                        : unpriced > 0
                          ? `${unpriced} of ${needed.length} needed parts have no price in the source, so there is no parts total.`
                          : currencies.size > 1
                            ? "Prices are in several currencies, so there is no parts total."
                            : cost
                              ? `No parts total: the cost above is the creator's own figure (${formatMoney(cost.amount, cost.currency)}).`
                              : null;
                    return line ? (
                      <p className="mt-3 text-[14px] text-muted">{line}</p>
                    ) : null;
                  })()}
                </>
              ) : thing ? (
                <p className="mt-4 text-[15px] text-muted">
                  Its parts list (a PDF) is on Thingiverse for now; the guide
                  below names the bought and machined parts.{" "}
                  <External href={thingUrl(thing)} className={inlineLink}>
                    Download on Thingiverse
                  </External>
                </p>
              ) : listDoc ? (
                <div className="mt-4 flex flex-col items-start gap-1 text-[15px]">
                  <p>
                    The parts list is a {listDoc.kind} in the repository.
                    Robotheca can&apos;t read this file, so its quantities and
                    prices are not checked here.
                  </p>
                  <External
                    href={listDoc.href}
                    className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
                  >
                    Open {listDoc.name}
                  </External>
                  {bomLinks.map((link) => (
                    <External
                      key={link.url}
                      href={link.url}
                      className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
                    >
                      {link.label ?? "Open the parts list"}
                    </External>
                  ))}
                </div>
              ) : bomLinks.length > 0 ? (
                <div className="mt-4 flex flex-col items-start gap-1 text-[15px]">
                  <p>
                    The parts list for this robot is kept outside its
                    repository.
                  </p>
                  {bomLinks.map((link) => (
                    <External
                      key={link.url}
                      href={link.url}
                      className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
                    >
                      {link.label ?? "Open the parts list"}
                    </External>
                  ))}
                </div>
              ) : onRequest ? (
                <p className="mt-4 text-[15px]">
                  <External href={onRequest.url} className={inlineLink}>
                    {onRequest.text}
                  </External>
                </p>
              ) : (
                <p className="mt-4 text-[15px] text-muted">
                  This repository has no parts list Robotheca can read yet.
                </p>
              )}
              {/* The makers' own kit (maker-kits.ts), when it has a button. */}
              {kit && <MakerKitOrder kit={kit} />}
              {!thing && <OrderBoard orderLinks={robot.orderLinks} />}
            </RobotSection>

            <Buildability
              score={data.buildability}
              facts={facts}
              letter={letters.buildability}
              note={
                <>
                  How complete the published files are for rebuilding this
                  robot, measured by Robotheca
                  {thing ? "" : ` at commit ${robot.sourceRef.slice(0, 7)}`}. It
                  isn&apos;t a rating of the robot.
                </>
              }
            />

            <Electronics data={data} letter={letters.electronics} />
            <Abilities data={data} letter={letters.abilities} />
            <WorksWithAi data={data} letter={letters.ai} />

            <RobotSection
              id="software"
              letter={letters.software}
              title="Software"
            >
              <div className="mt-4 grid gap-x-12 gap-y-6 lg:grid-cols-2">
                <div className="min-w-0">
                  <dl className="border-t border-border">
                    <Spec term="Framework">
                      {framework ?? (
                        <span className="font-normal text-muted">
                          Not stated
                        </span>
                      )}
                    </Spec>
                    {software?.ros_version && (
                      <Spec term="ROS version">{software.ros_version}</Spec>
                    )}
                    {data.languages.length > 0 && (
                      <Spec term="Languages">
                        {data.languages.map((l) => l.language).join(", ")}
                      </Spec>
                    )}
                    <Spec term="License">
                      <span className="font-mono text-[14px]">
                        {robot.softwareLicense}
                      </span>
                    </Spec>
                  </dl>
                  <p role="note" className={`mt-3 ${notice("plain")}`}>
                    Robotheca doesn&apos;t review code. Read it before running
                    it.
                  </p>
                  {(data.about?.howToRun.length ?? 0) > 0 && (
                    <>
                      <h3 className={subHeading}>
                        How to run it: Robotheca&apos;s summary
                      </h3>
                      <p className="mt-0.5 mb-1.5 text-[13px] text-muted">
                        Written by Robotheca from the project&apos;s documents,
                        not by its creator.
                      </p>
                      <ol className="flex flex-col border-t border-border">
                        {data.about!.howToRun.map((step, i) => (
                          <li
                            key={step}
                            className="grid grid-cols-[28px_minmax(0,1fr)] border-b border-border py-2 text-[15px] leading-normal"
                          >
                            <span className="font-extrabold text-muted">
                              {i + 1}
                            </span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-[17px] font-bold">
                    Software that runs on this robot
                  </h3>
                  {data.softwareLinks.length > 0 ? (
                    <ul className="mt-1 flex flex-col border-t border-border">
                      {data.softwareLinks.map((s) => (
                        <li
                          key={s.slug}
                          className="border-b border-border pb-2 text-[14px] leading-snug"
                        >
                          <Link
                            href={entryHref(s.slug)}
                            className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold hover:text-link-hover"
                          >
                            {s.name}
                            {s.kind === "AI_MODEL" && (
                              <span className="text-[13px] font-normal text-muted">
                                AI model
                              </span>
                            )}
                          </Link>
                          <p className="text-[13px] text-muted">
                            {s.relation === "CAN_RUN" && s.reason ? (
                              s.reason
                            ) : s.evidence?.href ? (
                              <External
                                href={s.evidence.href}
                                className={`break-all ${inlineLink}`}
                              >
                                {s.how}
                              </External>
                            ) : (
                              s.how
                            )}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-[14px] leading-snug text-muted">
                      No software from Robotheca&apos;s catalogue found in this
                      robot&apos;s files yet. Links come from its
                      robotheca.yaml, its dependency files read as text, or
                      Robotheca&apos;s editors.
                    </p>
                  )}
                  {data.codeFolders.length > 0 && (
                    <>
                      <h3 className={subHeading}>The code</h3>
                      <ul className="mt-1 flex flex-col border-t border-border">
                        {data.codeFolders.map((folder) => (
                          <li
                            key={folder.path}
                            className="border-b border-border"
                          >
                            <Link
                              href={filesHref(robot.slug, folder.path)}
                              rel="nofollow"
                              className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 py-1 hover:text-link-hover"
                            >
                              <span className="font-mono text-[13px] break-all">
                                {folder.path}/
                              </span>
                              <span className="text-[13px] text-muted">
                                {folder.languages.join(", ")} · {folder.files}{" "}
                                {folder.files === 1 ? "file" : "files"}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </div>
            </RobotSection>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,480px),1fr))] gap-x-12 gap-y-10">
              <RobotSection
                id="files"
                letter={letters.files}
                title="Free files"
                aside={
                  thing ? undefined : (
                    <Link
                      href={filesHref(robot.slug, robot.folder ?? "")}
                      rel="nofollow"
                      className={sectionLink}
                    >
                      Browse all files
                    </Link>
                  )
                }
              >
                {thing && (
                  <p className="mb-2 text-[15px]">
                    The design&apos;s files are on Thingiverse.{" "}
                    <External href={thingUrl(thing)} className={inlineLink}>
                      Download on Thingiverse
                    </External>
                  </p>
                )}
                <ul className="flex flex-col">
                  {(thing ? [] : quickLinks).map((l) => (
                    <li key={l.label} className="border-b border-border">
                      <Link
                        href={filesHref(robot.slug, l.path)}
                        rel="nofollow"
                        className="flex min-h-11 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5 hover:text-link-hover"
                      >
                        <span className="text-[15px] font-semibold">
                          {l.label}
                        </span>
                        <span className="font-mono text-[12px] [overflow-wrap:anywhere] text-muted">
                          {l.path}
                        </span>
                      </Link>
                    </li>
                  ))}
                  <li className="border-b border-border">
                    <a
                      href={`/robots/${robot.slug}/robotheca.yaml`}
                      className="flex min-h-11 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5 hover:text-link-hover"
                    >
                      <span className="text-[15px] font-semibold">
                        Robotheca metadata
                      </span>
                      <span className="font-mono text-[12px] text-muted">
                        robotheca.yaml
                      </span>
                    </a>
                  </li>
                </ul>
                {!thing && (
                  <p className="mt-2 text-[13px] text-muted">
                    Every file of the project, at commit{" "}
                    {robot.sourceRef.slice(0, 7)}.
                  </p>
                )}
                {externalLinks.length > 0 && !thing && (
                  <>
                    <h3 className={subHeading}>Elsewhere</h3>
                    <p className="mt-0.5 text-[13px] text-muted">
                      Listed in robotheca.yaml, outside the repository.
                    </p>
                    <ul className="mt-1 flex flex-col border-t border-border">
                      {externalLinks.map((link) => (
                        <li key={link.url} className="border-b border-border">
                          <External
                            href={link.url}
                            className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 py-1 hover:text-link-hover"
                          >
                            <span className="text-[15px] font-semibold">
                              {link.label ?? LINK_TYPES[link.type]}
                            </span>
                            {link.label && (
                              <span className="text-[13px] text-muted">
                                {LINK_TYPES[link.type]}
                              </span>
                            )}
                          </External>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </RobotSection>

              <RobotSection
                id="community"
                letter={letters.community}
                title="Community"
              >
                <ul className="flex flex-col">
                  {thing && (
                    <li className="border-b border-border">
                      <External
                        href={thingUrl(thing)}
                        className="flex min-h-11 items-center justify-between gap-4 py-1 text-[15px] font-semibold hover:text-link-hover"
                      >
                        Ask the creator on Thingiverse
                        <span aria-hidden="true">↗</span>
                      </External>
                    </li>
                  )}
                  {!thing && (
                    <>
                      <li className="border-b border-border">
                        <External
                          href={issuesUrl(robot)}
                          className="flex min-h-11 items-center justify-between gap-4 py-1 text-[15px] font-semibold hover:text-link-hover"
                        >
                          Issues on GitHub
                          <span aria-hidden="true">↗</span>
                        </External>
                      </li>
                      <li className="border-b border-border">
                        <External
                          href={pullsUrl(robot)}
                          className="flex min-h-11 items-center justify-between gap-4 py-1 text-[15px] font-semibold hover:text-link-hover"
                        >
                          Pull requests on GitHub
                          <span aria-hidden="true">↗</span>
                        </External>
                      </li>
                    </>
                  )}
                  <li className="border-b border-border">
                    <Link
                      href={`/robots/${robot.slug}/manage`}
                      className="flex min-h-11 items-center py-1 text-[15px] font-semibold hover:text-link-hover"
                    >
                      Are you the creator? Manage this robot
                    </Link>
                  </li>
                  {correctionsShown() && (
                    <li className="border-b border-border">
                      <Link
                        href={`/robots/${robot.slug}/outdated`}
                        className="flex min-h-11 items-center py-1 text-[15px] font-semibold hover:text-link-hover"
                      >
                        Report outdated info
                      </Link>
                    </li>
                  )}
                  <li className="border-b border-border">
                    <Link
                      href={`/robots/${robot.slug}/report`}
                      className="flex min-h-11 items-center py-1 text-[15px] text-muted hover:text-link-hover"
                    >
                      Report this robot
                    </Link>
                  </li>
                </ul>
                <p className="mt-2 text-[13px] text-muted">
                  {thing
                    ? "Questions go to the creator on Thingiverse."
                    : "Questions and improvements go to the creator's repository."}
                </p>
                {!thing && <ReadmeBadges slug={robot.slug} />}
              </RobotSection>
            </div>

            <RobotSection id="licence" title="Licence and credits">
              {/* The Robot ID card's front (brief 4; its place, the owner's
                  choice B of 2026-11-11): the robot's identity with its
                  licences and credits; the header's "Robot ID" link leads
                  here. */}
              {idCardData && (
                <div
                  id="id-card"
                  className="mt-4 mb-6 max-w-[760px] scroll-mt-16"
                >
                  <RobotIdCard
                    card={idCardData.card}
                    qr={qrPath(idCardData.url)}
                    url={idCardData.url}
                    withheldMessage={idCardData.noPhotoMessage}
                  />
                </div>
              )}
              <dl className="mt-1">
                {robot.hardwareLicense === robot.softwareLicense ? (
                  <Spec term="Licenses">
                    {licenseValue(robot.hardwareLicense, custom)}
                    <span className="font-normal">, hardware and software</span>
                  </Spec>
                ) : (
                  <>
                    <Spec term="Hardware license">
                      {licenseValue(robot.hardwareLicense, custom)}
                    </Spec>
                    <Spec term="Software license">
                      {licenseValue(robot.softwareLicense, custom)}
                      <SoftwareFrom elsewhere={elsewhere} />
                    </Spec>
                  </>
                )}
                {robot.documentationLicense && (
                  <Spec term="Documentation license">
                    {licenseValue(robot.documentationLicense, custom)}
                  </Spec>
                )}
                <Spec term="Commercial use">{commercialUseWords(robot)}</Spec>
                {byb.credits.length > 0 && (
                  <Spec term="Corrections">
                    <ul>
                      {byb.credits.map((c, i) => (
                        <li key={i} className="font-normal">
                          <span className="font-semibold">
                            {fieldLabel(c.field)}
                          </span>
                          , by {c.name ?? "a Robotheca member"} (
                          {cardDay(c.decidedAt)})
                        </li>
                      ))}
                    </ul>
                  </Spec>
                )}
                <Spec term="Made by">
                  {/* A sentence: its links follow the text (WCAG 2.5.8's
                      inline exception), as in the header's credit line. */}
                  <p>
                    {thing ? (
                      <>
                        {thing.creator}
                        <span className="font-normal">
                          , on{" "}
                          <External
                            href={thingUrl(thing)}
                            className={`text-text ${inlineLink}`}
                          >
                            Thingiverse, thing:{thing.thing}
                          </External>
                        </span>
                      </>
                    ) : (
                      <>
                        {creator ?? "Its creator"}
                        <span className="font-normal">
                          , in{" "}
                          <External
                            href={robot.sourceRepo}
                            className={`break-all text-text ${inlineLink}`}
                          >
                            {repoLabel}
                          </External>
                          <RobotFolder robot={robot} /> at commit{" "}
                          <span className="font-mono text-[13px]">
                            {robot.sourceRef.slice(0, 7)}
                          </span>
                        </span>
                      </>
                    )}
                  </p>
                </Spec>
              </dl>
            </RobotSection>

            {data.canSimulate && !thing && (
              <SimulationSection
                slug={robot.slug}
                name={robot.name}
                simReady={data.simReady}
                lerobot={data.softwareLinks.some((l) => l.slug === "lerobot")}
                files={data.simulationFiles}
              />
            )}
          </div>
        </div>

        {/* Related for a reason the page can say (track A, B13); the
            same type is the row below. */}
        <RelatedRobots robots={relatedRobots} />

        {/* Several robots in one repository (track A, 1.1). */}
        <AlsoInRepository robots={data.alsoInRepository} />

        {similar.length > 0 && (
          <section aria-labelledby="similar-title">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5 border-b-2 border-text pb-2.5">
              <h2
                id="similar-title"
                className="text-[clamp(22px,2vw,26px)] leading-[1.2] font-extrabold tracking-[-0.02em]"
              >
                Other {CATEGORY_PLURALS[robot.category].toLowerCase()}
              </h2>
              <Link
                href={categoryScope(robot.category).path}
                className={`text-[14px] ${sectionLink}`}
              >
                All {sameType.length + 1}{" "}
                {CATEGORY_PLURALS[robot.category].toLowerCase()}
              </Link>
            </div>
            <ul className="mt-[18px] grid grid-cols-2 gap-5 min-[600px]:grid-cols-3 min-[900px]:grid-cols-4 min-[1200px]:grid-cols-5">
              {similar.map((r, i) => (
                <li key={r.slug} className={similarClass(i)}>
                  <RobotCard robot={r} rateDate={rateDate} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <RateNote rateDate={rateDate} />
      </Container>
    </div>
  );
}
