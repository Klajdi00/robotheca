import Link from "next/link";
import { NoPhotoIcon, RobotImage } from "@/components/robots/robot-photo";

// The cards of /collections (item 22.10, the owner's choice 2A of
// 2026-11-08): one robot's photo on top of each card (src/lib/robots/
// home-rows.ts scopePhotos: scored 80 or more, never one robot twice), the
// name and count, the description, and the robot pictured named under it
// (its credits are on its page). Plain data, so the page's search can
// narrow them in the browser (collections-search.tsx).

export interface CollectionCardData {
  path: string;
  title: string;
  description: string;
  count: number;
  pictured: {
    name: string;
    src: string;
    render: boolean;
  } | null;
}

export function CollectionCards({
  cards,
  label,
}: {
  cards: CollectionCardData[];
  label: string;
}) {
  return (
    <ul
      aria-label={label}
      className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 min-[900px]:grid-cols-4 sm:gap-x-5 sm:gap-y-7"
    >
      {cards.map((card) => (
        <li
          key={card.path}
          className="group relative flex min-w-0 flex-col border border-border-light bg-card-light hover:border-accent has-[a:focus-visible]:[outline:2px_solid_var(--color-accent)] has-[a:focus-visible]:[outline-offset:4px] motion-safe:transition-[border-color]"
        >
          <div className="relative aspect-[4/3] overflow-hidden bg-image-bg">
            {card.pictured ? (
              <RobotImage
                src={card.pictured.src}
                render={card.pictured.render}
                alt=""
                sizes="(max-width: 900px) 50vw, 320px"
                className="transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            ) : (
              <NoPhotoIcon className="absolute inset-0 m-auto size-12 text-muted-dark" />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-1.5 px-3 pt-2.5 pb-3 sm:px-3.5">
            <h3 className="flex items-baseline justify-between gap-2 text-[16px] leading-tight font-bold sm:text-[17px]">
              <Link
                href={card.path}
                className="group-hover:text-link-hover after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
              >
                {card.title}
              </Link>
              <span className="text-[14px] font-normal text-muted-dark">
                {card.count}
                <span className="sr-only"> robots</span>
              </span>
            </h3>
            <p className="line-clamp-2 text-[14px] leading-snug text-muted-dark max-[480px]:hidden">
              {card.description}
            </p>
            {card.pictured && (
              <p className="mt-auto pt-1 text-[12px] leading-snug text-muted-dark">
                Pictured: {card.pictured.name}
                {card.count > 1 &&
                  ` and ${card.count - 1} ${card.count === 2 ? "other" : "others"}`}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
