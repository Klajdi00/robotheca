"use client";

import { useActionState, useState } from "react";
import {
  type DecideState,
  decideAction,
  type RestoreState,
  restoreAction,
} from "@/app/admin/reports/actions";
import { DECIDE_ACTIONS, GROUNDS } from "@/lib/reports/decide-options";

// The admin's decision on a report (DSA Art. 16(5)-(6), 17), and "Publish
// it again" after a review. The fields are what the statement of reasons
// says; the emails go when the decision is saved.

const field =
  "min-h-11 w-full rounded-input border border-border-strong bg-bg px-3 py-2 text-[15px] text-text aria-[invalid=true]:border-warning";
const primary =
  "inline-flex h-11 items-center rounded-button bg-accent px-5 font-bold text-white hover:brightness-110 disabled:opacity-60";
const fieldError = "text-[14px] font-semibold text-warning";
const GROUND_EXAMPLE = `e.g. "Copyright: the STL files are the reporter's own design, published without their permission." or "Terms, What you may add: no weapons."`;

export function DecisionForm({
  reportId,
  recipient,
  reporter,
}: {
  reportId: string;
  /** Who gets the statement of reasons if the robot is restricted. */
  recipient: string | null;
  /** Who reported (their email), told the outcome. */
  reporter: string | null;
}) {
  const [state, action, pending] = useActionState<DecideState, FormData>(
    decideAction.bind(null, reportId),
    {},
  );
  const [chosen, setChosen] = useState(state.values?.action ?? "");
  const errors = state.errors ?? {};
  const restricts = chosen === "UNPUBLISH" || chosen === "OTHER";

  if (state.done) {
    return (
      <p
        role="status"
        className="rounded-card bg-selected px-4 py-3 text-[15px]"
      >
        Decided.{" "}
        {state.done.reporterNotified
          ? "The person who reported was told. "
          : reporter
            ? "The email to the person who reported failed: write to them by hand. "
            : ""}
        {state.done.statementSent
          ? "The statement of reasons was sent."
          : restricts && recipient
            ? "The statement of reasons failed: send it by hand."
            : ""}
      </p>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      {(state.error || Object.keys(errors).length > 0) && (
        <p
          role="alert"
          className="rounded-card bg-warning-bg px-4 py-3 text-[15px] text-warning"
        >
          {state.error ?? "Please check the fields marked below."}
        </p>
      )}
      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 text-[15px] font-bold">What to do</legend>
        {DECIDE_ACTIONS.map((a) => (
          <label
            key={a.value}
            className="flex min-h-11 items-center gap-3 text-[15px]"
          >
            <input
              type="radio"
              name="action"
              value={a.value}
              defaultChecked={state.values?.action === a.value}
              onChange={() => setChosen(a.value)}
              className="size-5 accent-accent"
            />
            {a.label}
          </label>
        ))}
        {errors.action && <p className={fieldError}>{errors.action}</p>}
      </fieldset>

      {chosen === "OTHER" && (
        <label className="flex flex-col gap-1 text-[14px] font-semibold">
          What you changed (it goes in the emails)
          <input
            name="change"
            maxLength={500}
            defaultValue={state.values?.change}
            aria-invalid={errors.change ? true : undefined}
            placeholder="e.g. the photo is removed from the robot's card"
            className={field}
          />
          {errors.change && <span className={fieldError}>{errors.change}</span>}
        </label>
      )}

      {restricts && (
        <>
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-[15px] font-bold">The ground</legend>
            {GROUNDS.map((g) => (
              <label
                key={g.value}
                className="flex min-h-11 items-center gap-3 text-[15px]"
              >
                <input
                  type="radio"
                  name="ground"
                  value={g.value}
                  defaultChecked={state.values?.ground === g.value}
                  className="size-5 accent-accent"
                />
                {g.label}
              </label>
            ))}
            {errors.ground && <p className={fieldError}>{errors.ground}</p>}
          </fieldset>
          <label className="flex flex-col gap-1 text-[14px] font-semibold">
            The law or the rule of the terms, and why it applies
            <textarea
              name="groundDetail"
              rows={3}
              maxLength={1000}
              defaultValue={state.values?.groundDetail}
              aria-invalid={errors.groundDetail ? true : undefined}
              placeholder={GROUND_EXAMPLE}
              className={`${field} font-normal`}
            />
            {errors.groundDetail && (
              <span className={fieldError}>{errors.groundDetail}</span>
            )}
          </label>
        </>
      )}

      <label className="flex flex-col gap-1 text-[14px] font-semibold">
        The facts the decision rests on (they go in the emails)
        <textarea
          name="facts"
          rows={4}
          maxLength={4000}
          defaultValue={state.values?.facts}
          aria-invalid={errors.facts ? true : undefined}
          className={`${field} font-normal`}
        />
        {errors.facts && <span className={fieldError}>{errors.facts}</span>}
      </label>

      <p className="text-[14px] text-text-2">
        {reporter
          ? `The person who reported (${reporter}) is told the outcome.`
          : "The person who reported left no email address."}{" "}
        {restricts &&
          (recipient
            ? `The statement of reasons goes to ${recipient}.`
            : "No one to send the statement of reasons to (Robotheca added this robot, or the person has no email address).")}
      </p>
      <div>
        <button type="submit" disabled={pending} className={primary}>
          {pending ? "Saving…" : "Save the decision and send the emails"}
        </button>
      </div>
    </form>
  );
}

export function RestoreForm({ decisionId }: { decisionId: string }) {
  const [state, action, pending] = useActionState<RestoreState, FormData>(
    restoreAction.bind(null, decisionId),
    {},
  );
  if (state.done) {
    return (
      <p
        role="status"
        className="rounded-card bg-selected px-4 py-3 text-[15px]"
      >
        Published again.{" "}
        {state.done.told
          ? "Whoever added it was told."
          : "No one to tell (or the email failed)."}
      </p>
    );
  }
  return (
    <form action={action} noValidate className="flex flex-col gap-2">
      {state.error && (
        <p role="alert" className="text-[14px] font-semibold text-warning">
          {state.error}
        </p>
      )}
      <label className="flex flex-col gap-1 text-[14px] font-semibold">
        Why it is published again (after a review)
        <textarea
          name="facts"
          rows={2}
          maxLength={4000}
          className={`${field} font-normal`}
        />
      </label>
      <div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center rounded-button border border-border-strong px-4 font-semibold hover:bg-panel-2 disabled:opacity-60"
        >
          {pending ? "Publishing…" : "Publish it again"}
        </button>
      </div>
    </form>
  );
}
