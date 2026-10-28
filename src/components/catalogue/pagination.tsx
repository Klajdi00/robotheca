import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { cx } from "@/lib/cx";
import { pageWindow } from "@/lib/robots/explore";

// Numbered pages (decision 1, 2026-10-11): every page is a real link, with
// rel="prev"/"next". On phones: "Page 2 of 8" between the arrows. The
// redesign: under a 2px ink rule, outlined buttons, the current page framed.

const box =
  "inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-button border-2 px-3 text-[14px] font-bold";

export function Pagination({
  page,
  pages,
  href,
}: {
  page: number;
  pages: number;
  /** The address of a page. */
  href: (page: number) => string;
}) {
  if (pages <= 1 || page > pages) return null;
  return (
    <nav aria-label="Pages" className="mt-8 border-t-2 border-text-dark pt-3.5">
      <ul className="flex flex-wrap items-center justify-center gap-1">
        {page > 1 && (
          <li className="sm:mr-auto">
            <Link
              href={href(page - 1)}
              rel="prev"
              className={cx(box, "border-text-dark hover:bg-panel-2")}
            >
              <Icon name="chevronLeft" className="size-4" />
              <span className="max-sm:sr-only">Previous</span>
              <span className="sr-only"> page</span>
            </Link>
          </li>
        )}
        {pageWindow(page, pages).map((n, i) =>
          n === "gap" ? (
            <li
              key={`gap-${i}`}
              aria-hidden="true"
              className="hidden px-1 text-muted-dark sm:block"
            >
              …
            </li>
          ) : (
            <li key={n} className="hidden sm:block">
              {n === page ? (
                <span
                  aria-current="page"
                  className={cx(box, "border-text-dark")}
                >
                  <span className="sr-only">Page </span>
                  {n}
                </span>
              ) : (
                <Link
                  href={href(n)}
                  className={cx(
                    box,
                    "border-transparent hover:border-border-light",
                  )}
                >
                  <span className="sr-only">Page </span>
                  {n}
                </Link>
              )}
            </li>
          ),
        )}
        <li className="px-2 text-[14px] text-muted-dark sm:hidden">
          Page {page} of {pages}
        </li>
        {page < pages && (
          <li className="sm:ml-auto">
            <Link
              href={href(page + 1)}
              rel="next"
              className={cx(box, "border-text-dark hover:bg-panel-2")}
            >
              <span className="max-sm:sr-only">Next</span>
              <span className="sr-only"> page</span>
              <Icon name="chevronRight" className="size-4" />
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
