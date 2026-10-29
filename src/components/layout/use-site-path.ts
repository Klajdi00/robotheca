"use client";

import { usePathname } from "next/navigation";
import { HOME_COPY_PATH } from "@/lib/site";

/**
 * The address the visitor sees. The home page is served from its ready
 * copy's address (HOME_COPY_PATH, rewritten from "/"), and Next.js may
 * give either one to usePathname on the server or in the browser: both are
 * "/" here, so what a component renders never differs between the two
 * (no hydration mismatch). Components use this, never usePathname.
 */
export function useSitePath(): string {
  const path = usePathname();
  return path === HOME_COPY_PATH ? "/" : path;
}
