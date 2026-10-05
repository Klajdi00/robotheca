"use client";

import Link from "next/link";
import { useActionState } from "react";
import { type FinishState, finishAction } from "@/app/import/actions";
import { FINISH_ERRORS } from "./messages";

/** Step 4: publish (the creator) or send for review (anyone else). */
export function FinishForm({
  id,
  kind,
  aiLabels,
  blocked,
  lastProblems,
}: {
  id: string;
  kind: "OWNER" | "SUGGESTION";
  /** Fields still filled in automatically and not changed by the user. */
  aiLabels: string[];
  blocked: boolean;
  /** Why the last attempt to publish failed (the worker found problems). */
  lastProblems?: string[];
}) {
  const [state, action, pending] = useActionState<FinishState, FormData>(
    finishAction.bind(null, id),
    {},
  );

  return (
    <form
      action={action}
      className="flex flex-col gap-4 rounded-card border border-border bg-panel p-6"
    >
      {aiLabels.length > 0 && (
        <div className="flex flex-col gap-2 rounded-card border border-link bg-panel-2 p-4 text-[15px]">
          <p className="font-semibold">
            Filled in automatically, still unchanged:
          </p>
          <p className="text-text-2">{aiLabels.join(", ")}.</p>
          <label className="flex min-h-11 items-start gap-3">
            <input
              type="checkbox"
              name="confirm_ai"
              value="yes"
              required
              className="mt-1 size-5 flex-none accent-accent"
            />
            <span>
              I have checked these fields against the repository, and they are
              correct.
            </span>
          </label>
        </div>
      )}

      {!state.error && lastProblems && lastProblems.length > 0 && (
        <div
          role="alert"
          className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
        >
          <p>The last attempt to publish did not work:</p>
          <ul className="mt-1 list-disc pl-5">
            {lastProblems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}
      {state.error && (
        <div
          role="alert"
          className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
        >
          <p>{FINISH_ERRORS[state.error]}</p>
          {state.problems && (
            <ul className="mt-1 list-disc pl-5">
              {state.problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/import/${id}`}
          className="inline-flex h-11 items-center rounded-button border border-border-strong px-4 font-semibold hover:bg-panel-2"
        >
          Back to the card
        </Link>
        <button
          type="submit"
          disabled={pending || blocked}
          className="inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60"
        >
          {pending
            ? kind === "OWNER"
              ? "Publishing…"
              : "Sending…"
            : kind === "OWNER"
              ? "Publish"
              : "Send for review"}
        </button>
      </div>
      <p className="text-[13px] text-muted">
        {kind === "OWNER"
          ? "Publishing checks every file again at the pinned commit and builds the 3D preview when the license allows it."
          : "An editor reviews the suggestion before it is published. You will see its status on the import page."}
      </p>
    </form>
  );
}
