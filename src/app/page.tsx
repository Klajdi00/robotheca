import type { Metadata } from "next";
import Link from "next/link";
import { RobotRow } from "@/components/catalogue/robot-row";
import { ScopeLinks } from "@/components/catalogue/scope-links";
import { Container } from "@/components/layout/section";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { FeaturedRobot } from "@/components/home/featured-robot";
import { KindCards } from "@/components/learn/kind-cards";
import { SiteSearchForm } from "@/components/search/site-search-form";
import { getExploreCounts } from "@/lib/data/explore-counts";
import { getRobotSummaries } from "@/lib/data/robots";
import { db } from "@/lib/db";
import {
  catalogueHref,
  collectionLinks,
  typeLinks,
} from "@/lib/robots/collections";
import { isReadyToBuild, NO_FILTERS } from "@/lib/robots/explore";
import { featuredCard } from "@/lib/robots/featured-store";
import { themedRows, typeRows } from "@/lib/robots/home-rows";
import { getPublishedSoftware } from "@/lib/software/public";
import { contactEmail, siteName, siteUrl, socialLinks } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Robotheca: the open-source robot library" },
  description:
    "Discover open-source physical robots you can actually rebuild: photos, parts lists with prices, licenses, code and build guides, pinned to the source on GitHub.",
  alternates: { canonical: "/" },
};

/** Schema.org Organization, on the home page as Google recommends. */
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteName,
  url: siteUrl,
  logo: `${siteUrl}/icon.svg`,
  description: "The open-source library for physical robots.",
  email: contactEmail,
  sameAs: socialLinks.map((link) => link.href),
};

/** Circuit traces behind the hero: decoration, drawn inline (no request). */
function CircuitTraces({ className }: { className?: string }) {
  const pad = (x: number, y: number, accent = false) => (
    <circle
      key={`${x}-${y}`}
      cx={x}
      cy={y}
      r="4"
      fill="var(--color-bg)"
      stroke={accent ? "var(--color-link)" : "var(--color-border-strong)"}
      strokeWidth="1.5"
    />
  );
  return (
    <svg
      viewBox="0 0 640 480"
      fill="none"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <g stroke="var(--color-border-strong)" strokeWidth="1.5">
        <path d="M390 170v-50l-30-30H260" />
        <path d="M450 170v-60l20-20h170" />
        <path d="M480 170v-40l20-20h140" />
        <path d="M500 200h140M500 240h140M500 280h100l20 20h20" />
        <path d="M390 310v50l-30 30H240" />
        <path d="M420 310v110h220M450 310v70l20 20h170M480 310v40l20 20h140" />
        <path d="M360 200h-60l-20-20H180M360 280h-50l-20 20v40h-90" />
        <rect x="360" y="170" width="140" height="140" rx="12" />
        <rect x="394" y="204" width="72" height="72" rx="6" />
      </g>
      <g stroke="var(--color-accent)" strokeWidth="1.5" opacity="0.7">
        <path d="M420 170V70h220" />
        <path d="M360 240H220" />
      </g>
      {pad(260, 90)}
      {pad(240, 390)}
      {pad(180, 180)}
      {pad(200, 340)}
      {pad(220, 240, true)}
    </svg>
  );
}

