"use client";

import { useSitePath } from "@/components/layout/use-site-path";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import type { Me } from "@/app/api/me/route";

// Who is signed in, asked by the browser (the owner's capacity fix 3,
// 2026-10-28): pages are the same ready copy for everyone, and the header,
// the account menu and the assistant's button fill in from /api/me. Asked
// again on each page change, so signing out (a Server Action that moves to
// another page) shows at once.

export interface Session extends Me {
  /** Still asking: the header keeps the account area's place, empty. */
  loading: boolean;
}

const NOBODY: Session = {
  loading: true,
  user: null,
  admin: false,
  assistant: false,
};

const SessionContext = createContext<Session>(NOBODY);

export function SessionProvider({ children }: { children: ReactNode }) {
  const pathname = useSitePath();
  const [session, setSession] = useState<Session>(NOBODY);
  useEffect(() => {
    let live = true;
    fetch("/api/me", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<Me>) : null))
      .then((me) => {
        if (live) setSession({ ...(me ?? NOBODY), loading: false });
      })
      .catch(() => {
        if (live) setSession({ ...NOBODY, loading: false });
      });
    return () => {
      live = false;
    };
  }, [pathname]);
  return (
    <SessionContext.Provider value={session}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): Session {
  return useContext(SessionContext);
}
