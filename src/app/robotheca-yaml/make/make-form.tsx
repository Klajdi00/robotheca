"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import { GUIDE_PATH } from "@/lib/robot-yaml/moves";
import { type MakeState, makeRobothecaYamlAction } from "./actions";

// The guide's "Make my robotheca.yaml" box (the owner's go of 2026-11-08):
// a public GitHub repository in, the proposed file on the next page.

const MESSAGES: Record<NonNullable<MakeState["error"]>, string> = {
  signed_out:
    "Please sign in first: each reading uses Robotheca's GitHub allowance.",
  invalid_link: "Paste a GitHub repository link, like github.com/owner/repo.",
  too_many:
    "You have asked for many files in the last hour. Please wait a little and try again.",
};

export function MakeForm() {
  const [state, action, pending] = useActionState<MakeState, FormData>(
    makeRobothecaYamlAction,
    {},
  );
  const inputId = useId();
  const helpId = useId();
  const error = state.error ? MESSAGES[state.error] : null;

  return (
    <form method="POST" action={action} className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-[15px] font-semibold">
        Your robot&apos;s GitHub repository
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={inputId}
          name="repository"
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          required
          defaultValue={state.input ?? ""}
          placeholder="github.com/owner/repository"
          aria-describedby={helpId}
          aria-invalid={error ? true : undefined}
          className="h-[52px] min-w-0 flex-[1_1_320px] rounded-input border border-border-strong bg-bg px-4 font-mono text-[16px] text-text placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-[52px] rounded-button bg-accent px-6 text-[15px] font-bold text-white hover:brightness-110 disabled:opacity-60"
        >
          {pending ? "Starting…" : "Make my robotheca.yaml"}
        </button>
      </div>
      <p id={helpId} className="text-[14px] text-muted">
        Public repositories, for signed-in visitors. Robotheca reads the files
        and licence files as data, runs nothing, uses no AI and publishes
        nothing.
      </p>
      <div aria-live="polite">
        {error && !pending && (
          <div
            role="alert"
            className="mt-1 rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
          >
            <p>{error}</p>
            {state.error === "signed_out" && (
              <p className="mt-1">
                <Link
                  href={`/login?next=${encodeURIComponent(`${GUIDE_PATH}#make`)}`}
                  className="font-semibold underline underline-offset-4"
                >
                  Sign in
                </Link>
              </p>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
