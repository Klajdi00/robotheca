"use client";

import Link from "next/link";
import {
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { answerBlocks, type Block, type Inline } from "@/lib/assistant/blocks";
import { readEvents } from "@/lib/assistant/events";
import type { AssistantResponse } from "@/lib/assistant/response";
import { welcome } from "@/lib/assistant/small-talk";
import { Mascot } from "./mascot";

// The build assistant as a conversation, inside the mascot button's panel
// (chat-sheet.tsx; the owner, 2026-10-24 and 2026-10-25): about the robot
// page's robot, or "What can I build?" elsewhere (docs/AI_ASSISTANT.md
// §1.1, §1.16). The last answers of the same page go with each question, so
// that "how much does it cost?" follows on; the answer shows as it is
// written; Robotheca's warnings, sources and legal notice come once it is
// complete. The AI notice heads the chat (§1.10), every answer carries a
// machine-readable mark, and general tips sit in their own box.

const MAX_CHARS = 500;
/** Earlier exchanges sent with a question (cleanHistory keeps 3). */
const MAX_HISTORY = 3;
const link =
  "text-link underline decoration-1 underline-offset-4 hover:text-link-hover";

/** One question of the chat and its answer. */
export interface ChatTurn {
  id: number;
  question: string;
  /** The answer as it streams; the final response replaces it. */
  text: string;
  /** null while the answer is being written. */
  response: AssistantResponse | null;
}

export type UpdateThread = (change: (turns: ChatTurn[]) => ChatTurn[]) => void;

const when = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });

