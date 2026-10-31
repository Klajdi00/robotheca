"use client";

import Link from "next/link";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSession } from "@/components/layout/session";
import { cx } from "@/lib/cx";
import type { FavouriteKind } from "@/lib/favourite-change";

// Favourites (docs/ACCOUNTS_PLAN.md a, the owner's yes of 2026-10-30): the
// heart on robot, software and AI model cards and pages. Pages are the same
// ready copy for everyone, so the hearts fill in the browser from
// /api/favourites, asked once per page and only when a heart is on it.
// Signed out, a heart opens "Sign in to save this". A tap changes the heart
// at once, and goes back if the server says no.

type Saved = Record<FavouriteKind, ReadonlySet<string>>;

interface Favourites {
  /** Still asking, or nobody signed in yet known. */
  ready: boolean;
  signedIn: boolean;
  isSaved(kind: FavouriteKind, slug: string): boolean;
  toggle(kind: FavouriteKind, slug: string, name: string): void;
  /** A heart is on the page: ask the server what is saved. */
  want(): void;
}

const NONE: Saved = { robot: new Set(), software: new Set() };

const FavouritesContext = createContext<Favourites>({
  ready: false,
  signedIn: false,
  isSaved: () => false,
  toggle: () => {},
  want: () => {},
});

export function FavouritesProvider({ children }: { children: ReactNode }) {
  const session = useSession();
  const [wanted, setWanted] = useState(false);
  const [saved, setSaved] = useState<Saved>(NONE);
  const [loaded, setLoaded] = useState(false);
  const [signInFor, setSignInFor] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  // Taps since the last answer from the server: they win over it.
  const pending = useRef(new Map<string, boolean>());

  const signedIn = !session.loading && !!session.user;

  // Asked again with each page (the session is asked again with each page).
  useEffect(() => {
    if (!wanted || !signedIn) return;
    let live = true;
    fetch("/api/favourites", { cache: "no-store" })
      .then((r) =>
        r.ok
          ? (r.json() as Promise<{ robots: string[]; software: string[] }>)
          : null,
      )
      .then((data) => {
        if (!live || !data) return;
        const next = {
          robot: new Set(data.robots),
          software: new Set(data.software),
        };
        for (const [key, on] of pending.current) {
          const [kind, slug] = key.split(":") as [FavouriteKind, string];
          if (on) next[kind].add(slug);
          else next[kind].delete(slug);
        }
        setSaved(next);
        setLoaded(true);
      })
      .catch(() => {
        // The hearts stay empty; a tap tries again.
      });
    return () => {
      live = false;
    };
  }, [wanted, signedIn, session]);

  const toggle = useCallback(
    (kind: FavouriteKind, slug: string, name: string) => {
      // Who is signed in is still being asked: a moment later it works.
      if (session.loading) return;
      if (!signedIn) {
        setSignInFor(name);
        return;
      }
      const key = `${kind}:${slug}`;
      const on = !saved[kind].has(slug);
      const apply = (value: boolean) =>
        setSaved((current) => {
          const set = new Set(current[kind]);
          if (value) set.add(slug);
          else set.delete(slug);
          return { ...current, [kind]: set };
        });
      apply(on);
      setProblem(null);
      pending.current.set(key, on);
      fetch("/api/favourites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, slug, on }),
      })
        .then(async (r) => {
          if (r.ok) return;
          const { status } = (await r.json().catch(() => ({}))) as {
            status?: string;
          };
          throw new Error(status ?? "failed");
        })
        .catch((error: Error) => {
          // Only the latest tap on this heart decides what it shows.
          if (pending.current.get(key) !== on) return;
          apply(!on);
          setProblem(
            error.message === "full"
              ? "You have 1,000 favourites, the most an account keeps. Remove one to add another."
              : error.message === "sign_in"
                ? "Please sign in again to save favourites."
                : `${name} could not be ${on ? "saved" : "removed"}. Please try again.`,
          );
        })
        .finally(() => {
          if (pending.current.get(key) === on) pending.current.delete(key);
        });
    },
    [session.loading, signedIn, saved],
  );

  const want = useCallback(() => setWanted(true), []);

  const value = useMemo<Favourites>(
    () => ({
      ready: !session.loading && (!signedIn || loaded),
      signedIn,
      isSaved: (kind, slug) => saved[kind].has(slug),
      toggle,
      want,
    }),
    [session.loading, signedIn, loaded, saved, toggle, want],
  );

  return (
    <FavouritesContext.Provider value={value}>
      {children}
      {signInFor !== null && (
        <SignInPanel name={signInFor} onClose={() => setSignInFor(null)} />
      )}
      {/* Only when a change failed: pages keep their own status areas
          (an empty one here made every page have two). */}
      {problem && (
        <p
          role="alert"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-[480px] rounded-card border border-border-strong bg-panel px-4 py-3 text-[15px] text-text shadow-lg"
        >
          {problem}{" "}
          <button
            type="button"
            onClick={() => setProblem(null)}
            className="ml-1 inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4"
          >
            Close
          </button>
        </p>
      )}
    </FavouritesContext.Provider>
  );
}