export default async function HomePage() {
  const now = new Date();
  const [{ robots, rates }, counts, software, featured] = await Promise.all([
    getRobotSummaries(),
    getExploreCounts(),
    getPublishedSoftware(),
    // This week's pick of an admin (the owner, 2026-10-25).
    featuredCard(db, now),
  ]);
  const featuredSummary =
    featured && robots.find((r) => r.slug === featured.slug);
  const rateDate = rates?.date ?? null;
  // The dated rows mix robots and software (the owner, 2026-10-16).
  const rows = themedRows(robots, now, software);
  const types = typeRows(robots);
  const collections = collectionLinks(robots);
  const typeChips = typeLinks(robots);
  // Everything Explore holds (the owner, 2026-10-16), each a link to its tab.
  const stats = [
    { label: "Robots", value: counts.ROBOTS, href: "/explore" },
    { label: "Software", value: counts.SOFTWARE, href: "/software" },
    { label: "AI models", value: counts.AI_MODEL, href: "/ai-models" },
    {
      label: "Ready to build",
      value: robots.filter(isReadyToBuild).length,
      href: catalogueHref({ ...NO_FILTERS, build: ["ready"] }),
    },
  ];

  return (
    <>
      {/* Robotheca for search engines, with its own accounts as "sameAs"
          (the owner, 2026-10-24). "<" escaped, as Next.js recommends. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <section
        aria-labelledby="hero-title"
        className="relative isolate overflow-hidden border-b border-border bg-bg text-text"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 blueprint [mask-image:radial-gradient(ellipse_90%_100%_at_75%_20%,black,transparent)] opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute -top-48 -right-40 -z-10 size-[620px] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-accent)_26%,transparent),transparent)]"
        />
        <CircuitTraces className="absolute inset-y-0 right-0 -z-10 hidden h-full w-[48%] [mask-image:linear-gradient(to_right,transparent,black_45%)] lg:block" />
        <Container className="flex flex-col gap-5 py-9 sm:py-12">
          <p className="inline-flex items-center gap-2.5 font-mono text-[12px] tracking-[0.2em] text-link uppercase">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-success shadow-[0_0_0_3px_var(--color-success-bg)]"
            />
            Open source robotics for everyone
          </p>
          <h1
            id="hero-title"
            className="max-w-[17ch] text-[clamp(38px,4.8vw,62px)] leading-[1.03] font-extrabold tracking-[-0.02em]"
          >
            Open-source robots you can actually build
          </h1>
          {featured && featuredSummary && (
            <FeaturedRobot
              card={featured}
              summary={featuredSummary}
              rateDate={rateDate}
            />
          )}
          <p className="max-w-[58ch] text-[17px] leading-relaxed text-text-2 sm:text-[19px]">
            The open-source library for physical robots: each with its licenses
            and its source on GitHub, and its parts, code and build guide when
            its creators publish them.
          </p>

          <SiteSearchForm id="search-home" />

          <KindCards />

          <ScopeLinks
            links={typeChips}
            label="Browse by type"
            tone="dark"
            scroll
          />

          {robots.length > 0 && (
            <dl className="mt-1 grid max-w-[640px] grid-cols-2 gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="bg-bg/95 px-4 py-3">
                  <dt className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
                    {s.label}
                  </dt>
                  <dd className="font-mono text-[22px] leading-tight text-text">
                    <Link
                      href={s.href}
                      className="inline-flex min-h-11 items-center underline-offset-4 hover:text-link-hover hover:underline"
                    >
                      {s.value}
                      <span className="sr-only"> {s.label}</span>
                    </Link>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </Container>
      </section>

      <div className="bg-bg-light text-text-dark">
        <Container className="flex flex-col gap-10 py-10 sm:py-12">
          {robots.length === 0 && (
            <EmptyState
              tone="light"
              message="No robots are published yet. The first real, buildable robots are on their way."
            />
          )}

          {rows.map((row, i) => (
            <RobotRow
              key={row.id}
              row={row}
              rateDate={rateDate}
              // The featured photo is the one image loaded first when it
              // shows; otherwise the first row's.
              eager={i === 0 && !featuredSummary ? 4 : 0}
            />
          ))}

          {collections.length > 0 && (
            <section
              aria-labelledby="collections-title"
              className="rounded-panel border border-border-light bg-card-light p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h2
                  id="collections-title"
                  className="text-[21px] font-extrabold sm:text-[23px]"
                >
                  Collections
                </h2>
                <Link
                  href="/collections"
                  className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-link-light underline-offset-4 hover:underline"
                >
                  All collections
                  <Icon name="arrowRight" className="size-4" />
                </Link>
              </div>
              <ScopeLinks
                links={collections}
                label="Collections"
                className="mt-2"
              />
            </section>
          )}

          {types.map((row) => (
            <RobotRow key={row.id} row={row} rateDate={rateDate} />
          ))}
        </Container>
      </div>

      <section
        aria-labelledby="import-title"
        className="relative isolate overflow-hidden bg-bg text-text"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 blueprint [mask-image:linear-gradient(to_left,black,transparent_70%)] opacity-60"
        />
        <Container className="flex flex-wrap items-center justify-between gap-x-12 gap-y-5 py-11">
          <div className="min-w-0 flex-[1_1_480px]">
            <h2 id="import-title" className="text-[30px] font-extrabold">
              Your robot is already on GitHub?
            </h2>
            <p className="mt-2 text-[17px] leading-relaxed text-text-2">
              Paste the link. We sort your files, read your docs and prepare the
              robot page. You check it, then publish.
            </p>
          </div>
          <Link
            href="/import"
            className="inline-flex min-h-[52px] items-center gap-2.5 rounded-button bg-accent px-6 text-[16px] font-bold text-white hover:glow-accent hover:brightness-110"
          >
            <Icon name="github" />
            Import from GitHub
          </Link>
        </Container>
      </section>
    </>
  );
}
