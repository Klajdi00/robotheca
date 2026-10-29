import Link from "next/link";
import { RobotImage } from "@/components/robots/robot-photo";
import type { ScopeLink } from "@/lib/robots/collections";
import type { CollectionTile } from "@/lib/robots/home-rows";

// The home page's collections (the owner found the plain list "too empty",
// 2026-10-29): a tile per collection with one of its robots' photos, its
// name and count, and the robot pictured named under it (its credits are
// on its page); the collections by origin and guide language follow as a
// line of links.

export function CollectionTiles({
  tiles,
  others,
}: {
  tiles: CollectionTile[];
  others: ScopeLink[];
}) {
  return (
    <>
      <ul className="mt-5 grid grid-cols-2 gap-x-5 gap-y-7 min-[900px]:grid-cols-4">
        {tiles.map((tile) => (
          <li
            key={tile.href}
            className="group relative flex min-w-0 flex-col has-[a:focus-visible]:[outline:2px_solid_var(--color-accent)] has-[a:focus-visible]:[outline-offset:4px]"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-image-bg">
              <RobotImage
                src={tile.pictured.image!.src}
                render={tile.pictured.image!.render}
                alt=""
                sizes="(max-width: 900px) 50vw, 320px"
                className="transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            </div>
            <h3 className="mt-2.5 flex items-baseline justify-between gap-2 text-[17px] leading-tight font-bold">
              <Link
                data-stretched
                href={tile.href}
                className="group-hover:text-link-hover after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
              >
                {tile.label}
              </Link>
              <span className="text-[14px] font-normal text-muted-dark">
                {tile.count}
                <span className="sr-only"> robots</span>
              </span>
            </h3>
            <p className="mt-0.5 text-[13px] leading-snug text-muted-dark">
              {tile.pictured.name}
              {tile.count > 1 &&
                ` and ${tile.count - 1} ${tile.count === 2 ? "other" : "others"}`}
            </p>
          </li>
        ))}
      </ul>
      {others.length > 0 && (
        <div className="mt-7 flex flex-wrap items-center gap-x-5 border-t border-border-light pt-1 text-[15px]">
          <h3 className="text-muted-dark">More collections</h3>
          <ul className="flex flex-wrap items-center gap-x-5">
            {others.map((c) => (
              <li key={c.href}>
                <Link
                  href={c.href}
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline-offset-4 hover:text-link-hover hover:underline"
                >
                  {c.label}
                  <span className="font-normal text-muted-dark">
                    {c.count}
                    <span className="sr-only"> robots</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
