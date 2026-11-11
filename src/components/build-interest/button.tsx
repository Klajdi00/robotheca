"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/components/layout/session";
import { countLine } from "@/lib/build-interest/rules";

// "I'd build this" on a robot page (track A, B13). The page is the same
// ready copy for everyone: it carries the count as it may be shown (three
// people or more, else nothing); who is signed in, and whether they marked
// this robot, is asked in the browser. A toggle: its name stays,
// aria-pressed says whether it is marked. Signed out, it leads to sign-in
// and back to this page.

const shape =
  "inline-flex h-[46px] items-center gap-2 rounded-button border-2 px-[18px] text-[15px] font-bold disabled:opacity-60";
const idle = "border-text hover:bg-panel-2";
const pressed = "border-accent bg-accent text-white hover:brightness-110";

function Tick() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function BuildInterestButton({
  slug,
  open,
  count: countAtRender,
}: {
  slug: string;
  /** "I'd build this" is open (src/lib/build-interest/rules.ts). */
  open: boolean;
  /** The count as it may be shown when the page was made, or null. */
  count: number | null;
}) {
  const session = useSession();
  const signedIn = !session.loading && !!session.user;
  const [marked, setMarked] = useState(false);
  const [count, setCount] = useState(countAtRender);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open || !signedIn) return;
    let gone = false;
    fetch(`/api/build-interest?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { marked?: boolean; count?: number | null } | null) => {
        if (gone || !body) return;
        setMarked(body.marked === true);
        if (body.count !== undefined) setCount(body.count);
      })
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [open, signedIn, slug]);

  if (!open) return null;

  async function toggle() {
    const on = !marked;
    setBusy(true);
    setFailed(false);
    try {
      const res = await fetch("/api/build-interest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, on }),
      });
      const body = (await res.json()) as {
        status?: string;
        count?: number | null;
      };
      if (!res.ok || body.status !== "ok") throw new Error(body.status);
      setMarked(on);
      setCount(body.count ?? null);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const line = countLine(count);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      {session.loading ? (
        // Its place is kept while the browser asks who is signed in.
        <button type="button" disabled className={`${shape} ${idle}`}>
          I&apos;d build this
        </button>
      ) : signedIn ? (
        <button
          type="button"
          aria-pressed={marked}
          disabled={busy}
          onClick={toggle}
          className={`${shape} ${marked ? pressed : idle}`}
        >
          {marked && <Tick />}
          I&apos;d build this
        </button>
      ) : (
        <a
          href={`/login?next=${encodeURIComponent(`/robots/${slug}`)}`}
          aria-label="I'd build this: sign in first"
          className={`${shape} ${idle}`}
        >
          I&apos;d build this
        </a>
      )}
      {line && <p className="text-[14px] text-text-2">{line}</p>}
      {failed && (
        <p role="alert" className="text-[14px] font-semibold text-warning">
          That did not work. Please try again.
        </p>
      )}
    </div>
  );
}
