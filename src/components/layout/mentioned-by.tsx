"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { MentionedBy as Names } from "@/app/api/mentions/route";

// "Mentioned by ROS News, Weekly Robotics, …" at the bottom of every page
// (the owner, 2026-11-06, item 4b), linking to /press. The names come from
// /api/mentions once the page is shown; nothing shows until then, or when
// there is none.

export function MentionedBy({ className }: { className?: string }) {
  const [names, setNames] = useState<Names | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/mentions")
      .then((r) => (r.ok ? (r.json() as Promise<Names>) : null))
      .then((body) => live && body && setNames(body))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  if (!names || names.names.length === 0) return null;
  return (
    <p className={className}>
      <Link
        href="/press"
        className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:text-link-hover"
      >
        Mentioned by {names.names.join(", ")}
        {names.more ? ", …" : ""}
      </Link>
    </p>
  );
}
