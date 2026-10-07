import type { Metadata } from "next";
import { Caveat } from "next/font/google";
import Link from "next/link";
import { Container } from "@/components/layout/section";
import { CategoryPill } from "@/components/robots/category-pill";
import { RobotCard } from "@/components/robots/robot-card";
import { RobotImage } from "@/components/robots/robot-photo";
import { EmptyState } from "@/components/ui/empty-state";
import { getRobotSummaries } from "@/lib/data/robots";
import type { RobotCategory } from "@/lib/robot-yaml";
import { CATEGORIES } from "@/lib/robot-yaml";
import { CATEGORY_LABELS, CATEGORY_PLURALS } from "@/lib/robots/explore";
import { featuredRobotSlug } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Robotheca: the open-source robot library" },
  description:
    "Discover open-source physical robots you can actually rebuild: photos, parts lists with prices, licenses, code and build guides, pinned to the source on GitHub.",
  alternates: { canonical: "/" },
};

// The handwritten note in the hero: home page only.
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  display: "optional",
  weight: ["500"],
});

const BUDGET_CHIP_EUR = 300;

const includes = [
  {
    label: "3D files",
    icon: "M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 12l8-4.5M12 12v9M12 12L4 7.5",
  },
  {
    label: "Parts lists with prices",
    icon: "M7 4h10v16H7z M10 8h4M10 12h4M10 16h2",
  },
  { label: "Code and AI models", icon: "M8 7l-5 5 5 5M16 7l5 5-5 5" },
  {
    label: "Build guides",
    icon: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
  },
];

const steps = [
  {
    title: "Discover",
    text: "Find open-source robots",
    icon: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-5-5",
  },
  {
    title: "Explore",
    text: "See photos, parts and licenses",
    icon: "M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 12l8-4.5M12 12v9M12 12L4 7.5",
  },
  {
    title: "Build",
    text: "Follow the creator's guide",
    icon: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
  },
  {
    title: "Improve",
    text: "Fork, fix and share on GitHub",
    icon: "M9 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z M2.5 20a6.5 6.5 0 0 1 13 0 M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6",
  },
];

function Icon({ d, className = "size-5" }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {d.split(" M").map((part, i) => (
        <path key={i} d={i === 0 ? part : `M${part}`} />
      ))}
    </svg>
  );
}

