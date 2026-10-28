"use client";

import Link from "next/link";
import { AccountMenu } from "./account-menu";
import { useSession } from "./session";

/**
 * The header's account area, filled in by the browser (session.tsx): the
 * account menu, or Log in and Sign up (below 1100px they are in the Menu,
 * phone-menu.tsx). While it asks, an empty box keeps the place on wide
 * screens, so the header does not move.
 */
export function AccountArea() {
  const session = useSession();
  if (session.loading) {
    return (
      <span
        aria-hidden="true"
        className="hidden h-11 w-[176px] nav:inline-flex"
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
        className="hidden h-11 items-center text-[15px] font-semibold whitespace-nowrap text-text hover:text-link nav:inline-flex"
      >
        Log in
      </Link>
      <Link
        href="/login"
        className="hidden h-11 items-center rounded-button bg-accent px-[18px] text-[15px] font-bold whitespace-nowrap text-white hover:bg-[#1a5cc8] nav:inline-flex"
      >
        Sign up
      </Link>
    </>
  );
}
