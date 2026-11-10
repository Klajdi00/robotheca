import type { ReactNode } from "react";
import { Container } from "@/components/layout/section";

// The legal pages (privacy, terms, legal notice): one readable column, the
// date of the last change under the title.

export const h2 = "text-[22px] font-extrabold text-text";
export const h3 = "text-[18px] font-bold text-text";
export const link =
  "text-link underline underline-offset-4 hover:text-link-hover";
export const list = "flex list-disc flex-col gap-2 pl-6";
export const strong = "text-text";

export function LegalPage({
  title,
  updated,
  children,
  above,
}: {
  title: string;
  /** "11 October 2026": changes with every change to the page. */
  updated: string;
  children: ReactNode;
  /** Above the title: a guide's breadcrumb (2026-11-09). */
  above?: ReactNode;
}) {
  return (
    <div className="flex-1 bg-bg text-text">
      <Container className={above ? "pt-4 pb-10 sm:pb-14" : "py-10 sm:py-14"}>
        {above}
        <article className="flex max-w-[70ch] flex-col gap-5 text-[16px] leading-relaxed text-text-2">
          <h1 className="text-[clamp(32px,3.4vw,42px)] leading-tight font-extrabold text-text">
            {title}
          </h1>
          <p className="text-[14px] text-muted">Last updated: {updated}.</p>
          {children}
        </article>
      </Container>
    </div>
  );
}
