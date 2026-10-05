import Link from "next/link";
import { AutoRefresh } from "./auto-refresh";

/** The worker is busy: say what it does, and update by itself. */
export function Waiting({
  title,
  children,
  href,
}: {
  title: string;
  children: React.ReactNode;
  /** This page, for the "Check again" link (works without JavaScript). */
  href: string;
}) {
  return (
    <section
      aria-labelledby="waiting-title"
      className="flex max-w-[70ch] flex-col items-start gap-4"
    >
      <AutoRefresh />
      <h1
        id="waiting-title"
        className="text-[clamp(30px,3.4vw,42px)] leading-tight font-extrabold"
      >
        {title}
      </h1>
      <div
        role="status"
        className="flex items-center gap-3 text-[17px] leading-relaxed text-text-2"
      >
        <span
          aria-hidden="true"
          className="size-5 flex-none animate-spin rounded-full border-2 border-border-strong border-t-accent motion-reduce:animate-none"
        />
        <p>{children}</p>
      </div>
      <p className="text-[15px] text-muted">
        This page updates by itself.{" "}
        <Link
          href={href}
          className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-link-hover"
        >
          Check again
        </Link>
      </p>
    </section>
  );
}
