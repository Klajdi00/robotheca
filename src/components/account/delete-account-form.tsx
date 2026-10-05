"use client";

import { useActionState } from "react";
import {
  deleteAccountAction,
  type DeleteState,
  signInAgainAction,
} from "@/app/account/actions";

const MESSAGES: Record<NonNullable<DeleteState["error"]>, string> = {
  confirm: "Tick the box to confirm.",
  sign_in_again:
    "For your safety, deleting an account needs a recent sign-in (within the last day).",
  failed: "Your account could not be deleted. Please try again.",
};

/** "Delete my account", with a confirmation. */
export function DeleteAccountForm() {
  const [state, action, pending] = useActionState<DeleteState, FormData>(
    deleteAccountAction,
    {},
  );
  return (
    <form action={action} className="flex flex-col items-start gap-3">
      {state.error && (
        <div
          role="alert"
          className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
        >
          <p>{MESSAGES[state.error]}</p>
          {state.error === "sign_in_again" && (
            <button
              type="submit"
              formAction={signInAgainAction}
              formNoValidate
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Sign in again
            </button>
          )}
        </div>
      )}
      <label className="flex min-h-11 items-start gap-3 text-[15px]">
        <input
          type="checkbox"
          name="confirm"
          value="yes"
          required
          className="mt-1 size-5 flex-none accent-accent"
        />
        <span>
          Delete my account: my profile, sign-ins, sessions and imports. This
          cannot be undone.
        </span>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center rounded-button border border-warning px-5 font-bold text-warning hover:bg-warning-bg disabled:opacity-60"
      >
        {pending ? "Deleting…" : "Delete my account"}
      </button>
    </form>
  );
}
