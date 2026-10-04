"use client";

import Link from "next/link";
import { useActionState } from "react";
import { type StartState, startImportAction } from "@/app/import/actions";
import { START_ERRORS } from "./messages";

/** Step 1: paste the repository link. */
export function StartForm({ initial = "" }: { initial?: string }) {
  const [state, action, pending] = useActionState<StartState, FormData>(
    startImportAction,
    {},
  );
  const error = state.error ? START_ERRORS[state.error] : null;

  return (
    <form
      action={action}
      className="flex flex-col gap-2 rounded-card border border-border bg-panel p-5"
    >
      <label htmlFor="repository" className="text-[15px] font-semibold">
        GitHub repository
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="repository"
          name="repository"
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          required
          defaultValue={state.input ?? initial}
          placeholder="github.com/owner/repository"
          aria-describedby="repository-help"
          aria-invalid={error ? true : undefined}
          className="h-[52px] min-w-0 flex-[1_1_360px] rounded-input border border-border-strong bg-bg px-4 font-mono text-[16px] text-text placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-[52px] rounded-button bg-accent px-6 text-[15px] font-bold text-white hover:brightness-110 disabled:opacity-60"
        >
          {pending ? "Analysing…" : "Analyse"}
        </button>
      </div>
      <p id="repository-help" className="text-[14px] text-muted">
        Public repositories only for now. Reading the files and the README can
        take up to a minute.
      </p>
      <div aria-live="polite">
        {pending && (
          <p className="text-[14px] text-text-2">
            Reading the repository at its latest commit…
          </p>
        )}
        {error && !pending && (
          <div
            role="alert"
            className="mt-1 rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
          >
            <p>{error}</p>
            {state.robot && (
              <p className="mt-1">
                <Link
                  href={`/robots/${state.robot.slug}`}
                  className="font-semibold underline underline-offset-4"
                >
                  See {state.robot.name}
                </Link>
                {" · "}
                <Link
                  href={`/robots/${state.robot.slug}/manage`}
                  className="underline underline-offset-4"
                >
                  Are you its creator? Manage it
                </Link>
              </p>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
