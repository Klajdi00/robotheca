import Image from "next/image";
import Link from "next/link";
import { PhotoVideo } from "@/components/robots/photo-video";
import { approxEur } from "@/components/robots/robot-card";
import { RobotImage } from "@/components/robots/robot-photo";
import { formatCostAmount } from "@/lib/money/format";
import type { RobotSummary } from "@/lib/robots/explore";
import { CATEGORY_LABELS } from "@/lib/robots/explore";
import type { FeaturedCard } from "@/lib/robots/featured-store";

const credit =
  "underline decoration-1 underline-offset-4 hover:text-link-hover";

/**
 * The six robot photos beside the home page's headline (the redesign's
 * step 3): the admin's featured robot first (the owner, 2026-10-28), with
 * the photo, description and credit chosen on /admin/featured; then
 * robots whose license lets Robotheca show their photo. Each is a link to
 * its robot page with its name, type and cost. The first photo is the one
 * image the page asks for first; the others load at once too (they are on
 * the first screen), after it.
 */
export function HeroPhotos({
  robots,
  featured,
  rateDate,
}: {
  robots: RobotSummary[];
  /** This week's pick, when robots[0] is that robot. */
  featured: FeaturedCard | null;
  rateDate: string | null;
}) {
  if (robots.length === 0) return null;
  return (
    <figure className="min-w-0">
      <ul
        aria-label="Robots in the catalogue"
        className="grid grid-cols-3 gap-x-[clamp(8px,1.2vw,16px)] gap-y-[clamp(12px,1.4vw,18px)]"
      >
        {robots.map((robot, i) => {
          const pick =
            i === 0 && featured?.slug === robot.slug ? featured : null;
          const approx = approxEur(robot, rateDate);
          return (
            <li key={robot.slug} className="min-w-0">
              <Link
                href={`/robots/${robot.slug}`}
                prefetch={false}
                className="group flex min-w-0 flex-col"
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-image-bg">
                  {pick ? (
                    <PickPhoto card={pick} />
                  ) : (
                    robot.image && (
                      <RobotImage
                        src={robot.image.src}
                        alt=""
                        sizes="(max-width: 900px) 31vw, 240px"
                        eager
                        lowPriority={i > 0}
                        video={robot.image.video}
                        render={robot.image.render}
                      />
                    )
                  )}
                </span>
                <span className="mt-[7px] text-[14px] leading-[1.3] font-bold [overflow-wrap:anywhere] group-hover:text-link-hover">
                  {robot.name}
                </span>
                <span className="text-[13px] leading-[1.4] text-muted-dark">
                  {CATEGORY_LABELS[robot.category]}
                  {robot.cost && (
                    <>
                      {" · "}
                      <span className="font-semibold text-text-dark">
                        {robot.cost.partial && "from "}
                        {formatCostAmount(
                          robot.cost.amount,
                          robot.cost.currency,
                          robot.cost.min,
                          robot.cost.under,
                        )}
                      </span>
                      {approx && <> {approx}</>}
                      {robot.cost.leavesOut && <> {robot.cost.leavesOut}</>}
                    </>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <figcaption className="mt-2.5 text-[12px] leading-normal text-muted-dark">
        {/* A sentence: its links are inline (WCAG 2.5.8's exception). */}
        <p>
          Photos from each robot&apos;s repository, shown under its license;
          credits on each robot&apos;s page.
          {featured && featured.slug === robots[0].slug && (
            <>
              {" "}
              First photo:{" "}
              {featured.creator ? (
                <a
                  href={`https://github.com/${featured.creator}`}
                  className={credit}
                  rel="noopener"
                >
                  @{featured.creator}
                </a>
              ) : (
                "its creator"
              )}{" "}
              · {featured.photo.license} ·{" "}
              <a
                href={featured.photo.fileUrl}
                className={credit}
                rel="noopener"
              >
                source file
              </a>
            </>
          )}
        </p>
      </figcaption>
    </figure>
  );
}

/** The featured robot's chosen photo, described, the page's first image. */
function PickPhoto({ card }: { card: FeaturedCard }) {
  return card.photo.video ? (
    <PhotoVideo
      video={card.photo.video}
      gif={card.photo.src}
      alt={card.photo.alt}
      eager
      className="absolute inset-0 size-full object-cover"
    />
  ) : (
    <Image
      src={card.photo.src}
      alt={card.photo.alt}
      fill
      sizes="(max-width: 900px) 31vw, 240px"
      loading="eager"
      fetchPriority="high"
      className="object-cover"
    />
  );
}
