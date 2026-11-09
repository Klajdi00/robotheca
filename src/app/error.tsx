"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  ErrorPage,
  ErrorReferenceLine,
  errorButton,
  errorSecondary,
} from "@/components/layout/error-page";
import { errorReference } from "@/lib/error-reference";

// A page that failed while it was being made (a database or GitHub error,
// a bug): the site's header and footer stay, the page says so plainly and
// offers to try again. Nothing about the error is shown but its reference,
// which matches the server's log line (Next.js's digest), so a report can
// be traced without showing visitors any detail.

export default function PageError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <ErrorPage code="Error" title="Something went wrong">
      <title>Something went wrong · Robotheca</title>
      <p>
        This page could not be shown because of a problem on Robotheca&apos;s
        side, not yours. Trying again in a moment often works.
      </p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <button type="button" onClick={() => retry()} className={errorButton}>
          Try again
        </button>
        <Link href="/" className={errorSecondary}>
          Home page
        </Link>
      </div>
      <ErrorReferenceLine reference={errorReference(error)} />
    </ErrorPage>
  );
}
