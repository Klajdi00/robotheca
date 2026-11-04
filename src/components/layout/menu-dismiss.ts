"use client";

import { type RefObject, useEffect } from "react";

// The header's menus (the account menu and the phone Menu) close the same
// way (the owner, 2026-11-04, item 22.9 a and b): on a tap on one of their
// links, a tap outside, Escape, and when the other one opens. Only one is
// open at a time.

const OPENED = "robotheca:menu-opened";

/** Tells the other header menus to close. */
export function announceMenuOpened(id: string): void {
  window.dispatchEvent(new CustomEvent<string>(OPENED, { detail: id }));
}

/**
 * While `open`: `close` on Escape, on a pointer press outside every element
 * of `inside`, and when another header menu opens.
 */
export function useMenuDismiss(
  id: string,
  open: boolean,
  close: (options?: { focusButton?: boolean }) => void,
  inside: ReadonlyArray<RefObject<HTMLElement | null>>,
): void {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close({ focusButton: true });
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!inside.some((ref) => ref.current?.contains(target))) close();
    };
    const onOther = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) close();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener(OPENED, onOther);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener(OPENED, onOther);
    };
  }, [id, open, close, inside]);
}

/** A click that followed a link inside a menu: the menu closes. */
export function wasLinkClick(event: React.MouseEvent): boolean {
  return (event.target as Element | null)?.closest("a") != null;
}
