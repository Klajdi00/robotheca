"use client";

import Link from "next/link";
import { useSitePath } from "@/components/layout/use-site-path";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { isLive, mainNav } from "@/lib/site";
import {
  announceMenuOpened,
  useMenuDismiss,
  wasLinkClick,
} from "./menu-dismiss";
import { isCurrent } from "./nav-link";
import { useSession } from "./session";

/**
 * The header's Menu button below 1100px (the redesign's header): search,
 * the menu, Import from GitHub, and Log in and Sign up when nobody is
 * signed in. It closes on a tap on one of its links, a tap outside, Escape,
 * a new page, and when the account menu opens (menu-dismiss.ts).
 */
export function PhoneMenu() {
  const pathname = useSitePath();
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Open on the page where it was opened: a new page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const session = useSession();
  const signedOut = !session.loading && !session.user;
  const close = useCallback((options?: { focusButton?: boolean }) => {
    setOpenOn(null);
    if (options?.focusButton) button.current?.focus();
  }, []);
  const inside = useMemo(() => [button, panel], []);
  useMenuDismiss(id, open, close, inside);

  const row =
    "flex min-h-[52px] items-center border-b border-border text-[18px] font-semibold";

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpenOn(open ? null : pathname);
          if (!open) announceMenuOpened(id);
        }}
        className="inline-flex h-11 shrink-0 items-center rounded-button border-2 border-text px-2.5 text-[15px] font-bold text-text hover:bg-panel-2 sm:px-3.5 nav:hidden"
      >
        {open ? "Close" : "Menu"}
      </button>
      {open && (
        <div
          ref={panel}
          id={id}
          onClick={(event) => {
            if (wasLinkClick(event)) close();
          }}
          className="absolute inset-x-0 top-full z-40 border-b-2 border-text bg-bg nav:hidden"
        >
          <div className="mx-auto w-full max-w-page px-[clamp(20px,4vw,56px)] pt-4 pb-7">
            <form
              action="/search"
              role="search"
              className="flex h-[52px] overflow-hidden rounded-input border-2 border-text bg-panel focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-accent"
            >
              <label htmlFor={`${id}-q`} className="sr-only">
                Search robots, software and AI models
              </label>
              <input
                id={`${id}-q`}
                name="q"
                type="search"
                // Whole at 360px (the owner, 2026-11-04: it was cut).
                placeholder="Robots, software, AI models"
                className="min-w-0 flex-1 bg-transparent px-3 text-[16px] text-text outline-none placeholder:text-muted sm:px-3.5"
              />
              <button
                type="submit"
                className="shrink-0 bg-accent px-3.5 text-[15px] font-bold text-white hover:bg-[#1a5cc8] sm:px-[18px]"
              >
                Search
              </button>
            </form>
            <nav aria-label="Menu" className="mt-3 flex flex-col">
              {mainNav.map((item) => {
                const current = isCurrent(pathname, item.href, item.also ?? []);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className={cx(row, current ? "text-text" : "text-muted")}
                  >
                    {item.label}
                  </Link>
                );
              })}
              {isLive("/import") && (
                <Link href="/import" className={cx(row, "text-text")}>
                  Import from GitHub
                </Link>
              )}
              {signedOut && (
                <Link href="/login" className={cx(row, "text-text")}>
                  Log in
                </Link>
              )}
            </nav>
            {signedOut && (
              <Link
                href="/login"
                className="mt-5 flex h-[52px] items-center justify-center rounded-button bg-accent text-[16px] font-bold text-white hover:bg-[#1a5cc8]"
              >
                Sign up
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
