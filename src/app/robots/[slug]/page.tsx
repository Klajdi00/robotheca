import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type BomRow, BomTable } from "@/components/robots/bom-table";
import { ExecutablesNote } from "@/components/robots/executables-note";
import { Abilities } from "@/components/robots/sections/abilities";
import { WorksWithAi } from "@/components/robots/sections/works-with-ai";
import {
  AskAssistantButton,
  AssistantRobot,
} from "@/components/assistant/assistant";
import { BuildGuide } from "@/components/robots/sections/build-guide";
import { assistantOpen } from "@/lib/assistant/flag";
import { getUser, isAdmin } from "@/lib/session";
import {
  Buildability,
  labelTone,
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
import { ArButton } from "@/components/robots/model-viewer/ar-button";
import { ModelPanel } from "@/components/robots/model-viewer/panel";
import {
  External,
  inlineLink,
  linkStyle,
  panel,
} from "@/components/robots/page-ui";
import { ReadmeBadges } from "@/components/robots/readme-badges";
import { NoPhoto, RobotImage } from "@/components/robots/robot-photo";
import { getRobotPage, type RobotPageData } from "@/lib/data/robots";
import { arScale } from "@/lib/model/ar";
import { formatMoney } from "@/lib/money/format";
import { classifyRobotLicenses } from "@/lib/licenses";
import { REASON_NOTE, USE_LABEL } from "@/components/robots/license-notes";
import { HostedElsewhere } from "@/components/robots/hosted-elsewhere";
import {
  PLATFORM_COLUMN,
  PLATFORM_NAMES,
  pagePlatform,
} from "@/lib/robots/listing";
import { filesHref } from "@/lib/robots/repo-files";
import { chosenOnRobotheca } from "@/lib/robots/chosen-licenses";
import type { ExternalLinkType } from "@/lib/robot-yaml";
import {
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
import { categoryScope } from "@/lib/robots/collections";
import { OrderBoard } from "@/components/robots/order-board";
import { entryHref } from "@/lib/software/public";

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
    openGraph: {
      title,
      description,
      type: "article",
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
};

const FRAMEWORKS: Record<string, string> = {
  lerobot: "LeRobot",
  ros2: "ROS 2",
  ros: "ROS",
  openframeworks: "openFrameworks",
};

function hours(n: number) {
  return `${n.toLocaleString("en")} ${n === 1 ? "hour" : "hours"}`;
}

function Licenses({ data }: { data: RobotPageData }) {
  const { robot, closedParts } = data;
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

  const custom = (robot.customLicenses ?? {}) as unknown as CustomLicenses;
  const licenseValue = (expression: string) => {
    // NONE: the repository has no license file (Phase 7 imports).
    if (expression.toUpperCase() === "NONE") {
      return <span className="font-semibold">No license</span>;
    }
    // A license an admin read by hand (2026-10-10).
    const read = custom[expression];
    if (read) {
      return (
        <span className="flex flex-col py-1">
          <External
            href={read.url}
            className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
          >
            {read.name}
          </External>
          <span className="text-[12px] text-muted">
            Custom license, read by Robotheca
          </span>
        </span>
      );
    }
    const href = spdxUrl(expression);
    return href ? (
      <External
        href={href}
        className={`inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
      >
        {expression}
      </External>
    ) : (
      <span className="font-semibold">{expression}</span>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 text-[14px]">
        <dt className="text-muted">Hardware license</dt>
        <dd className="flex min-h-11 items-center">
          {licenseValue(robot.hardwareLicense)}
        </dd>
        <dt className="text-muted">Software license</dt>
        <dd className="flex min-h-11 items-center">
          {licenseValue(robot.softwareLicense)}
        </dd>
        {robot.documentationLicense && (
          <>
            <dt className="text-muted">Documentation license</dt>
            <dd className="flex min-h-11 items-center">
              {licenseValue(robot.documentationLicense)}
            </dd>
          </>
        )}
        <dt className="text-muted">Commercial use</dt>
        <dd
          className={`flex min-h-11 items-center font-semibold ${
            use === "YES" ? "text-success" : "text-warning"
          }`}
        >
          {USE_LABEL[use]}
        </dd>
      </dl>
      {note && (
        <p
          role="note"
          className="rounded-card bg-warning-bg px-3 py-2 text-[13px] leading-snug text-warning"
        >
          {note}
        </p>
      )}
      {chosenHere.length > 0 && (
        <p
          role="note"
          className="rounded-card bg-panel-2 px-3 py-2 text-[13px] leading-snug text-text-2"
        >
          The creator chose the {chosenHere.join(" and ")} license
          {chosenHere.length > 1 ? "s" : ""} on Robotheca; the repository has no
          license file for {chosenHere.length > 1 ? "them" : "it"} yet.
        </p>
      )}
      {folders.length > 0 && (
        <p
          role="note"
          className="rounded-card bg-panel-2 px-3 py-2 text-[13px] leading-snug text-text-2"
        >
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
          aria-labelledby="closed-parts-title"
          className="rounded-card bg-warning-bg px-3 py-2 text-[13px] leading-snug text-warning"
        >
          <p id="closed-parts-title" className="font-bold">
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
      {executables && <ExecutablesNote files={executables} repo={robot} />}
    </div>
  );
}

export default async function RobotPage({
  params,
}: PageProps<"/robots/[slug]">) {
  const { slug } = await params;
  const [data, user] = await Promise.all([getRobotPage(slug), getUser()]);
  if (!data) notFound();
  // A robot hosted outside GitHub: a listing typed by hand, with none of
  // the sections read from a repository (docs/HOSTED_ELSEWHERE.md).
  if (data.robot.sourcePlatform !== "GITHUB") {
    return <HostedElsewhere data={data} />;
  }
  // The build assistant, while it is open to this visitor (ASSISTANT_ENABLED).
  const assistant = assistantOpen(isAdmin(user));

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
  const bomLinks = externalLinks.filter((l) => l.type === "bom");
  const repoLabel = robot.sourceRepo.replace("https://", "");
  const related = (robot.relatedRepos as RelatedRepo[] | null) ?? [];
  const suggester = data.suggestedBy;
  const creator = robot.sourceOwner && (
    <External
      href={`https://github.com/${robot.sourceOwner}`}
      className={`font-semibold ${inlineLink}`}
    >
      @{robot.sourceOwner}
    </External>
  );
  const specItems = formatSpecs(specs);
  const framework =
    software?.framework &&
    (FRAMEWORKS[software.framework] ?? software.framework);
  const printable = hasPrintableParts(data.buildability, robot.tools);
  // What decides the score's label besides the score (scoreLabel).
  const facts = { ...labelFacts(robot), noCost: cost === null };
  // "Open source" only when both licenses let anyone reuse the work: not
  // for no license, non-commercial or no-derivatives terms.
  const licenses = classifyRobotLicenses({
    hardware: robot.hardwareLicense,
    software: robot.softwareLicense,
  });
  const openSource = [licenses.hardware, licenses.software].every(
    (c) => c.reason === "allowed",
  );
  const noLicense = [robot.hardwareLicense, robot.softwareLicense].some(
    (l) => l.toUpperCase() === "NONE",
  );
  const rows: BomRow[] = robot.bomItems.map((i) => ({
    position: i.position,
    name: i.name,
    category: i.category,
    quantity: i.quantity,
    unit: i.unit,
    unitPrice: i.unitPrice,
    totalPrice: i.totalPrice,
    currency: i.currency,
    supplier: i.supplier,
    supplierUrl: i.supplierUrl,
    euSupplierUrl: i.euSupplierUrl,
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

  const sections = [
    { id: "overview", label: "Overview" },
    { id: "photo", label: model ? "Photo and 3D" : "Photo" },
    ...(data.about?.capabilities.length
      ? [{ id: "abilities", label: "What it can do" }]
      : []),
    ...(data.ai.length ? [{ id: "ai", label: "Works with AI" }] : []),
    { id: "bom", label: "Bill of materials" },
    { id: "guide", label: "Build guide" },
    ...(hasElectronics(data)
      ? [{ id: "electronics", label: "Wiring and electronics" }]
      : []),
    ...(data.buildability
      ? [{ id: "buildability", label: "Buildability" }]
      : []),
    { id: "software", label: "Software" },
    { id: "files", label: "Project files" },
    { id: "community", label: "Community" },
  ];

  return (
    <div className="flex-1 bg-bg text-text">
      <div className="mx-auto flex w-full max-w-page flex-col lg:flex-row">
        <nav
          aria-label="Robot sections"
          className="flex gap-1 overflow-x-auto border-b border-border px-4 py-2 sm:px-7 lg:sticky lg:top-0 lg:h-fit lg:w-[200px] lg:flex-none lg:flex-col lg:border-r lg:border-b-0 lg:px-3 lg:py-5"
        >
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="inline-flex min-h-11 flex-none items-center rounded-button px-3 text-[14px] whitespace-nowrap text-text-2 hover:bg-panel hover:text-text"
            >
              {s.label}
            </a>
          ))}
          {/* The mascot's chat, about this robot (the owner, 2026-10-24). */}
          {assistant && (
            <AskAssistantButton className="inline-flex min-h-11 flex-none items-center rounded-button px-3 text-left text-[14px] font-semibold whitespace-nowrap text-link hover:bg-panel hover:text-link-hover" />
          )}
        </nav>
        {assistant && (
          <AssistantRobot robot={{ slug: robot.slug, name: robot.name }} />
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-5 px-4 pt-5 pb-14 sm:px-7">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link
                  href="/explore"
                  className="inline-flex min-h-11 items-center text-text-2 hover:text-text"
                >
                  Robots
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li>
                <Link
                  href={categoryScope(robot.category).path}
                  className="inline-flex min-h-11 items-center text-text-2 hover:text-text"
                >
                  {CATEGORY_PLURALS[robot.category]}
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li aria-current="page" className="text-text">
                {robot.name}
              </li>
            </ol>
          </nav>

          <header
            id="overview"
            className="flex scroll-mt-4 flex-wrap gap-x-8 gap-y-5"
          >
            <div className="flex min-w-0 flex-[999_1_480px] flex-col gap-3">
              <h1 className="text-[clamp(32px,3.4vw,42px)] leading-tight font-extrabold">
                {robot.name}
              </h1>
              <p className="max-w-[65ch] text-[17px] leading-relaxed text-text-2">
                {robot.summary}
              </p>
              <ul
                aria-label="Tags"
                className="flex flex-wrap gap-2 text-[13px]"
              >
                <li className="rounded-chip border border-border-strong px-2.5 py-1 text-text-2">
                  {CATEGORY_LABELS[robot.category]}
                </li>
                {openSource && (
                  <li className="rounded-chip border border-border-strong px-2.5 py-1 text-text-2">
                    Open source
                  </li>
                )}
                {noLicense && (
                  <li className="rounded-chip bg-warning-bg px-2.5 py-1 font-semibold text-warning">
                    No license: all rights reserved by the creator
                  </li>
                )}
                {robot.labels.includes("work_in_progress") && (
                  <li className="rounded-chip bg-warning-bg px-2.5 py-1 font-semibold text-warning">
                    Work in progress
                  </li>
                )}
                {robot.labels.includes("competition") && (
                  <li className="rounded-chip border border-border-strong px-2.5 py-1 font-semibold text-text-2">
                    Competition robot
                  </li>
                )}
                {data.ai.length > 0 && (
                  <li className="rounded-chip border border-border-strong px-2.5 py-1 font-semibold text-text-2">
                    Works with AI
                  </li>
                )}
                {framework && (
                  <li className="rounded-chip border border-border-strong px-2.5 py-1 text-text-2">
                    {framework}
                  </li>
                )}
                {files.urdf && (
                  <li className="rounded-chip border border-border-strong px-2.5 py-1 text-text-2">
                    3D model (URDF)
                  </li>
                )}
                {printable && (
                  <li className="rounded-chip border border-border-strong px-2.5 py-1 text-text-2">
                    3D printable
                  </li>
                )}
                {robot.testedOnHardware && (
                  <li className="inline-flex items-center gap-1.5 rounded-chip bg-success-bg px-2.5 py-1 font-semibold text-success">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5 9-10" />
                    </svg>
                    Tested on real hardware
                  </li>
                )}
              </ul>
              <p className="text-[14px] leading-relaxed text-muted">
                {robot.addedVia === "SUGGESTION" && suggester ? (
                  <>
                    Suggested by{" "}
                    {suggester.login ? (
                      <External
                        href={`https://github.com/${suggester.login}`}
                        className={`font-semibold ${inlineLink}`}
                      >
                        @{suggester.login}
                      </External>
                    ) : (
                      <span className="font-semibold">{suggester.name}</span>
                    )}
                    {creator && <>, created by {creator}</>}, from{" "}
                    <External href={robot.sourceRepo} className={inlineLink}>
                      {repoLabel}
                    </External>
                  </>
                ) : robot.addedVia === "OWNER" && creator ? (
                  <>
                    Published by its creator, {creator}, from{" "}
                    <External href={robot.sourceRepo} className={inlineLink}>
                      {repoLabel}
                    </External>
                  </>
                ) : (
                  <>
                    Added from{" "}
                    <External href={robot.sourceRepo} className={inlineLink}>
                      {repoLabel}
                    </External>
                    {creator && <>, created by {creator}</>}
                  </>
                )}
                . Pinned to commit{" "}
                <External
                  href={treeUrl(robot)}
                  className={`font-mono ${inlineLink}`}
                >
                  {robot.sourceRef.slice(0, 7)}
                </External>
                .
              </p>
              {related.length > 0 && (
                <ul
                  aria-label="Other repositories of this robot"
                  className="flex flex-col gap-1 text-[14px] leading-relaxed text-muted"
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
                        <External href={repo.url} className={inlineLink}>
                          {repo.url.replace(/^https:\/\/(github\.com\/)?/, "")}
                        </External>
                        {repo.note && <> ({repo.note})</>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex flex-[1_1_300px] flex-col gap-4">
              <div className="flex flex-wrap gap-2.5">
                <External
                  href={forkUrl(robot)}
                  className="inline-flex h-11 items-center gap-2 rounded-button border border-border-strong px-4 text-[15px] font-semibold hover:bg-panel"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <circle cx="6" cy="5" r="2" />
                    <circle cx="18" cy="5" r="2" />
                    <circle cx="12" cy="19" r="2" />
                    <path d="M6 7v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7M12 12v5" />
                  </svg>
                  Fork<span className="sr-only"> on GitHub</span>
                </External>
                <a
                  href={archiveUrl(robot)}
                  className="inline-flex h-11 items-center gap-2 rounded-button bg-accent px-4.5 text-[15px] font-bold text-white hover:brightness-110"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
                  </svg>
                  Download
                  <span className="sr-only">
                    {" "}
                    the files at this commit (.zip)
                  </span>
                </a>
              </div>
              <Licenses data={data} />
            </div>
          </header>

          <div className="flex flex-wrap items-start gap-5">
            <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-5">
              <section
                id="photo"
                aria-labelledby="photo-title"
                className="scroll-mt-4 overflow-hidden rounded-panel border border-border bg-panel"
              >
                <h2 id="photo-title" className="sr-only">
                  {model ? "Photo and 3D model" : "Photo"}
                </h2>
                {model ? (
                  <ModelPanel
                    model={model}
                    robotName={robot.name}
                    hasPhoto={photo !== null}
                    actions={
                      <>
                        {data.canSimulate && (
                          <Link
                            href={`/robots/${robot.slug}/try`}
                            className="inline-flex min-h-11 items-center gap-2 rounded-button border border-border-strong px-4 text-[15px] font-semibold text-text hover:bg-selected"
                          >
                            Try it in the browser
                          </Link>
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
                    <figure>
                      <div className="relative h-[clamp(260px,42vw,440px)] stage">
                        {photo ? (
                          <RobotImage
                            src={photo.src}
                            alt={photo.alt}
                            sizes="(max-width: 1024px) 100vw, 800px"
                            fit="contain"
                            eager
                          />
                        ) : (
                          <NoPhoto
                            tone="dark"
                            message={
                              data.photoWithheld
                                ? "Its license doesn't let Robotheca show its photos."
                                : "This repository has no photo of the robot yet."
                            }
                            className="absolute inset-0"
                          />
                        )}
                      </div>
                      {!photo && data.photoWithheld && (
                        <figcaption className="flex min-h-11 flex-wrap items-center gap-x-1.5 border-t border-border px-4 text-[13px] text-muted">
                          <External
                            href={robot.sourceRepo}
                            className={`inline-flex min-h-11 items-center ${inlineLink}`}
                          >
                            See the photos on GitHub
                          </External>
                        </figcaption>
                      )}
                      {photo && (
                        <figcaption className="flex min-h-11 flex-wrap items-center gap-x-1.5 border-t border-border px-4 text-[13px] text-muted">
                          Photo:
                          {photo.credit.owner ? (
                            <External
                              href={`https://github.com/${photo.credit.owner}`}
                              className={`inline-flex min-h-11 items-center ${inlineLink}`}
                            >
                              @{photo.credit.owner}
                            </External>
                          ) : (
                            repoLabel
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{photo.credit.license}</span>
                          <span aria-hidden="true">·</span>
                          <External
                            href={photo.credit.fileUrl}
                            className={`inline-flex min-h-11 items-center ${inlineLink}`}
                          >
                            source file
                          </External>
                        </figcaption>
                      )}
                    </figure>
                  </ModelPanel>
                ) : (
                  <figure>
                    <div className="relative h-[clamp(260px,42vw,440px)] stage">
                      {photo ? (
                        <RobotImage
                          src={photo.src}
                          alt={photo.alt}
                          sizes="(max-width: 1024px) 100vw, 800px"
                          fit="contain"
                          eager
                        />
                      ) : (
                        <NoPhoto
                          tone="dark"
                          message={
                            data.photoWithheld
                              ? "Its license doesn't let Robotheca show its photos."
                              : "This repository has no photo of the robot yet."
                          }
                          className="absolute inset-0"
                        />
                      )}
                    </div>
                    {!photo && data.photoWithheld && (
                      <figcaption className="flex min-h-11 flex-wrap items-center gap-x-1.5 border-t border-border px-4 text-[13px] text-muted">
                        <External
                          href={robot.sourceRepo}
                          className={`inline-flex min-h-11 items-center ${inlineLink}`}
                        >
                          See the photos on GitHub
                        </External>
                      </figcaption>
                    )}
                    {photo && (
                      <figcaption className="flex min-h-11 flex-wrap items-center gap-x-1.5 border-t border-border px-4 text-[13px] text-muted">
                        Photo:
                        {photo.credit.owner ? (
                          <External
                            href={`https://github.com/${photo.credit.owner}`}
                            className={`inline-flex min-h-11 items-center ${inlineLink}`}
                          >
                            @{photo.credit.owner}
                          </External>
                        ) : (
                          repoLabel
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{photo.credit.license}</span>
                        <span aria-hidden="true">·</span>
                        <External
                          href={photo.credit.fileUrl}
                          className={`inline-flex min-h-11 items-center ${inlineLink}`}
                        >
                          source file
                        </External>
                      </figcaption>
                    )}
                  </figure>
                )}
                {data.stepNote && (
                  <p
                    role="note"
                    className="border-t border-border px-4 py-3 text-[14px] text-text-2"
                  >
                    {data.stepNote.note}{" "}
                    <External
                      href={fileUrl(robot, `${data.stepNote.originalsPath}/`)}
                      className={`inline-flex min-h-11 items-center ${inlineLink}`}
                    >
                      View the STEP files on GitHub
                    </External>
                  </p>
                )}
              </section>

              {specItems.length > 0 && (
                <dl
                  aria-label="Specifications"
                  className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5"
                >
                  {specItems.map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-col gap-0.5 rounded-card border border-border bg-panel p-3.5"
                    >
                      <dt className="text-[13px] text-muted">{item.label}</dt>
                      <dd className="text-[16px] font-bold">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <Abilities data={data} />
              <WorksWithAi data={data} />

              <section
                id="bom"
                aria-labelledby="bom-title"
                className={`min-w-0 scroll-mt-4 ${panel}`}
              >
                <div className="mb-3 flex flex-wrap items-center gap-2.5">
                  <h2 id="bom-title" className="text-[19px] font-extrabold">
                    Bill of materials
                  </h2>
                  {rows.length > 0 && (
                    <span className="rounded-chip bg-chip px-2 py-0.5 text-[13px] text-text-2">
                      {rows.length} parts
                    </span>
                  )}
                </div>
                {rows.length > 0 ? (
                  <>
                    <BomTable
                      rows={rows}
                      csvHref={`/robots/${robot.slug}/bom.csv`}
                      rates={bomRates}
                    />
                    <p className="mt-3 text-[13px] text-text-2">
                      {cost?.source === "parts"
                        ? cost.partial
                          ? `Priced parts: ${formatMoney(cost.amount, cost.currency)}; ${unpriced} of ${needed.length} needed parts have no price in the source.`
                          : `Parts total: ${formatMoney(cost.amount, cost.currency)}${needed.length < rows.length ? ", needed parts only" : ""}.`
                        : unpriced > 0
                          ? `${unpriced} of ${needed.length} needed parts have no price in the source, so there is no parts total.`
                          : currencies.size > 1
                            ? "Prices are in several currencies, so there is no parts total."
                            : null}{" "}
                      {files.bom && (
                        <>
                          Read from{" "}
                          <Link
                            href={filesHref(robot.slug, files.bom)}
                            className={inlineLink}
                          >
                            {files.bom}
                          </Link>{" "}
                          at the pinned commit.
                        </>
                      )}
                    </p>
                  </>
                ) : bomLinks.length > 0 ? (
                  <div className="flex flex-col items-start gap-1 rounded-card border border-dashed border-border-strong p-5 text-[15px] text-text-2">
                    <p className="mb-2">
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
                ) : (
                  <p className="rounded-card border border-dashed border-border-strong p-5 text-[15px] text-text-2">
                    This repository has no parts list Robotheca can read yet.
                  </p>
                )}
              </section>

              <BuildGuide data={data} />

              <Electronics data={data} />
            </div>

            <aside
              aria-label="About this robot"
              className="flex min-w-0 flex-[1_1_280px] flex-col gap-5"
            >
              <section aria-labelledby="info-title" className={panel}>
                <h2 id="info-title" className="mb-3 text-[19px] font-extrabold">
                  Project information
                </h2>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[14px]">
                  <dt className="text-muted">Difficulty</dt>
                  <dd className="font-semibold">
                    {LEVEL_LABELS[robot.difficulty]}
                  </dd>
                  {robot.handsOnHours !== null && (
                    <>
                      <dt className="text-muted">Hands-on time</dt>
                      <dd>{hours(robot.handsOnHours)}</dd>
                    </>
                  )}
                  {robot.printHours !== null && (
                    <>
                      <dt className="text-muted">Print time</dt>
                      <dd>{hours(robot.printHours)}</dd>
                    </>
                  )}
                  <dt className="text-muted">Estimated cost</dt>
                  <dd>
                    {cost ? (
                      <>
                        {cost.partial && (
                          <span className="font-semibold">From </span>
                        )}
                        <Price
                          amount={cost.amount}
                          min={cost.min}
                          under={cost.under}
                          currency={cost.currency}
                          eur={costEur}
                          rateDate={rates?.date ?? null}
                          className="font-semibold"
                        />
                        {cost.note && (
                          <span className="block text-[13px] text-muted">
                            {cost.note}.
                          </span>
                        )}
                        <span className="block text-[12px] text-muted">
                          {cost.source === "stated"
                            ? `As stated by the creator in ${cost.path}.`
                            : cost.source === "readme"
                              ? "As stated by the creator."
                              : cost.partial
                                ? "Total of the priced parts."
                                : "Total of the parts list."}
                        </span>
                      </>
                    ) : (
                      <span className="text-muted">Not stated</span>
                    )}
                  </dd>
                  {data.buildability && (
                    <>
                      <dt className="text-muted">Buildability</dt>
                      <dd>
                        <a
                          href="#buildability"
                          className={`-my-3 inline-flex min-h-11 items-center font-semibold ${linkStyle}`}
                        >
                          {data.buildability.total}/100
                        </a>
                        <span
                          className={`block text-[13px] font-semibold ${labelTone(data.buildability.total, facts)}`}
                        >
                          {scoreLabel(data.buildability.total, facts)}
                        </span>
                      </dd>
                    </>
                  )}
                  <dt className="text-muted">Parts</dt>
                  <dd>
                    {rows.length > 0
                      ? rows.length
                      : bomLinks.length > 0
                        ? "External list"
                        : "–"}
                  </dd>
                  {robot.tools.length > 0 && (
                    <>
                      <dt className="text-muted">Tools</dt>
                      <dd>{robot.tools.join(", ")}</dd>
                    </>
                  )}
                </dl>
              </section>

              <OrderBoard orderLinks={robot.orderLinks} />

              <Buildability
                score={data.buildability}
                facts={facts}
                note={
                  <>
                    How complete the published files are for rebuilding this
                    robot, measured by Robotheca at commit{" "}
                    {robot.sourceRef.slice(0, 7)}. It isn&apos;t a rating of the
                    robot.
                  </>
                }
              />

              <section
                id="software"
                aria-labelledby="software-title"
                className={`scroll-mt-4 ${panel}`}
              >
                <h2
                  id="software-title"
                  className="mb-3 text-[19px] font-extrabold"
                >
                  Software
                </h2>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[14px]">
                  <dt className="text-muted">Framework</dt>
                  <dd>{framework ?? "Not stated"}</dd>
                  {software?.ros_version && (
                    <>
                      <dt className="text-muted">ROS version</dt>
                      <dd>{software.ros_version}</dd>
                    </>
                  )}
                  {data.languages.length > 0 && (
                    <>
                      <dt className="text-muted">Languages</dt>
                      <dd>
                        {data.languages.map((l) => l.language).join(", ")}
                      </dd>
                    </>
                  )}
                  <dt className="text-muted">License</dt>
                  <dd className="font-mono">{robot.softwareLicense}</dd>
                </dl>
                <h3 className="mt-4 text-[15px] font-bold">
                  Software that runs on this robot
                </h3>
                {data.softwareLinks.length > 0 ? (
                  <ul className="mt-1 flex flex-col gap-1.5">
                    {data.softwareLinks.map((s) => (
                      <li key={s.slug} className="text-[14px] leading-snug">
                        <Link
                          href={entryHref(s.slug)}
                          className={`inline-flex min-h-11 items-center gap-2 font-semibold ${linkStyle}`}
                        >
                          {s.name}
                          {s.kind === "AI_MODEL" && (
                            <span className="rounded-chip border border-border-strong px-1.5 py-0.5 text-[11px] font-semibold text-text-2">
                              AI model
                            </span>
                          )}
                        </Link>
                        <p className="text-[12px] text-muted">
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
                  <p className="mt-1 text-[13px] leading-snug text-muted">
                    No software from Robotheca&apos;s catalogue found in this
                    robot&apos;s files yet. Links come from its robot.yaml, its
                    dependency files read as text, or Robotheca&apos;s editors.
                  </p>
                )}
                {data.codeFolders.length > 0 && (
                  <>
                    <h3 className="mt-4 text-[15px] font-bold">The code</h3>
                    <ul className="flex flex-col">
                      {data.codeFolders.map((folder) => (
                        <li key={folder.path}>
                          <Link
                            href={filesHref(robot.slug, folder.path)}
                            className={`flex min-h-11 flex-wrap items-center gap-x-2 ${linkStyle}`}
                          >
                            <span className="font-mono break-all">
                              {folder.path}/
                            </span>
                            <span className="text-[12px] text-muted">
                              {folder.languages.join(", ")} · {folder.files}{" "}
                              {folder.files === 1 ? "file" : "files"}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {(data.about?.howToRun.length ?? 0) > 0 && (
                  <>
                    <h3 className="mt-4 text-[15px] font-bold">
                      How to run it
                    </h3>
                    <p className="mb-1.5 text-[13px] text-muted">
                      Written by Robotheca from the project&apos;s documents.
                    </p>
                    <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-[14px] leading-snug text-text-2">
                      {data.about!.howToRun.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </>
                )}
                <p
                  role="note"
                  className="mt-3 rounded-card bg-panel-2 px-3 py-2 text-[13px] leading-snug text-text-2"
                >
                  Robotheca doesn&apos;t review code. Read it before running it.
                </p>
              </section>

              <section
                id="files"
                aria-labelledby="files-title"
                className={`scroll-mt-4 ${panel}`}
              >
                <h2
                  id="files-title"
                  className="mb-1 text-[19px] font-extrabold"
                >
                  Project files
                </h2>
                <p className="mb-2 text-[13px] text-muted">
                  Every file of the project: code, CAD, electronics, guides, at
                  commit {robot.sourceRef.slice(0, 7)}.
                </p>
                <ul className="flex flex-col">
                  <li>
                    <Link
                      href={filesHref(robot.slug)}
                      className={`flex min-h-11 items-center font-semibold ${linkStyle}`}
                    >
                      Browse all files
                    </Link>
                  </li>
                  {quickLinks.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={filesHref(robot.slug, l.path)}
                        className={`flex min-h-11 items-center ${linkStyle}`}
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <a
                      href={`/robots/${robot.slug}/robot.yaml`}
                      className={`flex min-h-11 items-center ${linkStyle}`}
                    >
                      robot.yaml
                    </a>
                  </li>
                </ul>
                {externalLinks.length > 0 && (
                  <>
                    <h3 className="mt-4 text-[15px] font-bold">Elsewhere</h3>
                    <p className="mb-1 text-[13px] text-muted">
                      Listed in robot.yaml, outside the repository.
                    </p>
                    <ul className="flex flex-col">
                      {externalLinks.map((link) => (
                        <li key={link.url}>
                          <External
                            href={link.url}
                            className={`flex min-h-11 items-center gap-2 ${linkStyle}`}
                          >
                            {link.label ?? LINK_TYPES[link.type]}
                            {link.label && (
                              <span className="text-[12px] text-muted">
                                {LINK_TYPES[link.type]}
                              </span>
                            )}
                          </External>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>

              <section
                id="community"
                aria-labelledby="community-title"
                className={`scroll-mt-4 ${panel}`}
              >
                <h2
                  id="community-title"
                  className="mb-1 text-[19px] font-extrabold"
                >
                  Community
                </h2>
                <p className="mb-2 text-[13px] text-muted">
                  Questions and improvements go to the creator&apos;s
                  repository.
                </p>
                <ul className="flex flex-col">
                  <li>
                    <External
                      href={issuesUrl(robot)}
                      className={`flex min-h-11 items-center ${linkStyle}`}
                    >
                      Issues on GitHub
                    </External>
                  </li>
                  <li>
                    <External
                      href={pullsUrl(robot)}
                      className={`flex min-h-11 items-center ${linkStyle}`}
                    >
                      Pull requests on GitHub
                    </External>
                  </li>
                  <li>
                    <Link
                      href={`/robots/${robot.slug}/manage`}
                      className={`flex min-h-11 items-center ${linkStyle}`}
                    >
                      Are you the creator? Manage this robot
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/robots/${robot.slug}/report`}
                      className={`flex min-h-11 items-center ${linkStyle}`}
                    >
                      Report this robot
                    </Link>
                  </li>
                </ul>
              </section>

              <ReadmeBadges slug={robot.slug} />
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