export function AskPanel({
  robot,
  signedIn,
  turns,
  update,
}: {
  /** The robot page's robot; null elsewhere ("What can I build?"). */
  robot: { slug: string; name: string } | null;
  signedIn: boolean;
  /** This page's chat, kept by AssistantProvider while the visit lasts. */
  turns: ChatTurn[];
  update: UpdateThread;
}) {
  const id = useId();
  const [question, setQuestion] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const newest = useRef<HTMLLIElement>(null);
  const busy = turns.some((t) => t.response === null);
  const last = turns.at(-1);
  const count = turns.length;
  const intro = welcome(
    { kind: "capabilities", language: "en" },
    robot?.name ?? null,
  );

  // A new question goes to the top of the chat, and its answer is read
  // from its first line as it is written (following the text down left
  // the start of long answers out of sight).
  // Only the chat scrolls: scrollIntoView also scrolled the panel itself on
  // a phone, and its title and close button went out of sight.
  useEffect(() => {
    const list = scroller.current;
    const item = newest.current;
    if (count > 0 && list && item) list.scrollTop = item.offsetTop - 12;
  }, [count]);

  async function ask(text: string) {
    const asked = text.trim();
    if (!asked || busy || asked.length > MAX_CHARS) return;
    const turnId = (last?.id ?? 0) + 1;
    const history = turns
      .flatMap((t) =>
        t.response?.status === "answered"
          ? [{ question: t.question, answer: t.response.answer }]
          : [],
      )
      .slice(-MAX_HISTORY);
    const patch = (change: (t: ChatTurn) => Partial<ChatTurn>) =>
      update((all) =>
        all.map((t) => (t.id === turnId ? { ...t, ...change(t) } : t)),
      );
    setQuestion("");
    setCopied(null);
    update((all) => [
      ...all,
      { id: turnId, question: asked, text: "", response: null },
    ]);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: asked, robot: robot?.slug, history }),
      });
      const type = response.headers.get("Content-Type") ?? "";
      if (!response.body || !type.includes("text/event-stream")) {
        const body = (await response.json()) as AssistantResponse;
        patch(() => ({ response: body }));
        return;
      }
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let buffer = "";
      let ended = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const { events, rest } = readEvents(buffer + value);
        buffer = rest;
        for (const event of events) {
          if (event.type === "text") {
            patch((t) => ({ text: t.text + event.text }));
          } else if (event.type === "reset") {
            // A model failed half-way: the next one starts again.
            patch(() => ({ text: "" }));
          } else {
            ended = true;
            patch(() => ({ response: event.response }));
          }
        }
      }
      if (!ended) patch(() => ({ response: { status: "failed" } }));
    } catch {
      patch(() => ({ response: { status: "failed" } }));
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void ask(question);
  }

  // Enter sends, Shift+Enter starts a new line (not while composing CJK).
  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      void ask(question);
    }
  }

  async function copy(turn: ChatTurn) {
    if (turn.response?.status !== "answered") return;
    const text = [
      turn.response.answer,
      turn.response.legalNotice,
      "AI-generated by Robotheca",
    ]
      .filter(Boolean)
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(turn.id);
    } catch {
      setCopied(null);
    }
  }

  // Sign-in comes back to the page the chat was opened on.
  const here =
    typeof window === "undefined" ? "/" : window.location.pathname || "/";
  const done = last?.response ?? null;
  return (
    <>
      {/* relative: the questions' offsetTop is measured from here. */}
      <div
        ref={scroller}
        className="relative min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4"
      >
        <p className="text-[13px] text-text-2">
          <strong className="text-text">
            AI assistant. You are chatting with an AI, not a person.
          </strong>{" "}
          Robot facts come only from{" "}
          {robot
            ? "this robot's documents on Robotheca"
            : "the facts and parts lists of the robots on Robotheca"}
          , with links to where they come from; general tips are marked. It can
          be wrong: check the creator&apos;s guide before you cut, solder,
          charge or plug anything in. Please don&apos;t include personal or
          sensitive information.
        </p>

        {turns.length === 0 ? (
          <AssistantSays>
            <p className="text-[15px] text-text">{intro.text}</p>
            {signedIn && (
              <Suggestions
                label={intro.tryThese}
                items={intro.examples}
                disabled={busy}
                onPick={ask}
              />
            )}
          </AssistantSays>
        ) : (
          <>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  update(() => []);
                  field.current?.focus();
                }}
                className="inline-flex min-h-11 items-center rounded-button px-3 text-[14px] font-semibold text-text-2 hover:bg-panel-2 hover:text-text disabled:opacity-60"
              >
                New chat
              </button>
            </div>
            <ol className="flex flex-col gap-4">
              {turns.map((turn) => (
                <li
                  key={turn.id}
                  ref={turn.id === last?.id ? newest : undefined}
                  className="flex scroll-mt-3 flex-col gap-3"
                >
                  <p className="ml-auto max-w-[85%] rounded-card bg-selected px-3 py-2 text-[15px] whitespace-pre-line text-text">
                    <span className="sr-only">You: </span>
                    {turn.question}
                  </p>
                  <Reply
                    turn={turn}
                    robotPage={robot !== null}
                    latest={turn.id === last?.id}
                    busy={busy}
                    copied={copied === turn.id}
                    onCopy={() => copy(turn)}
                    onPick={ask}
                  />
                </li>
              ))}
            </ol>
          </>
        )}
      </div>

      {/* The finished answer, read out once (the streaming text is not). */}
      <p aria-live="polite" className="sr-only">
        {done?.status === "answered"
          ? `The assistant answered: ${done.answer}`
          : ""}
      </p>

      {!signedIn ? (
        <p className="flex-none border-t border-border px-4 py-3 text-[15px]">
          <Link
            href={`/login?next=${encodeURIComponent(here)}`}
            className={`inline-flex min-h-11 items-center font-semibold ${link}`}
          >
            Sign in to ask
          </Link>
        </p>
      ) : (
        // POST: a question never goes into the address, and the page is not
        // dimmed as for a navigation (navigation-progress.tsx follows GET
        // forms). The button stays disabled until the page has loaded.
        <form
          method="post"
          onSubmit={submit}
          className="flex-none border-t border-border bg-panel px-4 pt-3 pb-4"
        >
          <label htmlFor={`${id}-question`} className="sr-only">
            Your question
          </label>
          <div className="flex items-end gap-2">
            <textarea
              ref={field}
              id={`${id}-question`}
              name="question"
              rows={2}
              maxLength={MAX_CHARS}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={keyDown}
              placeholder={
                turns.length > 0
                  ? "Ask a follow-up question…"
                  : robot
                    ? `Ask about ${robot.name}…`
                    : "Your budget, your tools, the parts you have…"
              }
              aria-describedby={`${id}-count`}
              className="min-h-11 w-full flex-1 resize-none rounded-button border border-border-strong bg-bg px-3 py-2 text-[16px] text-text placeholder:text-muted"
            />
            <button
              type="submit"
              disabled={busy || !question.trim()}
              className="inline-flex h-11 flex-none items-center rounded-button bg-accent px-5 font-bold text-white disabled:opacity-60"
            >
              Ask
            </button>
          </div>
          <p id={`${id}-count`} className="mt-1 text-[12px] text-muted">
            {question.length} of {MAX_CHARS} characters · Enter sends,
            Shift+Enter starts a new line
          </p>
        </form>
      )}
    </>
  );
}

