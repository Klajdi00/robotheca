import type { Metadata } from "next";
import { Suspense } from "react";
import { NavigationProgress } from "@/components/layout/navigation-progress";
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AssistantProvider } from "@/components/assistant/assistant";
import { assistantOpen } from "@/lib/assistant/flag";
import { getUser, isAdmin } from "@/lib/session";
import { authLive, siteUrl } from "@/lib/site";
import { testMode } from "@/lib/test-mode";
import "./globals.css";

// One variable font file for every weight (instead of one file per weight).
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  // No swap after first paint: a late font must not move the page (CLS).
  // It is preloaded, so it is normally ready before the first paint.
  display: "optional",
});

// Commit hashes, file names and the spec sheets of robot cards (the
// 2026-10-11 refresh): on most pages, so preloaded like the main font.
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  display: "optional",
  weight: ["400"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Robotheca: the open-source robot library",
    template: "%s · Robotheca",
  },
  description:
    "Discover open-source physical robots: 3D models, parts lists with prices, code, AI models and build guides, all in one place.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // The assistant's mascot button, on every page while the assistant is
  // open to this visitor (ASSISTANT_ENABLED: admins only for now).
  const user = authLive ? await getUser() : null;
  const assistant = assistantOpen(isAdmin(user));
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${plexMono.variable} h-full antialiased`}
    >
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
        <AssistantProvider enabled={assistant} signedIn={user !== null}>
          <SiteHeader />
          <main id="main" className="flex flex-1 flex-col">
            {children}
          </main>
          <SiteFooter />
        </AssistantProvider>
      </body>
    </html>
  );
}
