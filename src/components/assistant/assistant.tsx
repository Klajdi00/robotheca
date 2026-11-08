"use client";

import dynamic from "next/dynamic";
import { useSitePath } from "@/components/layout/use-site-path";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ChatTurn, UpdateThread } from "./ask-panel";
import { useSession } from "@/components/layout/session";
import { Mascot } from "./mascot";

// The build assistant as a floating mascot button on every page (the
// owner, 2026-10-24): one way to chat. A robot page names its robot; the
// other pages ask the "What can I build?" assistant. The chat's code loads
// on the first click only.

type Robot = { slug: string; name: string };

interface AssistantState {
  robot: Robot | null;
  setRobot: (robot: Robot | null) => void;
  open: () => void;
  /** Open to this visitor (ASSISTANT_ENABLED, from /api/me). */
  enabled: boolean;
}

const AssistantContext = createContext<AssistantState | null>(null);

const ChatSheet = dynamic(
  () => import("./chat-sheet").then((m) => m.ChatSheet),
  { ssr: false },
);

const BUBBLE_KEY = "robotheca-assistant-bubble";

/** Shown once per visit (this tab), never if storage is blocked. */
function bubbleSeen(): boolean {
  try {
    return sessionStorage.getItem(BUBBLE_KEY) !== null;
  } catch {
    return true;
  }
}

/** Marked when it shows (React's development double run must not skip it). */
function markBubbleSeen() {
  try {
    sessionStorage.setItem(BUBBLE_KEY, "1");
  } catch {
    // Storage blocked: bubbleSeen() already said so.
  }
}

export function AssistantProvider({ children }: { children: ReactNode }) {
  // ASSISTANT_ENABLED for this visitor, from /api/me (session.tsx).
  const session = useSession();
  const enabled = session.assistant;
  const signedIn = session.user !== null;
  const [robot, setRobot] = useState<Robot | null>(null);
  // The page the chat was opened on: a link in an answer leads to another
  // page, and the chat is closed there.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const [bubble, setBubble] = useState(false);
  // Each page's chat, for this visit only (2026-10-25): closing the panel
  // keeps it; a reload or another page starts afresh. Nothing is stored.
  const [threads, setThreads] = useState<Record<string, ChatTurn[]>>({});
  const button = useRef<HTMLButtonElement>(null);
  const pathname = useSitePath();
  const isOpen = openOn === pathname;
  // A question keeps the update of the page it was asked on: an answer
  // still streaming after a link was followed lands in that page's chat.
  const update = useCallback<UpdateThread>(
    (change) => {
      setThreads((all) => ({
        ...all,
        [pathname]: change(all[pathname] ?? []),
      }));
    },
    [pathname],
  );

  const open = useCallback(() => {
    setBubble(false);
    setOpenOn(pathname);
  }, [pathname]);
  const close = useCallback(() => {
    setOpenOn(null);
    button.current?.focus();
  }, []);

  useEffect(() => {
    if (!enabled || bubbleSeen()) return;
    const show = window.setTimeout(() => {
      markBubbleSeen();
      setBubble(true);
    }, 1500);
    const hide = window.setTimeout(() => setBubble(false), 9500);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [enabled]);

  const state = useMemo(
    () => ({ robot, setRobot, open: enabled ? open : () => {}, enabled }),
    [robot, enabled, open],
  );

  return (
    <AssistantContext.Provider value={state}>
      {children}
      {enabled && (
        <>
          {/* Room under the footer, so the button never hides its links. */}
          <div aria-hidden="true" className="h-24 flex-none" />
          <div className="fixed right-4 bottom-4 z-40 flex items-end gap-3 sm:right-6 sm:bottom-6">
            {bubble && !isOpen && (
              <p
                aria-hidden="true"
                className="pointer-events-none mb-3 max-w-[200px] rounded-card border border-border-strong bg-panel px-3 py-2 text-[14px] font-semibold text-text shadow-lg motion-safe:animate-[bubble-in_0.3s_ease-out]"
              >
                {robot
                  ? "Ask me about this robot"
                  : "Ask me which robot to build"}
              </p>
            )}
            <button
              ref={button}
              type="button"
              onClick={open}
              aria-label="Ask the Robotheca assistant"
              aria-haspopup="dialog"
              aria-expanded={isOpen}
              className="grid size-16 flex-none place-items-center rounded-full bg-[#0B0B0C] shadow-lg ring-2 ring-[#1F6FEB]/60 hover:ring-[#58A6FF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#58A6FF]"
            >
              <Mascot
                className="size-11"
                // Design B's states (mockups/mascot-b/): looks up when the
                // chat opens, thinks while an answer is being written.
                state={
                  !isOpen
                    ? "idle"
                    : (threads[pathname] ?? []).some((t) => t.response === null)
                      ? "thinking"
                      : "open"
                }
              />
            </button>
          </div>
          {isOpen && (
            <ChatSheet
              robot={robot}
              signedIn={signedIn}
              turns={threads[pathname] ?? []}
              update={update}
              onClose={close}
            />
          )}
        </>
      )}
    </AssistantContext.Provider>
  );
}

/** A robot page names its robot while it is shown. */
export function AssistantRobot({ robot }: { robot: Robot }) {
  const state = useContext(AssistantContext);
  const setRobot = state?.setRobot;
  const { slug, name } = robot;
  useEffect(() => {
    setRobot?.({ slug, name });
    return () => setRobot?.(null);
  }, [setRobot, slug, name]);
  return null;
}

/** "Ask the assistant" in a page's menu: opens the same chat. */
export function AskAssistantButton({ className }: { className?: string }) {
  const state = useContext(AssistantContext);
  if (!state?.enabled) return null;
  return (
    <button
      type="button"
      onClick={state.open}
      aria-haspopup="dialog"
      className={className}
    >
      Ask the assistant
    </button>
  );
}