/** "Sign in to save this", then back to the same page. */
function SignInPanel({ name, onClose }: { name: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Shown only after a tap, never in the server's HTML: the address is
  // read in the browser.
  const [next] = useState(
    () => window.location.pathname + window.location.search,
  );

  // No close() on unmount (lessons.md, 2026-10-24): removing the dialog
  // takes it out of the top layer.
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  const button =
    "inline-flex h-11 items-center justify-center rounded-button px-4 text-[15px] font-bold";
  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
      className="m-auto w-[min(420px,calc(100vw-32px))] rounded-card border border-border-strong bg-panel p-5 text-text backdrop:bg-black/60"
    >
      <h2 id={titleId} className="text-[20px] font-extrabold">
        Sign in to save this
      </h2>
      <p className="mt-2 text-[15px] leading-relaxed text-text-2">
        Your favourites, such as {name}, are kept in your account, and only you
        see them. There are no passwords: sign in with GitHub, Google or a link
        sent by email.
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Link
          href={`/login?next=${encodeURIComponent(next)}`}
          className={cx(button, "bg-accent text-white hover:bg-[#1a5cc8]")}
        >
          Sign in
        </Link>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className={cx(button, "border border-border-strong hover:bg-panel-2")}
        >
          Not now
        </button>
      </div>
    </dialog>
  );
}

function Heart({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.3 0 5.7 3.1 4.5 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />
    </svg>
  );
}

/**
 * The heart. "card": an icon in a card's corner, above the card's link
 * (the card places it, with "absolute"); "page": a button with its word, beside a
 * page's other buttons. A toggle: its name stays, aria-pressed says
 * whether it is saved.
 */
export function FavouriteButton({
  kind,
  slug,
  name,
  variant = "card",
  className,
}: {
  kind: FavouriteKind;
  slug: string;
  name: string;
  variant?: "card" | "page";
  className?: string;
}) {
  const favourites = useContext(FavouritesContext);
  const { want } = favourites;
  useEffect(() => want(), [want]);
  const saved = favourites.isSaved(kind, slug);
  const onClick = () => favourites.toggle(kind, slug, name);

  if (variant === "page")
    return (
      <button
        type="button"
        aria-pressed={saved}
        onClick={onClick}
        data-favourite={favourites.ready ? "ready" : "loading"}
        className={cx(
          "inline-flex h-[46px] items-center gap-2 rounded-button border-2 px-[18px] text-[15px] font-bold hover:bg-panel-2",
          saved ? "border-text" : "border-border-strong",
          className,
        )}
      >
        <Heart filled={saved} className="size-5" />
        Favourite
      </button>
    );
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Favourite: ${name}`}
      onClick={onClick}
      data-favourite={favourites.ready ? "ready" : "loading"}
      className={cx(
        // Positioned by the card (absolute); z-10 lifts it above the
        // card's stretched link.
        "group/heart z-10 inline-flex size-11 items-center justify-center",
        className,
      )}
    >
      <span className="inline-flex size-8 items-center justify-center rounded-full border border-border-light bg-card-light text-text-dark group-hover/heart:border-text-dark">
        <Heart filled={saved} className="size-[18px]" />
      </span>
    </button>
  );
}
