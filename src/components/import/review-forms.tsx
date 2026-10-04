"use client";

import { useActionState } from "react";
import {
  approveAction,
  rejectAction,
  type ReviewState,
} from "@/app/admin/actions";
import { FINISH_ERRORS } from "./messages";

/** An admin publishes or rejects a suggestion. */
export function ReviewForms({ id }: { id: string }) {
  const [approved, approve, approving] = useActionState<ReviewState>(
    approveAction.bind(null, id),
    {},
  );
  const [rejected, reject, rejecting] = useActionState<ReviewState, FormData>(
    rejectAction.bind(null, id),
    {},
  );
  const error = approved.error ?? rejected.error;

  return (
    <div className="flex flex-col gap-4 rounded-card border border-border bg-panel p-5">
      {error && (
        <div
          role="alert"
          className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
        >
          <p>{FINISH_ERRORS[error]}</p>
          {approved.problems && (
            <ul className="mt-1 list-disc pl-5">
              {approved.problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <form action={approve}>
        <button
          type="submit"
          disabled={approving || rejecting}
          className="inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60"
        >
          {approving
            ? "Publishing… (reading the 3D files)"
            : "Publish this robot"}
        </button>
      </form>
      <form action={reject} className="flex flex-col gap-2">
        <label htmlFor="note" className="text-[15px] font-semibold">
          Or reject it, with a note for the person who suggested it
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          maxLength={1000}
          className="w-full rounded-input border border-border-strong bg-bg px-3.5 py-2.5 text-[15px] text-text"
        />
        <div>
          <button
            type="submit"
            disabled={approving || rejecting}
            className="inline-flex h-11 items-center rounded-button border border-border-strong px-4 font-semibold hover:bg-panel-2 disabled:opacity-60"
          >
            {rejecting ? "Rejecting…" : "Reject"}
          </button>
        </div>
      </form>
    </div>
  );
}
