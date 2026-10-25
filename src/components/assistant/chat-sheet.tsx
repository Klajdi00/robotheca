"use client";

import { useEffect, useId, useRef } from "react";
import { AskPanel, type ChatTurn, type UpdateThread } from "./ask-panel";

// The chat (the owner, 2026-10-24): a modal dialog, from the right on wide
// screens (400 px) and from the bottom on phones (80% of the height). The
// browser keeps focus inside it and closes it with Escape; focus then goes
// back to the mascot button (AssistantProvider's onClose). Loaded on the
// first click only.

export function ChatSheet({
  robot,
  signedIn,
  turns,
  update,
  onClose,
}: {
  robot: { slug: string; name: string } | null;
  signedIn: boolean;
  /** This page's chat (kept when the sheet closes). */
  turns: ChatTurn[];
  update: UpdateThread;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // No close() on unmount: removing the dialog takes it out of the top
  // layer, and a close() there would fire onClose late (React's
  // development double run closed the chat as it opened).
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click on the dimmed page around the panel closes it.
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
      className="chat-sheet fixed m-0 hidden max-h-none max-w-none flex-col overflow-hidden border-border-strong bg-panel p-0 text-text shadow-2xl backdrop:bg-black/60 open:flex max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:h-[80dvh] max-sm:w-full max-sm:rounded-t-panel max-sm:border-t sm:inset-y-0 sm:right-0 sm:left-auto sm:h-dvh sm:w-[400px] sm:border-l"
    >
      <div className="flex flex-none items-center justify-between gap-3 border-b border-border px-4 py-2">
        <h2 id={titleId} className="min-w-0 text-[17px] font-extrabold">
          {robot ? `Ask about ${robot.name}` : "Ask the assistant"}
        </h2>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className="inline-flex size-11 flex-none items-center justify-center rounded-button text-text-2 hover:bg-panel-2 hover:text-text"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
          <span className="sr-only">Close the assistant</span>
        </button>
      </div>
      {/* The chat scrolls; the question box stays at the bottom. */}
      <div className="flex min-h-0 flex-1 flex-col">
        <AskPanel
          robot={robot}
          signedIn={signedIn}
          turns={turns}
          update={update}
        />
      </div>
    </dialog>
  );
}
