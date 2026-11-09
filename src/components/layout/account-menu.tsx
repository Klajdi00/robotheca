"use client";

import Link from "next/link";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import type { Me } from "@/app/api/me/route";
import { signOut } from "@/app/login/actions";
import { useSitePath } from "@/components/layout/use-site-path";
import { githubAvatarUrl, initialOf } from "@/lib/avatar";
import { Avatar } from "./avatar";
import {
  announceMenuOpened,
  useMenuDismiss,
  wasLinkClick,
} from "./menu-dismiss";
import { isLive } from "@/lib/site";

const item =
  "flex min-h-11 w-full items-center rounded-button px-3 text-left text-[15px] text-text-2 hover:bg-panel-2 hover:text-text";

/**
 * The signed-in user's menu: a disclosure. Filled in by the browser from
 * /api/me (session.tsx); admin pages check again on the server. It closes
 * on a tap on one of its links, a tap outside, Escape, a new page, and when
 * the phone Menu opens (the owner, 2026-11-04: "Your favourites" left it
 * open over the next page).
 */
export function AccountMenu({
  user,
  admin,
}: {
  user: NonNullable<Me["user"]>;
  admin: boolean;
}) {
  const pathname = useSitePath();
  const id = useId();
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  // Open on the page where it was opened: a new page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const close = useCallback((options?: { focusButton?: boolean }) => {
    setOpenOn(null);
    if (options?.focusButton) summary.current?.focus();
  }, []);
  const inside = useMemo(() => [details], []);
  useMenuDismiss(id, open, close, inside);

  // GitHub login, or the name of someone signed in with Google only.
  const shown = user.login ? `@${user.login}` : user.name;
  return (
    <details
      ref={details}
      open={open}
      onToggle={(event) => {
        const now = event.currentTarget.open;
        if (now === open) return;
        setOpenOn(now ? pathname : null);
        if (now) announceMenuOpened(id);
      }}
      // Escape works from the first moment, before the menu's listeners
      // are set (a quick key after the click was lost on a slow phone).
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !event.currentTarget.open) return;
        event.currentTarget.open = false;
        close({ focusButton: true });
      }}
      // Never narrower than its avatar: on a 360px phone the GitHub runner's
      // Linux text (2026-11-06) squeezed it to 34px.
      className="group relative shrink-0"
    >
      <summary
        ref={summary}
        className="flex min-h-11 shrink-0 cursor-pointer list-none items-center gap-2 rounded-button px-1 text-[15px] font-semibold text-text hover:bg-panel-2 sm:px-2 [&::-webkit-details-marker]:hidden"
      >
        <Avatar
          src={githubAvatarUrl(user)}
          initial={initialOf(user.login ?? user.name)}
        />
        {/* On a phone only the avatar shows (the owner, 2026-10-23); the
            name stays for screen readers. */}
        <span className="sr-only sm:not-sr-only sm:max-w-[16ch] sm:truncate">
          <span className="sr-only">Account menu for </span>
          {shown}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden="true"
          className="hidden transition-transform group-open:rotate-180 sm:block"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      {/* A link's click closes the menu; the next page closes it anyway,
          but a link to the page already shown would not. */}
      <div
        onClick={(event) => {
          if (wasLinkClick(event)) close();
        }}
        className="absolute right-0 z-20 mt-1 flex w-60 flex-col gap-0.5 rounded-card border border-border-strong bg-panel p-1.5 shadow-lg"
      >
        {isLive("/import") && (
          <Link href="/import" className={item}>
            Import a robot
          </Link>
        )}
        <Link href="/account/favourites" className={item}>
          Your favourites
        </Link>
        <Link href="/account/workshop" className={item}>
          My workshop
        </Link>
        <Link href="/account" className={item}>
          Your account
        </Link>
        {admin && (
          <Link href="/admin/suggestions" className={item}>
            Review suggestions
          </Link>
        )}
        {admin && (
          <Link href="/admin/survey" className={item}>
            Import from surveys
          </Link>
        )}
        {admin && (
          <Link href="/admin/reports" className={item}>
            Reports
          </Link>
        )}
        {admin && (
          <Link href="/admin/stats" className={item}>
            Dashboard
          </Link>
        )}
        {admin && (
          <Link href="/admin/featured" className={item}>
            Featured robots
          </Link>
        )}
        {admin && (
          <Link href="/admin/guides" className={item}>
            Step-by-step guides
          </Link>
        )}
        {admin && (
          <Link href="/admin/sensors" className={item}>
            Sensor and board tags
          </Link>
        )}
        {admin && (
          <Link href="/admin/use-it" className={item}>
            Install commands to check
          </Link>
        )}
        {admin && (
          <Link href="/admin/x-posts" className={item}>
            Draft X posts
          </Link>
        )}
        {admin && (
          <Link href="/admin/mentions" className={item}>
            Mentions and press
          </Link>
        )}
        {admin && (
          <Link href="/admin/links" className={item}>
            Link check
          </Link>
        )}
        {admin && (
          <Link href="/admin/scout" className={item}>
            Scout
          </Link>
        )}
        {admin && (
          <Link href="/admin/home-photos" className={item}>
            Home photos
          </Link>
        )}
        <form action={signOut}>
          <button type="submit" className={item}>
            Sign out
          </button>
        </form>
      </div>
    </details>
  );
}
