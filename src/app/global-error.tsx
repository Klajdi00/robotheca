"use client";

import { useEffect } from "react";
import {
  ErrorPage,
  ErrorReferenceLine,
  errorButton,
  errorSecondary,
} from "@/components/layout/error-page";
import { errorReference } from "@/lib/error-reference";
import "./globals.css";

// The last resort: the site's own layout failed (header, footer and all),
// so this page brings its own document. The site's colours, without its
// header and font (system fonts); the visitor's theme set as the layout's
// script sets it. A plain link home, not next/link: the app may be what
// failed.

function applyTheme() {
  try {
    const t = localStorage.getItem("robotheca-theme");
    if (
      t === "dark" ||
      (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)
    ) {
      document.documentElement.dataset.theme = "dark";
    }
  } catch {
    // No storage (a private window): the light theme.
  }
}

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    applyTheme();
    console.error(error);
  }, [error]);
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <title>Something went wrong · Robotheca</title>
        <main id="main" className="flex flex-1 flex-col">
          <ErrorPage code="Error" title="Robotheca could not open this page">
            <p>
              Something went wrong on Robotheca&apos;s side, not yours. Trying
              again in a moment often works.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => retry()}
                className={errorButton}
              >
                Try again
              </button>
              {/* A full page load, on purpose. */}
              <a href="/" className={errorSecondary}>
                Home page
              </a>
            </div>
            <ErrorReferenceLine reference={errorReference(error)} />
          </ErrorPage>
        </main>
      </body>
    </html>
  );
}