/** The mascot beside what the assistant says. */
function AssistantSays({
  children,
  busy = false,
  mark = false,
  generatedAt,
}: {
  children: ReactNode;
  busy?: boolean;
  /** An AI answer: labelled, and marked for machines (§1.10). */
  mark?: boolean;
  generatedAt?: string;
}) {
  return (
    <div className="mt-3 flex items-start gap-2">
      <span
        aria-hidden="true"
        className="mt-0.5 grid size-8 flex-none place-items-center rounded-full bg-[#0B0B0C] ring-1 ring-[#1F6FEB]/60"
      >
        {/* Thinking while the answer is written, then happy (design B). */}
        <Mascot
          className="size-6"
          state={busy ? "thinking" : mark ? "happy" : "idle"}
        />
      </span>
      <div
        aria-busy={busy || undefined}
        {...(mark
          ? {
              "data-ai-generated": "true",
              "data-ai-generator": "Robotheca build assistant",
              "data-generated-at": generatedAt,
            }
          : {})}
        className="min-w-0 flex-1 rounded-card border border-border bg-panel-2 px-3 py-2"
      >
        {mark && (
          <p className="mb-1 text-[12px] font-bold tracking-wide text-muted uppercase">
            AI-generated answer
          </p>
        )}
        {children}
      </div>
    </div>
  );
}

