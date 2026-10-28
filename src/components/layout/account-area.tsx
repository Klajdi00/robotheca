"use client";

import Link from "next/link";
import { AccountMenu } from "./account-menu";
import { useSession } from "./session";

/**
 * The header's account area, filled in by the browser (session.tsx): the
 * account menu, or Log in and Sign up. While it asks, an empty box keeps
 * the place, so the header does not move.
 */
export function AccountArea() {
  const session = useSession();
  if (session.loading) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-11 w-[88px] sm:w-[190px]"
      />
    );
  }
  if (session.user) {
    return <AccountMenu user={session.user} admin={session.admin} />;
  }
  return (
    <>
      {/* Both links lead to /login, which offers every way to sign in. */}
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
  );
}
