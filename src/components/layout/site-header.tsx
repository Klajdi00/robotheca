import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { getUser } from "@/lib/session";
import { authLive, isLive, mainNav } from "@/lib/site";
import { AccountMenu } from "./account-menu";
import { NavLink } from "./nav-link";

export async function SiteHeader() {
  const searchLive = isLive("/explore");
  const user = authLive ? await getUser() : null;

  return (
    <header className="border-b border-border bg-bg text-text">
      {/* Below lg the menu has its own row, so the first row only needs a
          small gap: with "Beta" it still fits beside search and Log in on a
          390px phone (2026-10-14). */}
      <div className="mx-auto flex w-full max-w-page flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3 sm:px-10 lg:gap-x-8">
        {/* "Beta" next to the logo for the public beta (step 7, 2026-10-14).
            Plain text outside the logo's link, so the link keeps its name
            and its 44px height; the footer has the feedback link. */}
        <div className="flex items-center gap-1.5">
          <Logo />
          <span className="rounded-chip border border-border-strong bg-selected px-1.5 py-0.5 text-[12px] leading-none font-bold text-link-hover">
            Beta
          </span>
        </div>

        {/* Below lg the menu is one row that scrolls sideways, under the
            logo, search and avatar row (the owner, 2026-10-23: three lines
            on a phone before); on a desktop it sits in the header row. */}
        {mainNav.length > 0 && (
          <nav
            aria-label="Main"
            className="order-3 flex w-full gap-x-6 overflow-x-auto whitespace-nowrap lg:order-2 lg:w-auto lg:flex-1 lg:flex-wrap lg:gap-x-7 lg:gap-y-1 lg:overflow-visible lg:whitespace-normal"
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

        {(searchLive || authLive) && (
          <div className="order-2 ml-auto flex items-center gap-2 lg:order-3">
            {searchLive && (
              <Link
                href="/search"
                aria-label="Search robots, software and AI models"
                className="inline-flex size-11 items-center justify-center rounded-button text-text hover:bg-panel"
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
            {user && <AccountMenu user={user} />}
            {authLive && !user && (
              <>
                {/* GitHub is the only sign-in method, so both links lead to /login. */}
                <Link
                  href="/login"
                  className="hidden h-11 items-center px-3.5 text-[15px] font-semibold text-text hover:text-link-hover sm:inline-flex"
                >
                  Log in
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center rounded-button bg-accent px-5 text-[15px] font-bold text-white hover:brightness-110"
                >
                  <span className="sm:hidden">Log in</span>
                  <span className="hidden sm:inline">Sign up</span>
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
