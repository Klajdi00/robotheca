import type { Metadata } from "next";
import { Suspense } from "react";
import { NavigationProgress } from "@/components/layout/navigation-progress";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AssistantProvider } from "@/components/assistant/assistant";
import { FavouritesProvider } from "@/components/favourites/favourites";
import { SessionProvider } from "@/components/layout/session";
import { OutboundClicks } from "@/components/links/outbound-clicks";
import { siteUrl } from "@/lib/site";
import { testMode } from "@/lib/test-mode";
import "./globals.css";

// The redesign's one family (docs/REDESIGN_PLAN.md): Archivo, one variable
// file for every weight and width (condensed figures, expanded titles).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  // No swap after first paint: a late font must not move the page (CLS).
  // It is preloaded, so it is normally ready before the first paint.
  display: "optional",
});

// Commit hashes and file paths only.
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "optional",
  weight: ["400"],
});

// The visitor's theme, set before the page paints: their choice with the
// header's button (theme-toggle.tsx), or on a first visit their device's
// setting (the owner, 2026-11-06). Every visitor gets the same ready copy
// of a page, so the choice cannot come from the server.
const THEME_SCRIPT = `try{var t=localStorage.getItem("robotheca-theme");if(t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.dataset.theme="dark"}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Robotheca: the open-source robot library",
    template: "%s · Robotheca",
  },
  description:
    "Discover open-source physical robots: 3D models, parts lists with prices, code, AI models and build guides, all in one place.",
  // The site's name for search engines and shares (og:site_name), with
  // the home page's WebSite data (2026-11-06).
  openGraph: { siteName: "Robotheca" },
};

// The same for every visitor (the owner's capacity fix 3, 2026-10-28):
// pages are ready copies, and who is signed in (the header, the assistant's
// mascot button) is filled in by the browser from /api/me (session.tsx).
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${jetbrainsMono.variable} h-full antialiased`}
      // The theme script may add data-theme before React starts.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only rounded-button bg-accent font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:px-4"
        >
          Skip to content
        </a>
        {testMode() && (
          <p
            role="note"
            className="bg-warning-bg px-4 py-2 text-center text-[14px] font-semibold text-warning"
          >
            Test mode: GitHub and the AI are replaced by test data.
          </p>
        )}
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {/* Outbound clicks, counted per site: no cookie, nothing about the
            visitor (src/lib/links/clicks.ts). Renders nothing. */}
        <OutboundClicks />
        <SessionProvider>
          <FavouritesProvider>
            <AssistantProvider>
              <SiteHeader />
              <main id="main" className="flex flex-1 flex-col">
                {children}
              </main>
              <SiteFooter />
            </AssistantProvider>
          </FavouritesProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
