import type { Metadata } from "next";
import Link from "next/link";
import { ErrorPage, errorLink } from "@/components/layout/error-page";
import { NotFoundSearch } from "@/components/layout/not-found-search";

// Any address the site does not have, and any robot, software project or
// page not found (notFound()). The same for every visitor and made without
// the database: a ready copy can show it. The search starts with the
// address's words, so an old or mistyped link is one click from its page.

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const NEXT_STEPS = [
  { href: "/explore", label: "Browse robots" },
  { href: "/software", label: "Software" },
  { href: "/ai-models", label: "AI models" },
  { href: "/collections", label: "Collections" },
  { href: "/", label: "Home page" },
];

export default function NotFound() {
  return (
    <ErrorPage code="404" title="Page not found">
      <p>
        This address is not on Robotheca. It may be mistyped, or the page has
        moved. Search for it, or start from one of the pages below.
      </p>
      <div className="mt-6">
        <NotFoundSearch />
      </div>
      <nav aria-label="Main pages" className="mt-6">
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          {NEXT_STEPS.map((step) => (
            <li key={step.href}>
              <Link href={step.href} className={errorLink}>
                {step.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </ErrorPage>
  );
}