export default async function HomePage() {
  const { robots, rates } = await getRobotSummaries();
  const featured =
    robots.find((r) => r.slug === featuredRobotSlug && r.image) ??
    robots.find((r) => r.image);
  const categories = CATEGORIES.filter((c) =>
    robots.some((r) => r.category === c),
  );
  const firstOf = (category: RobotCategory) =>
    robots.find((r) => r.category === category && r.image);
  const printable = robots.some((r) =>
    r.tools.some((t) => /3d printer/i.test(t)),
  );
  const underBudget = robots.some(
    (r) => r.costEur !== null && r.costEur <= BUDGET_CHIP_EUR,
  );
  // Featured: robots with a photo that are well documented (a buildability
  // of 70 or more), the best first.
  const shown = robots
    .filter((r) => r.image && r.buildability !== null && r.buildability >= 70)
    .sort(
      (a, b) =>
        b.buildability! - a.buildability! || a.name.localeCompare(b.name, "en"),
    )
    .slice(0, 6);

  return (
    <>
      <section className={`overflow-hidden bg-bg text-text ${caveat.variable}`}>
        <Container className="flex flex-wrap items-stretch gap-6">
          <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-5 py-10 sm:py-14">
            <p className="text-sm font-bold tracking-[0.2em] text-link uppercase">
              Open source robotics for everyone
            </p>
            <h1 className="max-w-[14ch] text-[clamp(44px,5.4vw,72px)] leading-[1.02] font-extrabold tracking-[-0.02em]">
              Discover. Build. Improve. Real robots.
            </h1>
            <p className="max-w-[54ch] text-[19px] leading-relaxed text-text-2">
              The open-source library for physical robots. 3D models, parts
              lists, code and AI models, all in one place.
            </p>

            <form
              action="/explore"
              role="search"
              className="flex max-w-[640px] flex-wrap rounded-[10px] bg-white p-1.5"
            >
              <label htmlFor="search-home" className="sr-only">
                Search robots
              </label>
              <div className="flex min-w-0 flex-[1_1_240px] items-center gap-2.5 px-3 text-muted-dark">
                <Icon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-5-5" />
                <input
                  id="search-home"
                  name="q"
                  type="search"
                  placeholder="Search robots…"
                  className="h-12 min-w-0 flex-1 bg-transparent text-[16px] text-text-dark placeholder:text-muted-dark focus-visible:outline-offset-4"
                />
              </div>
              <button
                type="submit"
                className="h-12 flex-[0_0_auto] rounded-button bg-accent px-7 text-[16px] font-bold text-white hover:brightness-110"
              >
                Search
              </button>
            </form>

            {(categories.length > 0 || printable || underBudget) && (
              <ul
                aria-label="Popular robot types"
                className="flex flex-wrap gap-2"
              >
                {categories.map((category) => (
                  <li key={category}>
                    <Link
                      href={`/explore?category=${category}`}
                      className="inline-flex min-h-11 items-center rounded-button bg-chip px-3.5 text-[14px] font-semibold text-text hover:bg-selected"
                    >
                      {CATEGORY_LABELS[category]}
                    </Link>
                  </li>
                ))}
                {printable && (
                  <li>
                    <Link
                      href="/explore?printable=1"
                      className="inline-flex min-h-11 items-center rounded-button bg-chip px-3.5 text-[14px] font-semibold text-text hover:bg-selected"
                    >
                      3D printable
                    </Link>
                  </li>
                )}
                {underBudget && (
                  <li>
                    <Link
                      href={`/explore?max=${BUDGET_CHIP_EUR}`}
                      className="inline-flex min-h-11 items-center rounded-button bg-chip px-3.5 text-[14px] font-semibold text-text hover:bg-selected"
                    >
                      Under €{BUDGET_CHIP_EUR}
                    </Link>
                  </li>
                )}
              </ul>
            )}

            <ul
              aria-label="What robot pages show"
              className="mt-1 flex flex-wrap gap-x-6 gap-y-3"
            >
              {includes.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center gap-2.5 text-[14px] text-text-2"
                >
                  <span className="inline-flex size-8 items-center justify-center rounded-button bg-chip text-link">
                    <Icon d={item.icon} className="size-4" />
                  </span>
                  {item.label}
                </li>
              ))}
            </ul>
          </div>

          {featured?.image && (
            <div className="relative min-h-[360px] flex-[1_1_380px] pb-8 sm:pt-10">
              <p
                aria-hidden="true"
                className="absolute top-2 right-0 z-10 hidden rotate-[-6deg] text-right font-hand text-[26px] leading-tight text-text md:block"
              >
                Open hardware.
                <br />
                Open software.
                <br />
                Real possibilities.
              </p>
              <div className="relative h-full min-h-[340px] overflow-hidden rounded-panel bg-panel md:mt-16">
                <RobotImage
                  src={featured.image.src}
                  alt={featured.image.alt}
                  sizes="(max-width: 900px) 100vw, 640px"
                  eager
                />
              </div>
              <div className="absolute right-3 bottom-11 left-3 max-w-[300px] rounded-card border border-border-strong bg-bg/95 p-4 sm:left-auto">
                <p className="text-[12px] text-muted">Featured project</p>
                <p className="mt-0.5 text-[18px] font-extrabold">
                  {featured.name}
                </p>
                <p className="mt-1 line-clamp-3 text-[13px] leading-snug text-text-2">
                  {featured.summary}
                </p>
                <Link
                  href={`/robots/${featured.slug}`}
                  className="mt-3 inline-flex h-11 items-center gap-2 rounded-button bg-white px-4 text-[14px] font-bold text-text-dark hover:bg-band"
                >
                  View {featured.name}
                  <Icon d="M5 12h14 M13 6l6 6-6 6" className="size-4" />
                </Link>
              </div>
            </div>
          )}
        </Container>
      </section>

      <section className="bg-bg-light text-text-dark">
        <Container className="flex flex-col gap-12 py-12">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-[26px] font-extrabold">Featured robots</h2>
              {robots.length > 0 && (
                <Link
                  href="/explore"
                  className="inline-flex min-h-11 items-center font-semibold text-link-light underline underline-offset-4"
                >
                  View all robots
                </Link>
              )}
            </div>
            {shown.length > 0 ? (
              <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-4">
                {shown.map((robot) => (
                  <li key={robot.slug} className="flex">
                    <RobotCard robot={robot} rateDate={rates?.date ?? null} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-5">
                <EmptyState
                  tone="light"
                  message={
                    robots.length === 0
                      ? "No robots are published yet. The first real, buildable robots are on their way."
                      : "No robot has a photo and a buildability of 70 or more yet."
                  }
                />
              </div>
            )}
          </div>

          {categories.length > 0 && (
            <div>
              <h2 className="text-[26px] font-extrabold">Browse by category</h2>
              <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
                {categories.map((category) => {
                  const robot = firstOf(category);
                  return (
                    <li key={category}>
                      <Link
                        href={`/explore?category=${category}`}
                        className="flex flex-col overflow-hidden rounded-card border border-border-light bg-card-light hover:shadow-md"
                      >
                        <span className="relative block h-24 bg-image-bg">
                          {robot?.image ? (
                            <RobotImage
                              src={robot.image.src}
                              alt=""
                              sizes="200px"
                            />
                          ) : (
                            <CategoryPill
                              category={category}
                              className="absolute bottom-2 left-2"
                            />
                          )}
                        </span>
                        <span className="flex min-h-11 items-center justify-between px-3 text-[14px] font-bold">
                          {CATEGORY_PLURALS[category]}
                          <span aria-hidden="true" className="text-muted-dark">
                            ›
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-x-10 gap-y-5 rounded-panel bg-band px-6 py-6 lg:flex-row lg:items-center">
            <h2 className="text-[22px] font-extrabold">How it works</h2>
            <ol className="grid flex-1 grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-x-8 gap-y-4">
              {steps.map((step) => (
                <li
                  key={step.title}
                  className="flex flex-[1_1_170px] items-center gap-3"
                >
                  <span className="inline-flex size-11 flex-none items-center justify-center rounded-full bg-white text-accent">
                    <Icon d={step.icon} />
                  </span>
                  <span>
                    <span className="block font-bold">{step.title}</span>
                    <span className="block text-[13px] text-muted-dark">
                      {step.text}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section aria-labelledby="import-title" className="bg-bg text-text">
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
            className="inline-flex min-h-[52px] items-center gap-2.5 rounded-button bg-accent px-6 text-[16px] font-bold text-white hover:brightness-110"
          >
            Import from GitHub
          </Link>
        </Container>
      </section>
    </>
  );
}
