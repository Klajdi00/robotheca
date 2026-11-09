import type { ReactNode } from "react";
import { Container } from "./section";

// The site's error pages (track C, 2026-11-09): "Page not found", "Something
// went wrong" and the last-resort page when the whole layout fails. One
// shape for all three: a large title, one or two plain sentences, then what
// the visitor can do next. No hooks: the client error pages use it too.

export const errorButton =
  "inline-flex min-h-11 items-center rounded-button bg-accent px-5 text-[15px] font-bold text-white hover:bg-[#1a5cc8]";
export const errorSecondary =
  "inline-flex min-h-11 items-center rounded-button border-2 border-text px-[18px] text-[15px] font-bold text-text hover:bg-panel-2";
export const errorLink =
  "inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4 hover:text-link-hover";

/** "Write to … with this reference: …", when the error has one. */
export function ErrorReferenceLine({
  reference,
}: {
  reference: string | null;
}) {
  if (!reference) return null;
  return (
    <p className="mt-6 text-[14px] text-muted">
      If it keeps happening, write to{" "}
      <a
        href={`mailto:contact@robotheca.org?subject=${encodeURIComponent(`Error ${reference}`)}`}
        className="font-semibold text-link underline underline-offset-4 hover:text-link-hover"
      >
        contact@robotheca.org
      </a>{" "}
      with this reference:{" "}
      <span className="font-mono text-text">{reference}</span>
    </p>
  );
}

export function ErrorPage({
  code,
  title,
  children,
}: {
  /** "404" or "Error": a small label above the title. */
  code: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex-1 bg-bg text-text">
      <Container className="py-[clamp(48px,8vw,96px)]">
        <p className="font-mono text-[13px] tracking-[0.08em] text-muted uppercase">
          {code}
        </p>
        <h1 className="mt-2 text-[clamp(34px,4.4vw,52px)] leading-[1.05] font-extrabold tracking-[-0.03em]">
          {title}
        </h1>
        <div className="mt-4 max-w-[60ch] text-[17px] leading-normal text-text-2">
          {children}
        </div>
      </Container>
    </div>
  );
}