function Suggestions({
  label,
  items,
  disabled,
  onPick,
}: {
  label: string;
  items: string[];
  disabled: boolean;
  /** Sent at once, as if typed. */
  onPick: (question: string) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className="mt-3">
      <p className="text-[13px] font-semibold text-text-2">{label}</p>
      <ul className="mt-1.5 flex flex-col gap-1.5">
        {items.map((item) => (
          <li key={item}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(item)}
              className="inline-flex min-h-11 w-full items-center rounded-button border border-border-strong bg-panel px-3 py-2 text-left text-[14px] text-text hover:border-link hover:bg-panel-2 disabled:opacity-60"
            >
              {item}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Words({ parts }: { parts: Inline[] }) {
  return parts.map((p, i) =>
    p.bold ? (
      <strong key={i} className="font-semibold text-text">
        {p.text}
      </strong>
    ) : (
      <span key={i}>{p.text}</span>
    ),
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, i) => {
    if (block.type === "tip") {
      return (
        <aside
          key={i}
          aria-label={block.label}
          className="rounded-card border border-border-strong bg-panel px-3 py-2"
        >
          <p className="text-[13px] font-bold text-text">
            <span aria-hidden="true">💡 </span>
            <span>{block.label}</span>{" "}
            <span className="font-normal text-muted">
              · general knowledge, not from this robot&apos;s files
            </span>
          </p>
          <div className="mt-1 flex flex-col gap-2">
            <Blocks blocks={block.blocks} />
          </div>
        </aside>
      );
    }
    if (block.type === "list") {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List
          key={i}
          className={`flex flex-col gap-1 pl-5 ${block.ordered ? "list-decimal" : "list-disc"}`}
        >
          {block.items.map((item, j) => (
            <li key={j}>
              <Words parts={item} />
            </li>
          ))}
        </List>
      );
    }
    return (
      <p key={i}>
        {block.lines.map((line, j) => (
          <span key={j}>
            {j > 0 && <br />}
            <Words parts={line} />
          </span>
        ))}
      </p>
    );
  });
}

function AnswerText({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-2 text-[15px] text-text">
      <Blocks blocks={answerBlocks(text)} />
    </div>
  );
}

function Reply({
  turn,
  robotPage,
  latest,
  busy,
  copied,
  onCopy,
  onPick,
}: {
  turn: ChatTurn;
  robotPage: boolean;
  /** Follow-up buttons under the newest answer only. */
  latest: boolean;
  busy: boolean;
  copied: boolean;
  onCopy: () => void;
  onPick: (question: string) => void;
}) {
  const result = turn.response;
  const note = "text-[15px] text-text-2";
  if (result === null) {
    return (
      <AssistantSays busy mark={turn.text !== ""}>
        {turn.text ? (
          <AnswerText text={turn.text} />
        ) : (
          <p className={`${note} motion-safe:animate-pulse`}>
            {robotPage
              ? "Looking in this robot's guide…"
              : "Looking through the robots…"}
          </p>
        )}
      </AssistantSays>
    );
  }
  switch (result.status) {
    case "welcome":
      return (
        <AssistantSays>
          <div lang={result.welcome.language}>
            <p className="text-[15px] text-text">{result.welcome.text}</p>
            {latest && (
              <Suggestions
                label={result.welcome.tryThese}
                items={result.welcome.examples}
                disabled={busy}
                onPick={onPick}
              />
            )}
          </div>
        </AssistantSays>
      );
    case "answered":
      return (
        <AssistantSays mark generatedAt={result.generatedAt}>
          {result.warnings.map((w) => (
            <p
              key={w}
              role="note"
              className="mb-2 rounded-card border border-warning bg-warning-bg px-3 py-2 text-[14px] text-warning"
            >
              <strong>Safety: </strong>
              {w}
            </p>
          ))}
          <AnswerText text={result.answer} />
          {/* A part answer: where to ask for the rest (2026-10-24). */}
          {result.notInDocuments && result.repository && (
            <p className="mt-2 text-[14px] text-text-2">
              You can ask the creator on their{" "}
              <a
                href={`${result.repository}/issues`}
                className={link}
                rel="noopener"
              >
                Issues page
              </a>
              .
            </p>
          )}
          {result.legalNotice && (
            <p className="mt-2 text-[14px] font-semibold text-text-2">
              {result.legalNotice}
            </p>
          )}
          {result.sources.length > 0 && (
            <div className="mt-2">
              <p className="text-[13px] font-bold text-text-2">
                Where this comes from
              </p>
              <ul>
                {result.sources.map((s) => (
                  <li key={s.href + s.label}>
                    <Link
                      href={s.href}
                      className={`inline-flex min-h-11 items-center text-[14px] ${link}`}
                    >
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            type="button"
            onClick={onCopy}
            className="mt-1 inline-flex h-11 items-center rounded-button border border-border-strong px-4 text-[14px] font-semibold hover:bg-panel"
          >
            {copied ? "Copied" : "Copy the answer"}
          </button>
          {result.model && (
            <p className="mt-2 text-[12px] text-muted">
              Admins only: answered by {result.model}
              {result.fallback && result.fallback.length > 0
                ? `, after ${result.fallback
                    .map((f) => `${f.model} (${f.reason})`)
                    .join("; ")}`
                : ""}
              .
            </p>
          )}
          {latest && (
            <Suggestions
              label={
                result.kind === "clarify" ? "Quick answers" : "You could ask"
              }
              items={result.followUps}
              disabled={busy}
              onPick={onPick}
            />
          )}
        </AssistantSays>
      );
    // Robotheca's own friendly text, never the model's (2026-10-24).
    case "not_in_documents":
      return (
        <AssistantSays>
          {robotPage ? (
            <p className={note}>
              I couldn&apos;t find that in this robot&apos;s documents.
              {result.repository && (
                <>
                  {" "}
                  You can ask the creator on their{" "}
                  <a
                    href={`${result.repository}/issues`}
                    className={link}
                    rel="noopener"
                  >
                    Issues page
                  </a>
                  .
                </>
              )}
            </p>
          ) : (
            <p className={note}>
              I couldn&apos;t find a robot on Robotheca that fits that. Try a
              budget, a level or the parts you already have, for example:
              &ldquo;Best robot under €200 for a beginner?&rdquo;
            </p>
          )}
        </AssistantSays>
      );
    default:
      return (
        <AssistantSays>
          <p className={note}>{fixedText(result)}</p>
        </AssistantSays>
      );
  }
}

/** Robotheca's texts for the answers no model wrote. */
function fixedText(result: AssistantResponse): string {
  switch (result.status) {
    case "daily_limit":
      return `You have reached today's limit of questions. You can ask again from ${when(result.resetsAt)}.`;
    case "budget":
      return `The assistant is resting until ${when(result.resetsAt)}.`;
    case "too_fast":
      return "Please wait a minute before asking again.";
    case "too_long":
      return `Please keep your question under ${MAX_CHARS} characters.`;
    case "empty":
      return "Please type a question.";
    case "sign_in":
      return "Please sign in to ask.";
    case "closed":
      return "The assistant is not available here.";
    default:
      return "The assistant could not answer just now. Please try again later.";
  }
}
