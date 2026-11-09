"use client";

import { useActionState } from "react";
import {
  type SuggestionDecideState,
  suggestionDecideAction,
} from "@/app/admin/reports/actions";

// Accept or Decline a suggested correction (track A, B12), on
// /admin/reports. Accept is offered only where it can apply; `cannot` says
// why not.

const button =
  "inline-flex h-11 items-center rounded-button border-2 border-text px-4 font-bold hover:bg-panel-2 disabled:opacity-60";

const accept =
  "inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60";

export function SuggestionDecideButtons({
  id,
  cannot,
}: {
  id: string;
  cannot: string | null;
}) {
  const [state, action, pending] = useActionState<
    SuggestionDecideState,
    FormData
  >(suggestionDecideAction, {});
  return (
    <form method="POST" action={action} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={id} />
      {cannot && <p className="text-[14px] text-text-2">{cannot}</p>}
      <div className="flex flex-wrap gap-3">
        {!cannot && (
          <button
            type="submit"
            name="decision"
            value="accept"
            disabled={pending}
            className={accept}
          >
            Accept and change the page
          </button>
        )}
        <button
          type="submit"
          name="decision"
          value="decline"
          disabled={pending}
          className={button}
        >
          Decline
        </button>
      </div>
      {state.error && (
        <p role="alert" className="text-[14px] font-semibold text-warning">
          {state.error}
        </p>
      )}
    </form>
  );
}
