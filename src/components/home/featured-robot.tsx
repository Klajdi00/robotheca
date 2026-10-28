import Image from "next/image";
import Link from "next/link";
import { PhotoVideo } from "@/components/robots/photo-video";
import { Price } from "@/components/robots/price";
import type { RobotSummary } from "@/lib/robots/explore";
import { CATEGORY_LABELS, LEVEL_LABELS } from "@/lib/robots/explore";
import type { FeaturedCard } from "@/lib/robots/featured-store";

const MAX_TAGS = 4;
const tag =
  "inline-flex items-center rounded-chip border border-border-strong bg-bg/60 px-2.5 py-1 text-[13px] font-semibold text-text-2";
const link = "underline decoration-1 underline-offset-4 hover:text-link-hover";

/**
 * The robot an admin features this week, right under the home page's
 * headline (the owner, 2026-10-25): its photo first (the one image loaded
 * at once), its name, what it is, up to 4 tags, its level and the
 * creator's cost, who made it, the photo's credit and license, and a
 * plain link to the robot page.
 */
export function FeaturedRobot({
  card,
  summary,
  rateDate,
}: {
  card: FeaturedCard;
  /** The robot's card data: cost, labels, type, level, printable. */
  summary: RobotSummary;
  rateDate: string | null;
}) {
  const tags = [
    CATEGORY_LABELS[summary.category],
    card.framework,
    summary.printable ? "3D printable" : null,
    summary.labels.includes("works_with_ai") ? "Works with AI" : null,
  ]
    .filter((t): t is string => Boolean(t))
    .slice(0, MAX_TAGS);
  const unfinished = summary.labels.includes("work_in_progress");
  const cost = summary.cost;
  const href = `/robots/${card.slug}`;

  return (
    <section
      aria-labelledby="featured-title"
      className="overflow-hidden rounded-panel border border-border-strong bg-panel/90 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)] lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
    >
      <figure className="flex flex-col bg-image-bg">
        {/* Its own width and height: the box keeps its shape while the
            photo loads, so nothing on the page moves. */}
        {card.photo.video ? (
          <PhotoVideo
            video={card.photo.video}
            gif={card.photo.src}
            alt={card.photo.alt}
            width={card.photo.width}
            height={card.photo.height}
            eager
            className="h-auto w-full"
          />
        ) : (
          <Image
            src={card.photo.src}
            alt={card.photo.alt}
            width={card.photo.width}
            height={card.photo.height}
            sizes="(max-width: 640px) calc(100vw - 34px), (max-width: 1024px) calc(100vw - 82px), 640px"
            loading="eager"
            fetchPriority="high"
            className="h-auto w-full"
          />
        )}
        <figcaption className="px-4 py-2 text-[12px] text-muted lg:mt-auto">
          Photo:{" "}
          {card.creator ? (
            <a
              href={`https://github.com/${card.creator}`}
              className={link}
              rel="noopener"
            >
              @{card.creator}
            </a>
          ) : (
            "its creator"
          )}{" "}
          · {card.photo.license} ·{" "}
          <a href={card.photo.fileUrl} className={link} rel="noopener">
            source file
          </a>
        </figcaption>
      </figure>

      <div className="flex flex-col gap-3 p-5 sm:p-6">
        <p className="font-mono text-[12px] tracking-[0.18em] text-link uppercase">
          Featured robot
        </p>
        <h2
          id="featured-title"
          className="text-[clamp(26px,3vw,36px)] leading-tight font-extrabold"
        >
          {card.name}
        </h2>
        <p className="line-clamp-3 text-[16px] leading-relaxed text-text-2">
          {summary.summary}
        </p>
        <ul aria-label="Tags" className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <li key={t} className={tag}>
              {t}
            </li>
          ))}
          {unfinished && (
            <li className="inline-flex items-center rounded-chip bg-warning-bg px-2.5 py-1 text-[13px] font-semibold text-warning">
              Work in progress
            </li>
          )}
        </ul>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[15px]">
          <dt className="text-muted">Level</dt>
          <dd className="font-semibold">{LEVEL_LABELS[summary.difficulty]}</dd>
          {cost && (
            <>
              <dt className="text-muted">Cost</dt>
              <dd className="font-semibold">
                <Price
                  amount={cost.amount}
                  currency={cost.currency}
                  eur={summary.costEur}
                  rateDate={rateDate}
                  min={cost.min}
                  under={cost.under}
                />
                {(cost.label || cost.source !== "parts") && (
                  <span className="block text-[12px] font-normal text-muted">
                    {cost.label ?? "as stated by its creator"}
                  </span>
                )}
              </dd>
            </>
          )}
          <dt className="text-muted">License</dt>
          <dd>
            {card.hardwareLicense} (hardware) · {card.softwareLicense}{" "}
            (software)
          </dd>
        </dl>
        {card.creator && (
          <p className="text-[15px] text-text-2">
            Created by{" "}
            <a
              href={`https://github.com/${card.creator}`}
              className={`font-semibold text-text ${link}`}
              rel="noopener"
            >
              @{card.creator}
            </a>
          </p>
        )}
        <Link
          href={href}
          prefetch={false}
          className="mt-1 inline-flex min-h-11 items-center justify-center self-start rounded-button bg-accent px-6 font-bold text-white hover:bg-[color-mix(in_srgb,var(--color-accent)_85%,white)] max-sm:self-stretch"
        >
          See the build
          <span className="sr-only"> of {card.name}</span>
        </Link>
      </div>
    </section>
  );
}
