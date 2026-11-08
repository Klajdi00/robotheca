"use client";

import { useSession } from "@/components/layout/session";

// "Suggest a correction" on the "Before you build" card (track A, B12):
// robot pages are the same ready copy for everyone, so who is signed in is
// known only in the browser (src/components/layout/session.tsx). Signed-in
// visitors see the link while suggestions are open; everyone else nothing.

export function SuggestLink({
  href,
  open,
  label,
  className,
  children,
}: {
  href: string;
  /** Suggestions are open (src/lib/suggestions/fields.ts). */
  open: boolean;
  /** Its name for screen readers: the visible words first (WCAG 2.5.3). */
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const session = useSession();
  if (!open || session.loading || !session.user) return null;
  return (
    <a href={href} aria-label={label} className={className}>
      {children}
    </a>
  );
}
