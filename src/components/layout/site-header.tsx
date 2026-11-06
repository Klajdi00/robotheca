import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { authLive, isLive, mainNav } from "@/lib/site";
import { AccountArea } from "./account-area";
import { NavLink } from "./nav-link";
import { PhoneMenu } from "./phone-menu";
import { ThemeToggle } from "./theme-toggle";

// The redesign's header (docs/design/Manual Header.dc.html, 2026-10-28): a
// 64px row over a 2px ink rule; the menu, Import from GitHub, search, the
// theme button and the account on wide screens, a Menu button below 1100px.
// The same for every visitor (capacity fix 3): who is signed in is filled
// in by the browser (account-area.tsx).
export function SiteHeader() {
  const searchLive = isLive("/explore");

  return (
    <header className="relative z-30 bg-bg text-text">
      <div className="mx-auto w-full max-w-page px-[clamp(20px,4vw,56px)]">
        {/* Tighter gaps below 640px leave room on a 360px phone when text
            renders wider (Linux, or before the web font loads). */}
        <div className="flex h-16 items-center gap-x-1 border-b-2 border-text sm:gap-x-2 nav:gap-x-9">
          {/* "Beta" next to the logo for the public beta (step 7,
              2026-10-14), plain text outside the logo's link. */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <Logo />
            <span className="rounded-chip border border-border-strong px-1 py-0.5 text-[11px] leading-none font-bold text-muted sm:text-[12px]">
              Beta
            </span>
          </div>

          {mainNav.length > 0 && (
            <nav
              aria-label="Main"
              className="hidden items-center gap-x-6 nav:flex"
            >
              {mainNav.map((item) => (
                <NavLink
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  also={item.also}
                />
              ))}
            </nav>
          )}

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1.5 nav:gap-3">
            {isLive("/import") && (
              <Link
                href="/import"
                className="hidden min-h-11 items-center text-[15px] font-semibold whitespace-nowrap text-text hover:text-link nav:inline-flex"
              >
                Import from GitHub
              </Link>
            )}
            {searchLive && (
              <Link
                href="/search"
                aria-label="Search robots, software and AI models"
                className="hidden size-11 items-center justify-center rounded-button text-text hover:bg-panel-2 nav:inline-flex"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-5-5" />
                </svg>
              </Link>
            )}
            <ThemeToggle />
            {/* Phones: the account at the far right, after Menu, its menu
                aligned to the right edge (the owner, 2026-11-04). Menu is
                hidden on wide screens, so nothing moves there. */}
            <PhoneMenu />
            {authLive && <AccountArea />}
          </div>
        </div>
      </div>
    </header>
  );
}
